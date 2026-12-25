import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

const updateRoomPriceSchema = z.object({
  entity: z.enum(["room_price", "journal_title", "destination_headline"]),
  id: z.string().min(1),
  value: z.union([z.string().min(2), z.coerce.number().positive()]),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const parsed = updateRoomPriceSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid catalog update payload." }, { status: 400 });
  }

  const db = readDb();
  if (parsed.data.entity === "room_price") {
    const rm = db.roomTypes.find((r) => r.id === parsed.data.id);
    if (!rm) return NextResponse.json({ error: "Room not found." }, { status: 404 });
    rm.baseNightlyUsd = Number(parsed.data.value);
    writeDb(db);
    return NextResponse.json({ room: rm });
  }

  if (parsed.data.entity === "destination_headline") {
    const dst = db.destinations.find((d) => d.id === parsed.data.id);
    if (!dst) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
    dst.headline = String(parsed.data.value);
    writeDb(db);
    return NextResponse.json({ destination: dst });
  }

  if (parsed.data.entity === "journal_title") {
    const art = db.journalArticles.find((a) => a.id === parsed.data.id);
    if (!art) return NextResponse.json({ error: "Article not found." }, { status: 404 });
    art.title = String(parsed.data.value);
    writeDb(db);
    return NextResponse.json({ article: art });
  }

  return NextResponse.json({ error: "Unsupported update." }, { status: 400 });
}
