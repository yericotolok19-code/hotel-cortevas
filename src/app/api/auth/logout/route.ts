import { clearStaffSession } from "@/lib/auth";

export async function POST() {
  await clearStaffSession();
  return Response.json({ authenticated: false });
}
