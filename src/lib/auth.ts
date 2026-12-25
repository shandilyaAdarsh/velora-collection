import crypto from "crypto";
import { cookies } from "next/headers";
import type { UserProfile } from "./types";
import { readDb, sanitizeUser } from "./db";

const SESSION_COOKIE = "velora_session";

function getSecret(): string {
  return (
    process.env.VELORA_SESSION_SECRET ||
    "velora-collection-local-dev-secret-change-in-prod"
  );
}

interface SessionPayload {
  userId: string;
  role: "guest" | "admin";
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const full: SessionPayload = { ...payload, exp };
  const data = Buffer.from(JSON.stringify(full), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(data)
      .digest("base64url");
    if (sig.length !== expected.length) return null;
    if (
      !crypto.timingSafeEqual(Buffer.from(sig, "utf8"), Buffer.from(expected, "utf8"))
    ) {
      return null;
    }
    const payload = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<UserProfile | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;
  return sanitizeUser(user);
}

export async function setSessionCookie(userId: string, role: "guest" | "admin") {
  const store = await cookies();
  const token = signSessionToken({ userId, role });
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1" || process.env.FORCE_SECURE_COOKIES === "true",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
