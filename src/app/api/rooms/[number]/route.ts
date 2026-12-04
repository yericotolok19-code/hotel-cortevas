import type { RoomStatus } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { updateRoomStatus } from "@/lib/hotel-repository";

const statuses: RoomStatus[] = ["Available", "Occupied", "Reserved", "Cleaning", "Maintenance"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/rooms/[number]">,
) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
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
