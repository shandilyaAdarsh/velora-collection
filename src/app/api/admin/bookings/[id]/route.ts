import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

const patchSchema = z.object({
  status: z.enum(["demo_request", "pending_request", "confirmed", "cancellation_requested", "cancelled"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const db = readDb();
  const bk = db.bookings.find((b) => b.id === id);
  if (!bk) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  bk.status = parsed.data.status;
  bk.pricingType = parsed.data.status === "confirmed" ? "confirmed" : "estimated";
  bk.updatedAt = new Date().toISOString();
  writeDb(db);
  return NextResponse.json({ booking: bk });
}
