import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createBookingRecord, readDb } from "@/lib/db";
import { bookingCreateSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const db = readDb();
  const bookings =
    user.role === "admin"
      ? db.bookings
      : db.bookings.filter(
          (b) => b.userId === user.id || b.primaryGuestEmail.toLowerCase() === user.email.toLowerCase()
        );
  const requests = db.bookingRequests.filter((r) =>
    bookings.some((b) => b.id === r.bookingId)
  );
  return NextResponse.json({ bookings, requests });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = bookingCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your booking details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const user = await getSessionUser();
  const result = createBookingRecord({
    ...parsed.data,
    userId: user?.id ?? null,
  });

  if (result.error || !result.booking) {
    return NextResponse.json(
      { error: result.error ?? "Unable to submit reservation request." },
      { status: result.status ?? 400 }
    );
  }

  return NextResponse.json({ booking: result.booking }, { status: 201 });
}
