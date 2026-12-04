import type { BookingStatus } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { updateReservationStatus } from "@/lib/hotel-repository";

const statuses: BookingStatus[] = ["Confirmed", "Checked in", "Checked out", "Cancelled"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/reservations/[id]">,
) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    const status = requiredText(body, "status", 20);
    if (!statuses.includes(status as BookingStatus)) {
      throw new ApiError("status is not a supported reservation status.");
    }
    await updateReservationStatus(id, status as BookingStatus);
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "reservations/update");
  }
}
