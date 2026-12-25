import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import type {
  AvailabilityCheckResult,
  BookingRecord,
  BookingRequestRecord,
  EnquiryRecord,
  UserProfile,
  VeloraDatabase,
} from "./types";
import { createSeedDatabase } from "./seed-data";
import { calculateNights, generateReferenceCode, getDateRange } from "./utils";

const LOCAL_DATA_DIR = path.join(process.cwd(), ".data");
const TMP_DATA_DIR = path.join(os.tmpdir(), "velora-collection-data");
const DB_FILENAME = "velora-db.json";

const globalForDb = globalThis as typeof globalThis & {
  __veloraDbCache?: VeloraDatabase;
  __veloraDataDir?: string;
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function isReadonlyDeployEnv(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NOW_REGION
  );
}

function resolveDataDir(): string {
  if (globalForDb.__veloraDataDir) {
    return globalForDb.__veloraDataDir;
  }
  const dir = process.env.VELORA_DATA_DIR
    ? path.resolve(process.env.VELORA_DATA_DIR)
    : isReadonlyDeployEnv()
      ? TMP_DATA_DIR
      : LOCAL_DATA_DIR;
  globalForDb.__veloraDataDir = dir;
  return dir;
}

function persistDb(db: VeloraDatabase): void {
  const candidateDirs = Array.from(new Set([resolveDataDir(), TMP_DATA_DIR]));
  for (const dir of candidateDirs) {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const file = path.join(dir, DB_FILENAME);
      const tmp = `${file}.${process.pid}.${crypto.randomUUID().slice(0, 6)}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
      fs.renameSync(tmp, file);
      globalForDb.__veloraDataDir = dir;
      return;
    } catch {
      // Read-only filesystem (such as /var/task on Vercel) — fall back to tmpdir/in-memory cache
    }
  }
}

export function readDb(): VeloraDatabase {
  const dbFile = path.join(resolveDataDir(), DB_FILENAME);
  try {
    if (fs.existsSync(dbFile)) {
      const raw = fs.readFileSync(dbFile, "utf8");
      const parsed = JSON.parse(raw) as VeloraDatabase;
      if (parsed.destinations?.length) {
        globalForDb.__veloraDbCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to in-memory cache or seeded defaults
  }

  if (globalForDb.__veloraDbCache?.destinations?.length) {
    return globalForDb.__veloraDbCache;
  }

  const seed = createSeedDatabase();
  globalForDb.__veloraDbCache = seed;
  persistDb(seed);
  return seed;
}

export function writeDb(db: VeloraDatabase): void {
  globalForDb.__veloraDbCache = db;
  persistDb(db);
}

export function sanitizeUser(
  user: VeloraDatabase["users"][number]
): UserProfile {
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

export function checkAvailability(params: {
  roomTypeId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  ratePlanId?: string;
}): AvailabilityCheckResult | null {
  const db = readDb();
  const room = db.roomTypes.find((r) => r.id === params.roomTypeId);
  if (!room) return null;

  const nights = calculateNights(params.checkIn, params.checkOut);
  if (nights <= 0) {
    return {
      roomTypeId: room.id,
      available: false,
      unitsRemaining: 0,
      nights: 0,
      nightlyRateUsd: room.baseNightlyUsd,
      subtotalUsd: 0,
      taxesUsd: 0,
      totalUsd: 0,
      ratePlanName: "Flexible Sanctuary Rate",
      isSimulated: true,
      pricingType: "estimated",
      note: "Check-out date must be after check-in date.",
    };
  }

  if (params.guests > room.maxGuests) {
    return {
      roomTypeId: room.id,
      available: false,
      unitsRemaining: 0,
      nights,
      nightlyRateUsd: room.baseNightlyUsd,
      subtotalUsd: 0,
      taxesUsd: 0,
      totalUsd: 0,
      ratePlanName: "Flexible Sanctuary Rate",
      isSimulated: true,
      pricingType: "estimated",
      note: `This sanctuary accommodates up to ${room.maxGuests} guests.`,
    };
  }

  const dates = getDateRange(params.checkIn, params.checkOut);
  const overlappingBookings = db.bookings.filter(
    (b) =>
      b.roomTypeId === room.id &&
      b.status !== "cancelled" &&
      b.checkIn < params.checkOut &&
      b.checkOut > params.checkIn
  );

  let minRemaining = 2; // Default demo inventory per sanctuary type
  let subtotal = 0;

  const ratePlan =
    db.ratePlans.find((rp) => rp.id === params.ratePlanId) ??
    db.ratePlans[0] ?? {
      name: "Flexible Sanctuary Rate",
      priceMultiplier: 1,
    };

  for (const date of dates) {
    const block = db.availabilityBlocks.find(
      (b) => b.roomTypeId === room.id && b.date === date
    );
    const totalUnits = block?.unitsTotal ?? 2;
    const isBlocked = block?.isBlocked ?? false;
    const bookedOnDate = overlappingBookings.filter(
      (b) => b.checkIn <= date && b.checkOut > date
    ).length;
    const remaining = isBlocked
      ? 0
      : Math.max(0, totalUnits - (block?.unitsReserved ?? 0) - bookedOnDate);
    if (remaining < minRemaining) minRemaining = remaining;

    const nightlyBase = block?.overrideNightlyUsd ?? room.baseNightlyUsd;
    subtotal += Math.round(nightlyBase * ratePlan.priceMultiplier);
  }

  const taxesUsd = Math.round(subtotal * 0.15);
  const totalUsd = subtotal + taxesUsd;
  const avgNightly = Math.round(subtotal / nights);

  return {
    roomTypeId: room.id,
    available: minRemaining > 0,
    unitsRemaining: minRemaining,
    nights,
    nightlyRateUsd: avgNightly,
    subtotalUsd: subtotal,
    taxesUsd,
    totalUsd,
    ratePlanName: ratePlan.name,
    isSimulated: !isSupabaseConfigured(),
    pricingType: "estimated",
    note: isSupabaseConfigured()
      ? "Availability subject to final concierge confirmation."
      : "Demo inventory — simulated availability & estimated pricing for preview.",
  };
}

export function createBookingRecord(input: {
  userId: string | null;
  destinationId: string;
  propertyId: string;
  roomTypeId: string;
  ratePlanId?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  primaryGuestName: string;
  primaryGuestEmail: string;
  primaryGuestPhone?: string;
  specialRequests?: string;
}): { booking?: BookingRecord; error?: string; status?: number } {
  const db = readDb();
  const destination = db.destinations.find((d) => d.id === input.destinationId);
  const property = db.properties.find((p) => p.id === input.propertyId);
  const room = db.roomTypes.find((r) => r.id === input.roomTypeId);

  if (!destination || !property || !room) {
    return { error: "Selected destination, property, or sanctuary was not found.", status: 404 };
  }

  const availability = checkAvailability({
    roomTypeId: room.id,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    ratePlanId: input.ratePlanId,
  });

  if (!availability || !availability.available) {
    return {
      error: availability?.note ?? "Selected dates are unavailable.",
      status: 409,
    };
  }

  const now = new Date().toISOString();
  const isDemo = !isSupabaseConfigured();

  const booking: BookingRecord = {
    id: `bk-${crypto.randomUUID().slice(0, 8)}`,
    referenceCode: generateReferenceCode(),
    userId: input.userId,
    destinationId: destination.id,
    destinationName: destination.name,
    propertyId: property.id,
    propertyName: property.name,
    roomTypeId: room.id,
    roomName: room.name,
    ratePlanName: availability.ratePlanName,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: availability.nights,
    guests: input.guests,
    primaryGuestName: input.primaryGuestName,
    primaryGuestEmail: input.primaryGuestEmail,
    primaryGuestPhone: input.primaryGuestPhone,
    specialRequests: input.specialRequests,
    estimatedSubtotalUsd: availability.subtotalUsd,
    estimatedTaxesUsd: availability.taxesUsd,
    estimatedTotalUsd: availability.totalUsd,
    currency: "USD",
    pricingType: "estimated",
    status: isDemo ? "demo_request" : "pending_request",
    isDemoRecord: isDemo,
    createdAt: now,
    updatedAt: now,
  };

  db.bookings.unshift(booking);
  writeDb(db);
  return { booking };
}

export function createEnquiryRecord(
  input: Omit<EnquiryRecord, "id" | "status" | "createdAt">
): EnquiryRecord {
  const db = readDb();
  const enquiry: EnquiryRecord = {
    ...input,
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  db.enquiries.unshift(enquiry);
  writeDb(db);
  return enquiry;
}

export function createBookingRequest(
  input: Omit<BookingRequestRecord, "id" | "status" | "createdAt">
): BookingRequestRecord {
  const db = readDb();
  const record: BookingRequestRecord = {
    ...input,
    id: `req-${crypto.randomUUID().slice(0, 8)}`,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  db.bookingRequests.unshift(record);
  if (input.requestType === "cancellation") {
    const bk = db.bookings.find((b) => b.id === input.bookingId);
    if (bk && bk.status !== "cancelled") {
      bk.status = "cancellation_requested";
      bk.updatedAt = new Date().toISOString();
    }
  }
  writeDb(db);
  return record;
}
