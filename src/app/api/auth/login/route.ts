import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import { readDb, sanitizeUser } from "@/lib/db";
import { verifyPassword } from "@/lib/seed-data";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  const db = readDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
  );

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  await setSessionCookie(user.id, user.role);
  return NextResponse.json({ user: sanitizeUser(user) });
}
