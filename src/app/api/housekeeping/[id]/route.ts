import { staffAccessError } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject } from "@/lib/http";
import { updateHousekeepingTask } from "@/lib/hotel-repository";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/housekeeping/[id]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    if (typeof body.done !== "boolean") {
      throw new ApiError("done must be a boolean.");
    }
    await updateHousekeepingTask(id, body.done);
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "housekeeping/update");
  }
}
