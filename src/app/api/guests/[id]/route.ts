import type { GuestProfile } from "@/components/hotel-data";
import { adminAccessError, staffAccessError } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  readJsonObject,
  requiredText,
} from "@/lib/http";
import { deleteGuest, updateGuest } from "@/lib/hotel-repository";

const tiers: GuestProfile["tier"][] = ["Platinum", "Gold", "Member"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/guests/[id]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    const email = requiredText(body, "email", 190).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiError("email must be a valid email address.");
    }
    const tier = requiredText(body, "tier", 20);
    if (!tiers.includes(tier as GuestProfile["tier"])) {
      throw new ApiError("tier is not supported.");
    }

    const updated = await updateGuest(id, {
      name: requiredText(body, "name", 120),
      email,
      phone: requiredText(body, "phone", 40),
      tier: tier as GuestProfile["tier"],
      preferences: optionalText(body, "preferences", 2000) ?? "",
    });
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "guests/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/guests/[id]">,
) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const { id } = await context.params;
    await deleteGuest(id);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "guests/delete");
  }
}
