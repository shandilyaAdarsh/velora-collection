import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/db";

const patchSchema = z.object({
  status: z.enum(["new", "in_progress", "replied", "archived"]),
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
  const enq = db.enquiries.find((e) => e.id === id);
  if (!enq) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }
  enq.status = parsed.data.status;
  writeDb(db);
  return NextResponse.json({ enquiry: enq });
}
