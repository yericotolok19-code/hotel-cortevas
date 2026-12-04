import {
  createHmac,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";

const scrypt = promisify(scryptCallback);
const cookieName = "cortevas_session";
const sessionLifetimeSeconds = 60 * 60 * 8;

type SessionPayload = {
  email: string;
  expiresAt: number;
};

function sessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function isStaffAuthConfigured(): boolean {
  return Boolean(
    process.env.STAFF_EMAIL?.trim() &&
      process.env.STAFF_PASSWORD_HASH &&
      sessionSecret(),
  );
}

function sign(value: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(value).digest();
}

function makeSessionToken(email: string): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET must contain at least 32 characters.");

  const payload = Buffer.from(
    JSON.stringify({
      email,
      expiresAt: Math.floor(Date.now() / 1000) + sessionLifetimeSeconds,
    } satisfies SessionPayload),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret).toString("base64url")}`;
}

export async function verifyStaffPassword(
  email: unknown,
  password: unknown,
): Promise<string | null> {
  const configuredEmail = process.env.STAFF_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.STAFF_PASSWORD_HASH;
  const secret = sessionSecret();

  if (!configuredEmail || !passwordHash || !secret) {
    throw new Error(
      "STAFF_EMAIL, STAFF_PASSWORD_HASH, or SESSION_SECRET is not configured.",
    );
  }
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length > 256 ||
    email.trim().toLowerCase() !== configuredEmail
  ) {
    return null;
  }

  const [algorithm, salt, storedHash] = passwordHash.split("$");
  if (algorithm !== "scrypt" || !salt || !storedHash) {
    throw new Error("STAFF_PASSWORD_HASH has an invalid format.");
  }

  const expected = Buffer.from(storedHash, "hex");
  if (expected.length !== 64) {
    throw new Error("STAFF_PASSWORD_HASH must contain a 64-byte scrypt hash.");
  }
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  if (!timingSafeEqual(actual, expected)) return null;

  return configuredEmail;
}

export async function setStaffSession(email: string): Promise<void> {
  const token = makeSessionToken(email);
  const store = await cookies();
  store.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionLifetimeSeconds,
  });
}

export async function clearStaffSession(): Promise<void> {
  const store = await cookies();
  store.delete(cookieName);
}

export async function getStaffSession(): Promise<SessionPayload | null> {
  const secret = sessionSecret();
  if (!secret) return null;

  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (!token) return null;

  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length > 0) return null;

  const expected = sign(payload, secret);
  let received: Buffer;
  try {
    received = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return null;
  }

  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      typeof session.email !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export const staffCookieName = cookieName;
