import { APICallError, NoOutputGeneratedError } from "ai";
import { describe, expect, it } from "vitest";
import { AI_SAMPLE_FALLBACK_MESSAGE, mapAiError } from "@/lib/ai/errors";

function apiError(statusCode: number, message: string, responseBody?: string) {
  return new APICallError({
    message,
    url: "https://ai-gateway.vercel.sh/v1/chat/completions",
    requestBodyValues: {},
    statusCode,
    responseBody,
  });
}

describe("mapAiError", () => {
  it("maps Gateway customer verification failures", () => {
    const mapped = mapAiError(apiError(403, "Forbidden", '{"error":{"type":"customer_verification_required"}}'));
    expect(mapped.code).toBe("verification_required");
    expect(mapped.fallback).toBe(true);
    expect(mapped.status).toBe(403);
  });

  it("maps auth, quota, and rate-limit failures", () => {
    expect(mapAiError(apiError(401, "Unauthorized")).code).toBe("auth");
    expect(mapAiError(apiError(403, "Forbidden")).code).toBe("auth");
    expect(mapAiError(apiError(402, "insufficient_funds")).code).toBe("quota");
    expect(mapAiError(apiError(429, "rate limit")).code).toBe("rate_limit");
  });

  it("unwraps NoOutputGeneratedError stream failures", () => {
    const mapped = mapAiError(new NoOutputGeneratedError({
      message: "No output generated. Check the stream for errors.",
      cause: apiError(403, "Forbidden", "customer_verification_required"),
    }));
    expect(mapped.code).toBe("verification_required");
    expect(mapped.fallback).toBe(true);
  });

  it("maps a bare stream error to a sample fallback", () => {
    const mapped = mapAiError(new Error("No output generated. Check the stream for errors."));
    expect(mapped.code).toBe("stream");
    expect(mapped.fallback).toBe(true);
    expect(AI_SAMPLE_FALLBACK_MESSAGE).toContain("sample analysis");
  });
});
