import type { BookingStatus, Reservation } from "@/components/hotel-data";
import { adminAccessError, staffAccessError } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  positiveInteger,
  readJsonObject,
} from "@/lib/http";
import {
  deleteReservation,
  updateReservationDetails,
  updateReservationStatus,
} from "@/lib/hotel-repository";

const statuses: BookingStatus[] = [
  "Confirmed",
  "Checked in",
  "Checked out",
  "Cancelled",
];

const sources: Reservation["source"][] = [
  "Direct booking",
  "Booking.com",
  "Agoda",
  "Corporate",
];

function validDate(value: string, field: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new ApiError(`${field} must be a valid date in YYYY-MM-DD format.`);
  }
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  if (
    date.getUTCFullYear() !== Number(match[1]) ||
    date.getUTCMonth() !== Number(match[2]) - 1 ||
    date.getUTCDate() !== Number(match[3])
  ) {
    throw new ApiError(`${field} must be a valid date in YYYY-MM-DD format.`);
  }
  return value;
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/reservations/[id]">,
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
        !statuses.includes(body.status as BookingStatus)
      ) {
        throw new ApiError("status is not a supported reservation status.");
      }
      await updateReservationStatus(id, body.status as BookingStatus);
      return Response.json({ updated: true });
    }

    const updates: Parameters<typeof updateReservationDetails>[1] = {};
    if (body.guest !== undefined) {
      const guest = optionalText(body, "guest", 120);
      if (!guest) throw new ApiError("guest cannot be empty.");
      updates.guest = guest;
    }
    if (body.email !== undefined) {
      const email = optionalText(body, "email", 190);
      if (!email) throw new ApiError("email cannot be empty.");
      updates.email = email;
    }
    if (body.phone !== undefined) {
      updates.phone = optionalText(body, "phone", 40);
    }
    if (body.room !== undefined) {
      const room = optionalText(body, "room", 12);
      if (!room) throw new ApiError("room cannot be empty.");
      updates.room = room;
    }
    if (body.checkIn !== undefined) {
      if (typeof body.checkIn !== "string") {
        throw new ApiError("checkIn must be a date string.");
      }
      updates.checkIn = validDate(body.checkIn, "checkIn");
    }
    if (body.checkOut !== undefined) {
      if (typeof body.checkOut !== "string") {
        throw new ApiError("checkOut must be a date string.");
      }
      updates.checkOut = validDate(body.checkOut, "checkOut");
    }
    if (body.guests !== undefined) {
      updates.guests = positiveInteger(body, "guests", 20);
    }
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !statuses.includes(body.status as BookingStatus)
      ) {
        throw new ApiError("status is not a supported reservation status.");
      }
      updates.status = body.status as BookingStatus;
    }
    if (body.arrival !== undefined) {
      updates.arrival =
        typeof body.arrival === "string" ? body.arrival.slice(0, 40) : "02:00 PM";
    }
    if (body.source !== undefined) {
      if (
        typeof body.source !== "string" ||
        !sources.includes(body.source as Reservation["source"])
      ) {
        throw new ApiError("source is not a supported booking channel.");
      }
      updates.source = body.source as Reservation["source"];
    }
    if (body.vip !== undefined) {
      if (typeof body.vip !== "boolean") {
        throw new ApiError("vip must be a boolean.");
      }
      updates.vip = body.vip;
    }
    if (body.notes !== undefined) {
      updates.notes = optionalText(body, "notes", 2000);
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError("Provide at least one field to update.");
    }

    const updated = await updateReservationDetails(id, updates);
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "reservations/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/reservations/[id]">,
) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const { id } = await context.params;
    await deleteReservation(id);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "reservations/delete");
  }
}
