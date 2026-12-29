import { AI_SAMPLE_FALLBACK_MESSAGE, logAiFailure, mapAiError } from "@/lib/ai/errors";
import { buildDemoJobMatch, buildDemoResumeTailor } from "@/lib/ai/demo";
import { sanitizeJobMatch, sanitizeResumeTailor } from "@/lib/ai/guardrails";
import type { CareerProfile, JobMatchResult, ResumeDocument, ResumeTailorResult } from "@/lib/ai/types";

export function sampleJobMatch(jobDescription: string, profile: CareerProfile): JobMatchResult {
  return sanitizeJobMatch(buildDemoJobMatch(jobDescription, profile), profile);
}

export function sampleResumeTailor(jobDescription: string, profile: CareerProfile, resume: ResumeDocument): ResumeTailorResult {
  return sanitizeResumeTailor(buildDemoResumeTailor(jobDescription, profile, resume), profile, resume);
}

export function sampleFallbackEvent(feature: string, cause: unknown, result: JobMatchResult | ResumeTailorResult) {
  const mapped = mapAiError(cause);
  logAiFailure(feature, mapped, cause);
  return {
    type: "result" as const,
    mode: "sample" as const,
    sample: true,
    message: AI_SAMPLE_FALLBACK_MESSAGE,
    model: null,
    result,
    error: { code: mapped.code, status: mapped.status },
  };
}
