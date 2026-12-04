import type { ActivityItem } from "@/components/hotel-data";
import { getStaffSession } from "@/lib/auth";
import { apiErrorResponse, ApiError, readJsonObject, requiredText } from "@/lib/http";
import { createActivity, listActivities } from "@/lib/hotel-repository";

const tones: ActivityItem["tone"][] = ["wine", "gold", "green"];

export async function GET() {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    return Response.json(await listActivities());
  } catch (error) {
    return apiErrorResponse(error, "activities/list");
  }
}

export async function POST(request: Request) {
  if (!(await getStaffSession())) {
    return Response.json({ error: "Sign in to continue." }, { status: 401 });
  }
  try {
    const body = await readJsonObject(request);
    const tone = requiredText(body, "tone", 20);
    if (!tones.includes(tone as ActivityItem["tone"])) {
      throw new ApiError("tone is not supported.");
    }
    const activity = await createActivity({
      initials: requiredText(body, "initials", 8),
      tone: tone as ActivityItem["tone"],
      actor: requiredText(body, "actor", 120),
      action: requiredText(body, "action", 500),
      tag: requiredText(body, "tag", 60),
    });
    return Response.json(activity, { status: 201 });
  } catch (error) {
    return apiErrorResponse(error, "activities/create");
  }
}
