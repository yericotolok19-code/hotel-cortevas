import type { PaymentRecord } from "@/components/hotel-data";
import { staffAccessError } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { createPayment, listPayments } from "@/lib/hotel-repository";

const methods: PaymentRecord["method"][] = [
  "Card · Visa",
  "Card · Mastercard",
  "Bank transfer",
  "QRIS",
  "Cash",
];
const statuses: PaymentRecord["status"][] = ["Paid", "Pending"];

export async function GET() {
  const accessError = await staffAccessError();
  if (accessError) return accessError;
  try {
    return Response.json(await listPayments());
  } catch (error) {
    return apiErrorResponse(error, "payments/list");
  }
}

export async function POST(request: Request) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const body = await readJsonObject(request);
    if (
      typeof body.amountNum !== "number" ||
      !Number.isSafeInteger(body.amountNum) ||
      body.amountNum < 1
    ) {
      throw new ApiError("amountNum must be a positive whole number.");
    }
    const method = requiredText(body, "method", 30);
    const status = requiredText(body, "status", 20);
    if (!methods.includes(method as PaymentRecord["method"])) {
      throw new ApiError("method is not supported.");
    }
    if (!statuses.includes(status as PaymentRecord["status"])) {
      throw new ApiError("status is not supported.");
    }

    const payment = await createPayment({
      guest: requiredText(body, "guest", 120),
      description: requiredText(body, "description", 255),
      amountNum: body.amountNum,
      method: method as PaymentRecord["method"],
      status: status as PaymentRecord["status"],
    });
    return Response.json(payment, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "payments/create");
  }
}
