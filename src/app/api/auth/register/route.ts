import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation";
import { readDb, sanitizeUser, writeDb } from "@/lib/db";
import { hashPassword } from "@/lib/seed-data";
import { setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your registration details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = readDb();
  const exists = db.users.some(
    (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
  );
  if (exists) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const newUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email: parsed.data.email.toLowerCase(),
    passwordHash: hashPassword(parsed.data.password),
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    country: parsed.data.country,
    preferredCurrency: "USD",
    newsletterOptIn: true,
    contactPreference: "email" as const,
    role: "guest" as const,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  db.users.push(newUser);
  writeDb(db);

  await setSessionCookie(newUser.id, newUser.role);
  return NextResponse.json({ user: sanitizeUser(newUser) }, { status: 201 });
}
