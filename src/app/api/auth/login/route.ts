import { setStaffSession, verifyStaffPassword } from "@/lib/auth";
import { apiErrorResponse, readJsonObject } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const email = body.email;
    const password = body.password;
    const identity = await verifyStaffPassword(email, password);
    if (!identity) {
      return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    await setStaffSession(identity);
    return Response.json({
      authenticated: true,
      email: identity.email,
      role: identity.role,
    });
  } catch (error) {
    return apiErrorResponse(error, "auth/login");
  }
}
