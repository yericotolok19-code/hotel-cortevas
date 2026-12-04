import { getStaffSession, isStaffAuthConfigured } from "@/lib/auth";

export async function GET() {
  if (!isStaffAuthConfigured()) {
    return Response.json(
      { error: "Staff authentication is not configured. Set SESSION_SECRET and configure a MySQL manager account or legacy staff credentials." },
      { status: 503 },
    );
  }
  const session = await getStaffSession();
  return Response.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    role: session?.role ?? null,
  });
}
