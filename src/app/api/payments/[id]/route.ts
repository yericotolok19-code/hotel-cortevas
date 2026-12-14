import type { PaymentRecord } from "@/components/hotel-data";
import { adminAccessError, staffAccessError } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  readJsonObject,
} from "@/lib/http";
import {
  deletePayment,
  updatePaymentDetails,
  updatePaymentStatus,
} from "@/lib/hotel-repository";

const statuses: PaymentRecord["status"][] = ["Paid", "Pending"];
const methods: PaymentRecord["method"][] = [
  "Card · Visa",
  "Card · Mastercard",
  "Bank transfer",
  "QRIS",
  "Cash",
];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/payments/[id]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    const keys = Object.keys(body);

    if (keys.length === 1 && keys[0] === "status") {
      if (
        typeof body.status !== "string" ||
        !statuses.includes(body.status as PaymentRecord["status"])
      ) {
        throw new ApiError("status is not supported.");
      }
      await updatePaymentStatus(id, body.status as PaymentRecord["status"]);
      return Response.json({ updated: true });
    }

    const updates: Parameters<typeof updatePaymentDetails>[1] = {};
    if (body.guest !== undefined) {
      const guest = optionalText(body, "guest", 120);
      if (!guest) throw new ApiError("guest cannot be empty.");
      updates.guest = guest;
    }
    if (body.description !== undefined) {
      const description = optionalText(body, "description", 255);
      if (!description) throw new ApiError("description cannot be empty.");
      updates.description = description;
    }
    if (body.amountNum !== undefined) {
      if (
        typeof body.amountNum !== "number" ||
        !Number.isSafeInteger(body.amountNum) ||
        body.amountNum < 1
      ) {
        throw new ApiError("amountNum must be a positive whole number.");
      }
      updates.amountNum = body.amountNum;
    }
    if (body.method !== undefined) {
      if (
        typeof body.method !== "string" ||
        !methods.includes(body.method as PaymentRecord["method"])
      ) {
        throw new ApiError("method is not supported.");
      }
      updates.method = body.method as PaymentRecord["method"];
    }
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !statuses.includes(body.status as PaymentRecord["status"])
      ) {
        throw new ApiError("status is not supported.");
      }
      updates.status = body.status as PaymentRecord["status"];
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError("Provide at least one field to update.");
    }

    const updated = await updatePaymentDetails(id, updates);
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "payments/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/payments/[id]">,
) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const { id } = await context.params;
    await deletePayment(id);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "payments/delete");
  }
}
