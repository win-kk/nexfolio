import { APICallError, NoOutputGeneratedError } from "ai";

export const AI_SAMPLE_FALLBACK_MESSAGE =
  "AI is temporarily unavailable, here's a sample analysis.";

export type AiErrorCode =
  | "verification_required"
  | "auth"
  | "quota"
  | "rate_limit"
  | "stream"
  | "unavailable";

export type MappedAiError = {
  code: AiErrorCode;
  status: number;
  fallback: boolean;
  logMessage: string;
};

function errorText(cause: unknown) {
  if (cause instanceof Error) {
    const extra = cause as Error & { responseBody?: string; statusCode?: number; data?: unknown };
    return [cause.message, extra.responseBody, extra.statusCode, JSON.stringify(extra.data ?? "")]
      .filter(Boolean)
      .join(" ");
  }
  return String(cause ?? "");
}

function statusOf(cause: unknown) {
  if (APICallError.isInstance(cause) && typeof cause.statusCode === "number") return cause.statusCode;
  if (typeof cause === "object" && cause && "status" in cause && typeof (cause as { status: unknown }).status === "number") {
    return (cause as { status: number }).status;
  }
  if (typeof cause === "object" && cause && "statusCode" in cause && typeof (cause as { statusCode: unknown }).statusCode === "number") {
    return (cause as { statusCode: number }).statusCode;
  }
  return 500;
}

export function mapAiError(cause: unknown): MappedAiError {
  const text = errorText(cause).toLowerCase();
  const status = statusOf(cause);
  const nested = NoOutputGeneratedError.isInstance(cause) ? cause.cause : undefined;
  if (nested) {
    const mapped = mapAiError(nested);
    return { ...mapped, logMessage: `${mapped.logMessage} | ${errorText(cause)}` };
  }

  if (text.includes("customer_verification_required") || text.includes("payment method")) {
    return { code: "verification_required", status: status === 500 ? 403 : status, fallback: true, logMessage: errorText(cause) };
  }
  if (status === 401 || status === 403 || text.includes("unauthorized") || text.includes("invalid api key") || text.includes("oidc")) {
    return { code: "auth", status, fallback: true, logMessage: errorText(cause) };
  }
  if (status === 402 || text.includes("insufficient_funds") || text.includes("quota_for_entity_exceeded") || text.includes("budget")) {
    return { code: "quota", status: status === 500 ? 402 : status, fallback: true, logMessage: errorText(cause) };
  }
  if (status === 429 || text.includes("rate limit")) {
    return { code: "rate_limit", status: 429, fallback: true, logMessage: errorText(cause) };
  }
  if (NoOutputGeneratedError.isInstance(cause) || text.includes("no output generated") || text.includes("stream")) {
    return { code: "stream", status: status === 500 ? 502 : status, fallback: true, logMessage: errorText(cause) };
  }
  return { code: "unavailable", status, fallback: true, logMessage: errorText(cause) };
}

export function logAiFailure(feature: string, mapped: MappedAiError, cause: unknown) {
  console.error(`[ai:${feature}] ${mapped.code} ${mapped.status}: ${mapped.logMessage}`, cause);
}
