import { readDb } from "@/lib/db";
import { DestinationsClient } from "@/components/destinations/DestinationsClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Destinations — The Living Atlas",
  description: "Explore four fictional concept sanctuaries across an interactive vector atlas.",
};

export default function DestinationsPage() {
  const db = readDb();
  return <DestinationsClient destinations={db.destinations} rooms={db.roomTypes} />;
}
