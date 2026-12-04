import type { GuestProfile } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  readJsonObject,
  requiredText,
} from "@/lib/http";
import { createGuest, listGuests } from "@/lib/hotel-repository";

const tiers: GuestProfile["tier"][] = ["Platinum", "Gold", "Member"];

export async function GET() {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    return Response.json(await listGuests());
  } catch (error) {
    return apiErrorResponse(error, "guests/list");
  }
}

export async function POST(request: Request) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request);
    const email = requiredText(body, "email", 190).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiError("email must be a valid email address.");
    }
    const tier = requiredText(body, "tier", 20);
    if (!tiers.includes(tier as GuestProfile["tier"])) {
      throw new ApiError("tier is not supported.");
    }

    const guest = await createGuest({
      name: requiredText(body, "name", 120),
      email,
      phone: requiredText(body, "phone", 40),
      tier: tier as GuestProfile["tier"],
      preferences: optionalText(body, "preferences", 2000) ?? "",
    });
    return Response.json(guest, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "guests/create");
  }
}
