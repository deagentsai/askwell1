import { z } from "zod";

export const ERROR_CODES = [
  "bad_request",
  "unauthorized",
  "plan_required",
  "forbidden",
  "not_found",
  "conflict",
  "payload_too_large",
  "rate_limited",
  "quota_exceeded",
  "limit_reached",
  "message_blocked",
  "internal_error",
] as const;
export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

/** The HTTP status each error code is sent with. */
export const ERROR_STATUS: Readonly<Record<ErrorCode, number>> = {
  bad_request: 400,
  unauthorized: 401,
  plan_required: 402,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  payload_too_large: 413,
  rate_limited: 429,
  quota_exceeded: 429,
  limit_reached: 403,
  message_blocked: 400,
  internal_error: 500,
};

export function makeApiError(code: ErrorCode, message: string): ApiError {
  return { error: { code, message } };
}
