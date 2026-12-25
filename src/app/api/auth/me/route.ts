import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, sanitizeUser, writeDb } from "@/lib/db";
import { profileUpdateSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile data.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === session.id);
  if (idx === -1 || !db.users[idx]) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const existing = db.users[idx];
  db.users[idx] = {
    ...existing,
    ...parsed.data,
  };
  writeDb(db);

  return NextResponse.json({ user: sanitizeUser(db.users[idx]) });
}
