export type UserRole = "guest" | "admin";

export interface Destination {
  id: string;
  slug: string;
  name: string;
  regionLabel: string;
  conceptNote: string;
  coordinates: { lat: number; lng: number };
  climate: string;
  bestSeason: string;
  elevationOrSetting: string;
  headline: string;
  shortDescription: string;
  editorialBody: string;
  heroImage: string;
  secondaryImage: string;
  propertyTypes: string[];
  highlights: string[];
  isFeatured: boolean;
  sortOrder: number;
}

export interface Property {
  id: string;
  destinationId: string;
  slug: string;
  name: string;
  propertyType: string;
  tagline: string;
  description: string;
  architectCredit: string;
  suiteCount: number;
  heroImage: string;
  has3dModel: boolean;
  status: "concept_preview" | "active" | "seasonal" | "private";
}

export interface RatePlan {
  id: string;
  roomTypeId: string;
  name: string;
  code: string;
  description: string;
  priceMultiplier: number;
  includesBreakfast: boolean;
  includesTransfers: boolean;
  cancellationPolicy: string;
}

export interface RoomType {
  id: string;
  propertyId: string;
  destinationId: string;
  slug: string;
  name: string;
  category: "villa" | "suite" | "residence" | "pavilion";
  tagline: string;
  editorialDescription: string;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  viewType: string;
  baseNightlyUsd: number;
  heroImage: string;
  gallery: string[];
  amenities: string[];
  isSignature: boolean;
  isDemoInventory: boolean;
  sortOrder: number;
}

export interface Experience {
  id: string;
  destinationId: string | null;
  slug: string;
  title: string;
  category: "spa" | "dining" | "private" | "nature" | "architecture" | "wellness";
  duration: string;
  excerpt: string;
  editorialBody: string;
  heroImage: string;
  gallery: string[];
  priceFromUsd: number | null;
  isFeatured: boolean;
  sortOrder: number;
}

export interface JournalArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  bodyParagraphs: string[];
  heroImage: string;
  isFeatured: boolean;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  userId: string | null;
  destinationId: string;
  destinationName: string;
  propertyId: string;
  propertyName: string;
  roomTypeId: string;
  roomName: string;
  ratePlanName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  primaryGuestName: string;
  primaryGuestEmail: string;
  primaryGuestPhone?: string;
  specialRequests?: string;
  estimatedSubtotalUsd: number;
  estimatedTaxesUsd: number;
  estimatedTotalUsd: number;
  currency: string;
  pricingType: "estimated" | "confirmed";
  status: "demo_request" | "pending_request" | "confirmed" | "cancellation_requested" | "cancelled";
  isDemoRecord: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingRequestRecord {
  id: string;
  bookingId: string;
  userId: string | null;
  requestType: "cancellation" | "modification" | "arrival" | "dining" | "spa" | "transfer";
  message: string;
  status: "open" | "reviewing" | "resolved" | "declined";
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  destinationSlug?: string;
  enquiryType: "general" | "private_buyout" | "wedding" | "press" | "wellness" | "bespoke";
  preferredDates?: string;
  guests?: number;
  message: string;
  status: "new" | "in_progress" | "replied" | "archived";
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  country?: string;
  preferredCurrency: string;
  newsletterOptIn: boolean;
  contactPreference: "email" | "phone" | "concierge";
  dietaryNotes?: string;
  role: UserRole;
  createdAt: string;
}

export interface AvailabilityBlock {
  roomTypeId: string;
  date: string; // YYYY-MM-DD
  unitsTotal: number;
  unitsReserved: number;
  isBlocked: boolean;
  overrideNightlyUsd?: number;
}

export interface VeloraDatabase {
  destinations: Destination[];
  properties: Property[];
  roomTypes: RoomType[];
  ratePlans: RatePlan[];
  experiences: Experience[];
  journalArticles: JournalArticle[];
  availabilityBlocks: AvailabilityBlock[];
  bookings: BookingRecord[];
  bookingRequests: BookingRequestRecord[];
  enquiries: EnquiryRecord[];
  users: Array<UserProfile & { passwordHash: string }>;
}

export interface AvailabilityCheckResult {
  roomTypeId: string;
  available: boolean;
  unitsRemaining: number;
  nights: number;
  nightlyRateUsd: number;
  subtotalUsd: number;
  taxesUsd: number;
  totalUsd: number;
  ratePlanName: string;
  isSimulated: boolean;
  pricingType: "estimated" | "confirmed";
  note: string;
}
