import type { PaymentRecord } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { updatePaymentStatus } from "@/lib/hotel-repository";

const statuses: PaymentRecord["status"][] = ["Paid", "Pending"];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/payments/[id]">,
) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    const status = requiredText(body, "status", 20);
    if (!statuses.includes(status as PaymentRecord["status"])) {
      throw new ApiError("status is not supported.");
    }
    await updatePaymentStatus(id, status as PaymentRecord["status"]);
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "payments/update");
  }
}
