import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import type { StaffRole } from "@/components/hotel-data";
import { getDb } from "@/lib/db";

const scrypt = promisify(scryptCallback);
const cookieName = "cortevas_session";
const sessionLifetimeSeconds = 60 * 60 * 8;

type SessionPayload = {
  email: string;
  role: StaffRole;
  expiresAt: number;
};

type StaffAccountRow = RowDataPacket & {
  email: string;
  password_hash: string;
  role: StaffRole;
};

export type StaffIdentity = Pick<SessionPayload, "email" | "role">;

export async function hashStaffPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

function sessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function isStaffAuthConfigured(): boolean {
  const hasEnvironmentAccount = Boolean(
    (process.env.STAFF_EMAIL?.trim() && process.env.STAFF_PASSWORD_HASH) ||
      (process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD_HASH),
  );
  const hasDatabaseConfig = Boolean(
    process.env.DB_NAME && process.env.DB_USER && process.env.DB_HOST,
  );
  return Boolean(
    sessionSecret() && (hasEnvironmentAccount || hasDatabaseConfig),
  );
}

function sign(value: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(value).digest();
}

function makeSessionToken(identity: StaffIdentity): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET must contain at least 32 characters.");

  const payload = Buffer.from(
    JSON.stringify({
      ...identity,
      expiresAt: Math.floor(Date.now() / 1000) + sessionLifetimeSeconds,
    } satisfies SessionPayload),
  ).toString("base64url");
  return `${payload}.${sign(payload, secret).toString("base64url")}`;
}

async function passwordMatches(
  password: string,
  passwordHash: string,
  label: string,
): Promise<boolean> {
  const [algorithm, salt, storedHash] = passwordHash.split("$");
  if (algorithm !== "scrypt" || !salt || !storedHash) {
    throw new Error(`${label} has an invalid format.`);
  }

  const expected = Buffer.from(storedHash, "hex");
  if (expected.length !== 64) {
    throw new Error(`${label} must contain a 64-byte scrypt hash.`);
  }
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return timingSafeEqual(actual, expected);
}

export async function verifyStaffPassword(
  email: unknown,
  password: unknown,
): Promise<StaffIdentity | null> {
  const configuredEmail = process.env.STAFF_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.STAFF_PASSWORD_HASH;
  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!sessionSecret()) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length > 256
  ) {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (configuredAdminEmail && adminPasswordHash && normalizedEmail === configuredAdminEmail) {
    return (await passwordMatches(password, adminPasswordHash, "ADMIN_PASSWORD_HASH"))
      ? { email: configuredAdminEmail, role: "admin" }
      : null;
  }

  if (configuredEmail && passwordHash && normalizedEmail === configuredEmail) {
    return (await passwordMatches(password, passwordHash, "STAFF_PASSWORD_HASH"))
      ? { email: configuredEmail, role: "staff" }
      : null;
  }

  const [accounts] = await getDb().execute<StaffAccountRow[]>(
    "SELECT email, password_hash, role FROM staff_users WHERE email = ? LIMIT 1",
    [normalizedEmail],
  );
  const account = accounts[0];
  if (
    !account ||
    !(await passwordMatches(password, account.password_hash, "Account password hash"))
  ) {
    return null;
  }

  return { email: account.email, role: account.role };
}

export async function setStaffSession(identity: StaffIdentity): Promise<void> {
  const token = makeSessionToken(identity);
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
    ) as Partial<SessionPayload>;
    if (
      typeof session.email !== "string" ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    const role = session.role ?? "staff";
    if (role !== "staff" && role !== "manager" && role !== "admin") return null;
    return { email: session.email, role, expiresAt: session.expiresAt };
  } catch {
    return null;
  }
}

export async function staffAccessError(
  writeAccess = false,
): Promise<Response | null> {
  const session = await getStaffSession();
  if (!session) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  if (writeAccess && session.role === "manager") {
    return Response.json(
      { error: "Manager accounts have read-only access." },
      { status: 403 },
    );
  }
  return null;
}

export async function adminAccessError(): Promise<{
  error: Response;
  session?: never;
} | {
  error?: never;
  session: SessionPayload;
}> {
  const session = await getStaffSession();
  if (!session) {
    return {
      error: Response.json({ error: "Sign in to continue." }, { status: 401 }),
    };
  }
  if (session.role !== "admin") {
    return {
      error: Response.json(
        { error: "Admin access is required for this operation." },
        { status: 403 },
      ),
    };
  }
  return { session };
}

export const staffCookieName = cookieName;
