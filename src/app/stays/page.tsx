import { readDb } from "@/lib/db";
import { StaysClient } from "@/components/stays/StaysClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Stays — Villas & Suites",
  description: "Discover contemporary villas, suites, and private architectural residences.",
};

export default function StaysPage() {
  const db = readDb();
  return <StaysClient rooms={db.roomTypes} destinations={db.destinations} />;
}
