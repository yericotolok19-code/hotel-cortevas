import type { HousekeepingTask } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { createHousekeepingTask, listHousekeepingTasks } from "@/lib/hotel-repository";

const priorities: HousekeepingTask["priority"][] = ["High", "Normal", "Attention"];

export async function GET() {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    return Response.json(await listHousekeepingTasks());
  } catch (error) {
    return apiErrorResponse(error, "housekeeping/list");
  }
}

export async function POST(request: Request) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request);
    const priority = requiredText(body, "priority", 20);
    if (!priorities.includes(priority as HousekeepingTask["priority"])) {
      throw new ApiError("priority is not supported.");
    }
    if (body.done !== undefined && typeof body.done !== "boolean") {
      throw new ApiError("done must be a boolean.");
    }
    const task = await createHousekeepingTask({
      room: requiredText(body, "room", 12),
      name: requiredText(body, "name", 80),
      task: requiredText(body, "task", 500),
      assigned: requiredText(body, "assigned", 120),
      time: requiredText(body, "time", 40),
      priority: priority as HousekeepingTask["priority"],
      done: body.done === true,
    });
    return Response.json(task, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "housekeeping/create");
  }
}
