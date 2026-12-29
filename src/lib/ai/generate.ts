import { generateText, Output, streamText } from "ai";
import { AI_MODEL } from "@/lib/ai/model";
import { jobMatchOutputSchema, resumeTailorOutputSchema } from "@/lib/ai/schemas";
import { JOB_MATCH_INSTRUCTIONS, RESUME_TAILOR_INSTRUCTIONS, jobMatchPrompt, resumeTailorPrompt } from "@/lib/ai/prompts";
import type { CareerProfile, JobMatchResult, ResumeDocument, ResumeTailorResult } from "@/lib/ai/types";

export function hasGatewayAuth() {
  return Boolean(process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN || process.env.VERCEL);
}

export async function generateJobMatch(profile: CareerProfile, role: string, jobDescription: string) {
  const result = await generateText({
    model: AI_MODEL,
    instructions: JOB_MATCH_INSTRUCTIONS,
    prompt: jobMatchPrompt(profile, role, jobDescription),
    output: Output.object({ schema: jobMatchOutputSchema }),
  });
  return {
    output: result.output as JobMatchResult,
    inputTokens: result.usage?.inputTokens ?? 0,
    outputTokens: result.usage?.outputTokens ?? 0,
  };
}

export async function generateResumeTailor(profile: CareerProfile, resume: ResumeDocument, role: string, jobDescription: string) {
  const result = await generateText({
    model: AI_MODEL,
    instructions: RESUME_TAILOR_INSTRUCTIONS,
    prompt: resumeTailorPrompt(profile, resume, role, jobDescription),
    output: Output.object({ schema: resumeTailorOutputSchema }),
  });
  return {
    output: result.output as ResumeTailorResult,
    inputTokens: result.usage?.inputTokens ?? 0,
    outputTokens: result.usage?.outputTokens ?? 0,
  };
}

export function streamJobMatch(profile: CareerProfile, role: string, jobDescription: string, onError?: (error: unknown) => void) {
  return streamText({
    model: AI_MODEL,
    instructions: JOB_MATCH_INSTRUCTIONS,
    prompt: jobMatchPrompt(profile, role, jobDescription),
    output: Output.object({ schema: jobMatchOutputSchema }),
    onError({ error }) {
      onError?.(error);
    },
  });
}

export function streamResumeTailor(profile: CareerProfile, resume: ResumeDocument, role: string, jobDescription: string, onError?: (error: unknown) => void) {
  return streamText({
    model: AI_MODEL,
    instructions: RESUME_TAILOR_INSTRUCTIONS,
    prompt: resumeTailorPrompt(profile, resume, role, jobDescription),
    output: Output.object({ schema: resumeTailorOutputSchema }),
    onError({ error }) {
      onError?.(error);
    },
  });
}
