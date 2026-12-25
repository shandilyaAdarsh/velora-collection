import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { createBookingRequest, readDb } from "@/lib/db";
import { bookingRequestSchema } from "@/lib/validation";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const booking = db.bookings.find((b) => b.id === id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const owns =
    user.role === "admin" ||
    booking.userId === user.id ||
    booking.primaryGuestEmail.toLowerCase() === user.email.toLowerCase();
  if (!owns) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = bookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const record = createBookingRequest({
    bookingId: booking.id,
    userId: user.id,
    requestType: parsed.data.requestType,
    message: parsed.data.message,
  });

  return NextResponse.json({ request: record }, { status: 201 });
}
