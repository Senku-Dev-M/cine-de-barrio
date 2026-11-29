import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
const cookieName = "cine_guest";

export async function getGuestHash(): Promise<string | null> {
  const token = (await cookies()).get(cookieName)?.value;
  return token && tokenPattern.test(token) ? createHash("sha256").update(token).digest("hex") : null;
}

export async function ensureGuest() {
  if (await getGuestHash()) return;

  (await cookies()).set(cookieName, randomBytes(32).toString("base64url"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}
