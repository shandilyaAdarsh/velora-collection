import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

const blockSchema = z.object({
  roomTypeId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  unitsTotal: z.coerce.number().int().min(0).max(20).default(2),
  isBlocked: z.boolean().default(false),
  overrideNightlyUsd: z.coerce.number().positive().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const parsed = blockSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid availability block payload." }, { status: 400 });
  }

  const db = readDb();
  const idx = db.availabilityBlocks.findIndex(
    (b) => b.roomTypeId === parsed.data.roomTypeId && b.date === parsed.data.date
  );
  const block = {
    roomTypeId: parsed.data.roomTypeId,
    date: parsed.data.date,
    unitsTotal: parsed.data.unitsTotal,
    unitsReserved: idx >= 0 ? (db.availabilityBlocks[idx]?.unitsReserved ?? 0) : 0,
    isBlocked: parsed.data.isBlocked,
    overrideNightlyUsd: parsed.data.overrideNightlyUsd,
  };
  if (idx >= 0) db.availabilityBlocks[idx] = block;
  else db.availabilityBlocks.push(block);
  writeDb(db);
  return NextResponse.json({ block });
}
