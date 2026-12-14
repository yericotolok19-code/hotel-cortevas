import type { HousekeepingTask } from "@/components/hotel-data";
import { adminAccessError, staffAccessError } from "@/lib/auth";
import {
  apiErrorResponse,
  ApiError,
  optionalText,
  readJsonObject,
} from "@/lib/http";
import {
  deleteHousekeepingTask,
  updateHousekeepingTask,
  updateHousekeepingTaskDetails,
} from "@/lib/hotel-repository";

const priorities: HousekeepingTask["priority"][] = [
  "High",
  "Normal",
  "Attention",
];

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/housekeeping/[id]">,
) {
  const accessError = await staffAccessError(true);
  if (accessError) return accessError;
  try {
    const { id } = await context.params;
    const body = await readJsonObject(request);
    const keys = Object.keys(body);

    if (keys.length === 1 && keys[0] === "done") {
      if (typeof body.done !== "boolean") {
        throw new ApiError("done must be a boolean.");
      }
      await updateHousekeepingTask(id, body.done);
      return Response.json({ updated: true });
    }

    const updates: Parameters<typeof updateHousekeepingTaskDetails>[1] = {};
    if (body.room !== undefined) {
      const room = optionalText(body, "room", 12);
      if (!room) throw new ApiError("room cannot be empty.");
      updates.room = room;
    }
    if (body.name !== undefined) {
      const name = optionalText(body, "name", 80);
      if (!name) throw new ApiError("name cannot be empty.");
      updates.name = name;
    }
    if (body.task !== undefined) {
      const task = optionalText(body, "task", 500);
      if (!task) throw new ApiError("task cannot be empty.");
      updates.task = task;
    }
    if (body.assigned !== undefined) {
      const assigned = optionalText(body, "assigned", 120);
      if (!assigned) throw new ApiError("assigned cannot be empty.");
      updates.assigned = assigned;
    }
    if (body.time !== undefined) {
      const time = optionalText(body, "time", 40);
      if (!time) throw new ApiError("time cannot be empty.");
      updates.time = time;
    }
    if (body.priority !== undefined) {
      if (
        typeof body.priority !== "string" ||
        !priorities.includes(body.priority as HousekeepingTask["priority"])
      ) {
        throw new ApiError("priority is not supported.");
      }
      updates.priority = body.priority as HousekeepingTask["priority"];
    }
    if (body.done !== undefined) {
      if (typeof body.done !== "boolean") {
        throw new ApiError("done must be a boolean.");
      }
      updates.done = body.done;
    }

    if (Object.keys(updates).length === 0) {
      throw new ApiError("Provide at least one field to update.");
    }

    const updated = await updateHousekeepingTaskDetails(id, updates);
    return Response.json(updated);
  } catch (error) {
    return apiErrorResponse(error, "housekeeping/update");
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/housekeeping/[id]">,
) {
  const { error } = await adminAccessError();
  if (error) return error;
  try {
    const { id } = await context.params;
    await deleteHousekeepingTask(id);
    return Response.json({ deleted: true });
  } catch (error) {
    return apiErrorResponse(error, "housekeeping/delete");
  }
}
