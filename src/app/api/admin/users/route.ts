import type { StaffRole } from "@/components/hotel-data";
import { adminAccessError, hashStaffPassword } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  readJsonObject,
  requiredText,
} from "@/lib/http";
import { createStaffUser, listStaffUsers } from "@/lib/hotel-repository";

const roles: StaffRole[] = ["admin", "manager", "staff"];

export async function GET() {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    return Response.json(await listStaffUsers());
  } catch (error) {
    return apiErrorResponse(error, "admin/users/list");
  }
}

export async function POST(request: Request) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const body = await readJsonObject(request);
    const email = requiredText(body, "email", 190).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ApiError("email must be a valid email address.");
    }
    const password = body.password;
    if (typeof password !== "string" || password.length < 8 || password.length > 256) {
      throw new ApiError("password must be between 8 and 256 characters.");
    }
    const role = requiredText(body, "role", 20);
    if (!roles.includes(role as StaffRole)) {
      throw new ApiError("role must be admin, manager, or staff.");
    }

    const passwordHash = await hashStaffPassword(password);
    const created = await createStaffUser(
      email,
      passwordHash,
      role as StaffRole,
    );
    return Response.json(created, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "admin/users/create");
  }
}
