import { staffAccessError } from "@/lib/auth";
import { apiErrorResponse, readJsonObject, requiredText } from "@/lib/http";
import {
  createNotification,
  listNotifications,
  markAllNotificationsRead,
} from "@/lib/hotel-repository";

export async function GET() {
  const accessError = await staffAccessError();
  if (accessError) return accessError;
  try {
    return Response.json(await listNotifications());
  } catch (error) {
    return apiErrorResponse(error, "notifications/list");
  }
}

export async function POST(request: Request) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const body = await readJsonObject(request);
    const notification = await createNotification({
      title: requiredText(body, "title", 160),
      detail: requiredText(body, "detail", 500),
    });
    return Response.json(notification, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "notifications/create");
  }
}

export async function PATCH() {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    await markAllNotificationsRead();
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "notifications/read-all");
  }
}
