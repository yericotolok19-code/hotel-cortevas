import type { RoomStatus } from "@/components/hotel-data";
import { staffAccessError } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { updateRoomStatus } from "@/lib/hotel-repository";

const statuses: RoomStatus[] = ["Available", "Occupied", "Reserved", "Cleaning", "Maintenance"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/rooms/[number]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { number } = await context.params;
    const body = await readJsonObject(request);
    const status = requiredText(body, "status", 20);
    if (!statuses.includes(status as RoomStatus)) {
      throw new ApiError("status is not a supported room status.");
    }
    await updateRoomStatus(number, status as RoomStatus);
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "rooms/update");
  }
}
