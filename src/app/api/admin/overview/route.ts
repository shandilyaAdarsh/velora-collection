import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured, readDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const db = readDb();
  const totalRevenueEstimated = db.bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((acc, b) => acc + b.estimatedTotalUsd, 0);

  const revenueByDestination = db.destinations.map((d) => ({
    name: d.name,
    estimatedRevenue: db.bookings
      .filter((b) => b.destinationId === d.id && b.status !== "cancelled")
      .reduce((acc, b) => acc + b.estimatedTotalUsd, 0),
    bookingsCount: db.bookings.filter((b) => b.destinationId === d.id).length,
  }));

  const occupancyRateDemo = Math.min(
    94,
    Math.round(42 + db.bookings.filter((b) => b.status !== "cancelled").length * 8)
  );

  return NextResponse.json({
    isDemoMode: !isSupabaseConfigured(),
    metrics: {
      totalBookings: db.bookings.length,
      activeBookings: db.bookings.filter((b) => b.status !== "cancelled").length,
      openEnquiries: db.enquiries.filter((e) => e.status === "new" || e.status === "in_progress").length,
      estimatedRevenueUsd: totalRevenueEstimated,
      occupancyRateDemo,
      destinationsCount: db.destinations.length,
      roomsCount: db.roomTypes.length,
    },
    revenueByDestination,
    destinations: db.destinations,
    properties: db.properties,
    roomTypes: db.roomTypes,
    experiences: db.experiences,
    journalArticles: db.journalArticles,
    bookings: db.bookings,
    bookingRequests: db.bookingRequests,
    enquiries: db.enquiries,
    availabilityBlocks: db.availabilityBlocks,
  });
}
