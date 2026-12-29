import { z } from "zod";

export const jobMatchRequestSchema = z.object({
  role: z.string().trim().max(160).optional().default(""),
  jobDescription: z.string().trim().min(20).max(12000),
  demoProfile: z.unknown().optional(),
});

export const resumeTailorRequestSchema = z.object({
  role: z.string().trim().max(160).optional().default(""),
  jobDescription: z.string().trim().min(20).max(12000),
  resumeId: z.union([z.string(), z.number()]).optional(),
  resume: z.unknown().optional(),
  demoProfile: z.unknown().optional(),
});

export const jobMatchOutputSchema = z.object({
  summary: z.string(),
  matchedSkills: z.array(z.object({
    skill: z.string(),
    evidence: z.string(),
  })),
  missingSkills: z.array(z.object({
    skill: z.string(),
    note: z.string(),
  })),
  gapNotes: z.array(z.string()),
  highlightSuggestions: z.array(z.string()),
  disclaimer: z.string(),
  refused: z.boolean(),
  refusalReason: z.string(),
});

export const resumeTailorOutputSchema = z.object({
  edits: z.array(z.object({
    id: z.string(),
    target: z.enum(["summary", "experience", "project"]),
    index: z.number().int().nonnegative(),
    original: z.string(),
    suggested: z.string(),
    reason: z.string(),
  })),
  refused: z.boolean(),
  refusalReason: z.string(),
});
