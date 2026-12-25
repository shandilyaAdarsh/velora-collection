import { readDb } from "@/lib/db";
import { AtlasHomepage } from "@/components/home/AtlasHomepage";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = readDb();

  return (
    <AtlasHomepage
      destinations={db.destinations}
      rooms={db.roomTypes}
      experiences={db.experiences}
      journal={db.journalArticles}
    />
  );
}
