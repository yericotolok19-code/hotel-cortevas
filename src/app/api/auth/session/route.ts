import { getStaffSession, isStaffAuthConfigured } from "@/lib/auth";

export async function GET() {
  if (!isStaffAuthConfigured()) {
    return Response.json(
      { error: "Staff authentication is not configured. Check STAFF_EMAIL, STAFF_PASSWORD_HASH, and SESSION_SECRET." },
      { status: 503 },
    );
  }
  const session = await getStaffSession();
  return Response.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
  });
}
