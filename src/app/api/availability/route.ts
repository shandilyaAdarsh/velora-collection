import { NextRequest, NextResponse } from "next/server";
import { availabilityQuerySchema } from "@/lib/validation";
import { checkAvailability } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const parsed = availabilityQuerySchema.safeParse({
    roomTypeId: searchParams.get("roomTypeId") ?? "",
    checkIn: searchParams.get("checkIn") ?? "",
    checkOut: searchParams.get("checkOut") ?? "",
    guests: searchParams.get("guests") ?? "2",
    ratePlanId: searchParams.get("ratePlanId") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid availability query parameters.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const result = checkAvailability(parsed.data);
  if (!result) {
    return NextResponse.json({ error: "Sanctuary not found." }, { status: 404 });
  }

  return NextResponse.json(result);
}
