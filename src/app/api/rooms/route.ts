import type { RoomItem, RoomStatus } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, positiveInteger, readJsonObject, requiredText } from "@/lib/http";
import { createRoom, listRooms } from "@/lib/hotel-repository";

const statuses: RoomStatus[] = ["Available", "Occupied", "Reserved", "Cleaning", "Maintenance"];

export async function GET() {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    return Response.json(await listRooms());
  } catch (error) {
    return apiErrorResponse(error, "rooms/list");
  }
}

export async function POST(request: Request) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request);
    if (typeof body.rateNum !== "number" || !Number.isSafeInteger(body.rateNum) || body.rateNum < 1) {
      throw new ApiError("rateNum must be a positive whole number.");
    }
    if (typeof body.status !== "string" || !statuses.includes(body.status as RoomStatus)) {
      throw new ApiError("status is not a supported room status.");
    }
    if (!Array.isArray(body.perks) || body.perks.some((perk) => typeof perk !== "string")) {
      throw new ApiError("perks must be a list of text values.");
    }

    const room: Omit<RoomItem, "rate" | "guests"> = {
      number: requiredText(body, "number", 12),
      floor: requiredText(body, "floor", 40),
      name: requiredText(body, "name", 80),
      rateNum: body.rateNum,
      size: requiredText(body, "size", 32),
      bed: requiredText(body, "bed", 80),
      view: requiredText(body, "view", 80),
      maxGuests: positiveInteger(body, "maxGuests", 20),
      status: body.status as RoomStatus,
      photo: requiredText(body, "photo", 255),
      description: requiredText(body, "description", 2000),
      perks: body.perks.slice(0, 20) as string[],
    };
    return Response.json(await createRoom(room), { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "rooms/create");
  }
}
