import { NextResponse } from "next/server";
import { isSupabaseConfigured, readDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    destinations: db.destinations,
    properties: db.properties,
    roomTypes: db.roomTypes,
    ratePlans: db.ratePlans,
    experiences: db.experiences,
    journalArticles: db.journalArticles,
    isDemoMode: !isSupabaseConfigured(),
  });
}
