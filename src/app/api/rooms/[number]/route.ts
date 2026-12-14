import type { RoomStatus } from "@/components/hotel-data";
import { adminAccessError, staffAccessError } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  positiveInteger,
  readJsonObject,
} from "@/lib/http";
import { deleteRoom, updateRoomDetails } from "@/lib/hotel-repository";

const statuses: RoomStatus[] = [
  "Available",
  "Occupied",
  "Reserved",
  "Cleaning",
  "Maintenance",
];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/rooms/[number]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { number } = await context.params;
    const body = await readJsonObject(request);

    const updates: Parameters<typeof updateRoomDetails>[1] = {};

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !statuses.includes(body.status as RoomStatus)
      ) {
        throw new ApiError("status is not a supported room status.");
      }
      updates.status = body.status as RoomStatus;
    }

    if (body.floor !== undefined) {
      const floor = optionalText(body, "floor", 40);
      if (!floor) throw new ApiError("floor cannot be empty.");
      updates.floor = floor;
    }
    if (body.name !== undefined) {
      const name = optionalText(body, "name", 80);
      if (!name) throw new ApiError("name cannot be empty.");
      updates.name = name;
    }
    if (body.rateNum !== undefined) {
      if (
        typeof body.rateNum !== "number" ||
        !Number.isSafeInteger(body.rateNum) ||
        body.rateNum < 1
      ) {
        throw new ApiError("rateNum must be a positive whole number.");
      }
      updates.rateNum = body.rateNum;
    }
    if (body.size !== undefined) {
      const size = optionalText(body, "size", 32);
      if (!size) throw new ApiError("size cannot be empty.");
      updates.size = size;
    }
    if (body.bed !== undefined) {
      const bed = optionalText(body, "bed", 80);
      if (!bed) throw new ApiError("bed cannot be empty.");
      updates.bed = bed;
    }
    if (body.view !== undefined) {
      const view = optionalText(body, "view", 80);
      if (!view) throw new ApiError("view cannot be empty.");
      updates.view = view;
    }
    if (body.maxGuests !== undefined) {
      updates.maxGuests = positiveInteger(body, "maxGuests", 20);
    }
    if (body.photo !== undefined) {
      const photo = optionalText(body, "photo", 255);
      if (!photo) throw new ApiError("photo cannot be empty.");
      updates.photo = photo;
    }
    if (body.description !== undefined) {
      const description = optionalText(body, "description", 2000);
      if (!description) throw new ApiError("description cannot be empty.");
      updates.description = description;
    }
    if (body.perks !== undefined) {
      if (
        !Array.isArray(body.perks) ||
        body.perks.some((perk) => typeof perk !== "string")
      ) {
        throw new ApiError("perks must be a list of text values.");
      }
      updates.perks = body.perks.slice(0, 20) as string[];
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError("Provide at least one field to update.");
    }

    const updated = await updateRoomDetails(number, updates);
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "rooms/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/rooms/[number]">,
) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const { number } = await context.params;
    await deleteRoom(number);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "rooms/delete");
  }
}
