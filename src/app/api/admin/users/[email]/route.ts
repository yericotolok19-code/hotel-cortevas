import type { StaffRole } from "@/components/hotel-data";
import { adminAccessError, hashStaffPassword } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject } from "@/lib/http";
import { deleteStaffUser, updateStaffUser } from "@/lib/hotel-repository";

const roles: StaffRole[] = ["admin", "manager", "staff"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/admin/users/[email]">,
) {
  const { error, session } = await adminAccessError();
  if (error) return error;
  try {
    const { email: rawEmail } = await context.params;
    const email = decodeURIComponent(rawEmail).trim().toLowerCase();
    const body = await readJsonObject(request);

    const updates: { role?: StaffRole; passwordHash?: string } = {};
    if (body.role !== undefined) {
      if (typeof body.role !== "string" || !roles.includes(body.role as StaffRole)) {
        throw new ApiError("role must be admin, manager, or staff.");
      }
      if (email === session.email.toLowerCase() && body.role !== "admin") {
        throw new ApiError("You cannot downgrade your own active admin account.", 409);
      }
      updates.role = body.role as StaffRole;
    }

    if (body.password !== undefined && body.password !== "") {
      if (
        typeof body.password !== "string" ||
        body.password.length < 8 ||
        body.password.length > 256
      ) {
        throw new ApiError("password must be between 8 and 256 characters.");
      }
      updates.passwordHash = await hashStaffPassword(body.password);
    }

    if (!updates.role && !updates.passwordHash) {
      throw new ApiError("Provide a role or password to update.");
    }

    const updated = await updateStaffUser(email, updates);
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "admin/users/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/admin/users/[email]">,
) {
  const { error, session } = await adminAccessError();
  if (error) return error;
  try {
    const { email: rawEmail } = await context.params;
    const email = decodeURIComponent(rawEmail).trim().toLowerCase();
    if (email === session.email.toLowerCase()) {
      throw new ApiError("You cannot delete your own signed-in admin account.", 409);
    }
    await deleteStaffUser(email);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "admin/users/delete");
  }
}
