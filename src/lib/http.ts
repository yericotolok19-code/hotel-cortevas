export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number = 400,
  ) {
    super(message);
  }
}

export async function readJsonObject(
  request: Request,
): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError("Request body must be valid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError("Request body must be a JSON object.");
  }

  return body as Record<string, unknown>;
}

export function requiredText(
  body: Record<string, unknown>,
  field: string,
  maxLength: number,
): string {
  const value = body[field];
  if (typeof value !== "string" || !value.trim() || value.length > maxLength) {
    throw new ApiError(`${field} is required and must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

export function optionalText(
  body: Record<string, unknown>,
  field: string,
  maxLength: number,
): string | null {
  const value = body[field];
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || value.length > maxLength) {
    throw new ApiError(`${field} must be at most ${maxLength} characters.`);
  }
  return value.trim();
}

export function positiveInteger(
  body: Record<string, unknown>,
  field: string,
  max: number,
): number {
  const value = body[field];
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > max) {
    throw new ApiError(`${field} must be a positive whole number.`);
  }
  return value;
}

export function apiErrorResponse(error: unknown, route: string): Response {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  const code =
    error && typeof error === "object" && "code" in error
      ? String(error.code)
      : error instanceof Error
        ? error.message
        : "";

  if (
    code === "DATABASE_CONFIG_MISSING" ||
    code === "DATABASE_PORT_INVALID"
  ) {
    return Response.json(
      { error: "Database settings are incomplete. Check your .env.local file." },
      { status: 503 },
    );
  }
  if (
    code.includes("STAFF_EMAIL") ||
    code.includes("STAFF_PASSWORD_HASH") ||
    code.includes("SESSION_SECRET")
  ) {
    return Response.json(
      { error: "Staff authentication is not configured correctly. Check your .env.local file." },
      { status: 503 },
    );
  }
  if (
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND"
  ) {
    return Response.json(
      { error: "MySQL is unavailable. Start MySQL in Laragon and check DB_* settings." },
      { status: 503 },
    );
  }
  if (code === "ER_DUP_ENTRY") {
    return Response.json(
      { error: "That record already exists. Check its ID or room number." },
      { status: 409 },
    );
  }
  if (code === "ER_NO_REFERENCED_ROW_2") {
    return Response.json(
      { error: "The selected room does not exist." },
      { status: 400 },
    );
  }

  console.error(`[api:${route}]`, error);
  return Response.json(
    { error: "The server could not complete the request." },
    { status: 500 },
  );
}
