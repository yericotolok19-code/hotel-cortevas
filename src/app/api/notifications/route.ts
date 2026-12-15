import { staffAccessError } from "@/lib/auth";
import {
  ApiError,
  apiErrorResponse,
  optionalText,
  readJsonObject,
  requiredText,
} from "@/lib/http";
import {
  clearReadNotifications,
  createNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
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

export async function PATCH(request: Request) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const raw = await request.text();
    if (!raw.trim()) {
      await markAllNotificationsRead();
      return Response.json({ updated: true });
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError("Request body must be valid JSON.");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new ApiError("Request body must be a JSON object.");
    }

    const id = optionalText(parsed as Record<string, unknown>, "id", 40);
    if (id) {
      await markNotificationRead(id);
    } else {
      await markAllNotificationsRead();
    }
    return Response.json({ updated: true });
  } catch (error) {
    return apiErrorResponse(error, "notifications/read");
  }
}

export async function DELETE() {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    await clearReadNotifications();
    return Response.json({ cleared: true });
  } catch (error) {
    return apiErrorResponse(error, "notifications/clear");
  }
}
