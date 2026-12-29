import { NOT_A_HIRING_SCORE } from "@/lib/ai/guardrails";
import { serializeProfile } from "@/lib/ai/profile";
import type { CareerProfile, ResumeDocument } from "@/lib/ai/types";

export const JOB_MATCH_INSTRUCTIONS = `You compare a job description with one person's saved career profile.
Rules:
- Use only facts that appear in the saved profile.
- Never invent employers, degrees, dates, skills, or metrics.
- A matched skill must already exist on the profile. Cite the profile evidence.
- A missing skill is a job requirement that is not on the profile.
- Do not output a percentage, rank, or hiring score.
- ${NOT_A_HIRING_SCORE}
- If the profile is empty, set refused=true and explain that the user must add profile details first.
- Keep notes short and specific.`;

export const RESUME_TAILOR_INSTRUCTIONS = `You suggest resume edits for one existing resume.
Rules:
- Edit only the summary, experience descriptions, or project descriptions already present.
- The original field must quote the current resume text exactly.
- Suggested text may reorder or emphasize existing facts. It must not add employers, degrees, dates, skills, or metrics that are not already on the profile or resume.
- Never invent history.
- If the profile or resume is empty, set refused=true and return no edits.
- Return at most 6 edits.`;

export function jobMatchPrompt(profile: CareerProfile, role: string, jobDescription: string) {
  return `Target role: ${role || "(not specified)"}

Job description:
${jobDescription}

Saved profile:
${serializeProfile(profile)}`;
}

export function resumeTailorPrompt(profile: CareerProfile, resume: ResumeDocument, role: string, jobDescription: string) {
  return `Target role: ${role || "(not specified)"}

Job description:
${jobDescription}

Saved profile:
${serializeProfile(profile)}

Resume to tailor:
${JSON.stringify(resume, null, 2)}`;
}
