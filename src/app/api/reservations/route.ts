import type { Reservation } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, optionalText, positiveInteger, readJsonObject, requiredText } from "@/lib/http";
import { createReservation, listReservations, type NewReservation } from "@/lib/hotel-repository";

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
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (
    date.getUTCFullYear() !== Number(match[1]) ||
    date.getUTCMonth() !== Number(match[2]) - 1 ||
    date.getUTCDate() !== Number(match[3])
  ) {
    throw new ApiError(`${field} must be a valid date in YYYY-MM-DD format.`);
  }
  return value;
}

export async function GET() {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    return Response.json(await listReservations());
  } catch (error) {
    return apiErrorResponse(error, "reservations/list");
  }
}

export async function POST(request: Request) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request);
    const checkIn = validDate(requiredText(body, "checkIn", 10), "checkIn");
    const checkOut = validDate(requiredText(body, "checkOut", 10), "checkOut");
    if (checkOut <= checkIn) {
      throw new ApiError("Check-out must be after check-in.");
    }
    const source = body.source;
    if (typeof source !== "string" || !sources.includes(source as Reservation["source"])) {
      throw new ApiError("source is not a supported booking channel.");
    }
    if (body.vip !== undefined && typeof body.vip !== "boolean") {
      throw new ApiError("vip must be a boolean.");
    }

    const input: NewReservation = {
      guest: requiredText(body, "guest", 120),
      email: requiredText(body, "email", 190),
      phone: optionalText(body, "phone", 40),
      room: requiredText(body, "room", 12),
      checkIn,
      checkOut,
      guests: positiveInteger(body, "guests", 20),
      arrival: typeof body.arrival === "string" ? body.arrival.slice(0, 40) : "02:00 PM",
      source: source as Reservation["source"],
      vip: body.vip === true,
      notes: optionalText(body, "notes", 2000),
    };
    const reservation = await createReservation(input);
    return Response.json(reservation, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "reservations/create");
  }
}
