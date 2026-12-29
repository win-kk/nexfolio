import { describe, expect, it } from "vitest";
import { buildDemoJobMatch, buildDemoResumeTailor } from "@/lib/ai/demo";
import { emptyProfileRefusal, sanitizeJobMatch, sanitizeResumeTailor } from "@/lib/ai/guardrails";
import { DEMO_SAMPLE_PROFILE, isEmptyProfile, normalizeProfile } from "@/lib/ai/profile";
import type { JobMatchResult, ResumeDocument, ResumeTailorResult } from "@/lib/ai/types";

const empty = normalizeProfile({});
const sparse = normalizeProfile({ skills: ["SQL"], summary: "Student learning databases." });
const resume: ResumeDocument = {
  summary: DEMO_SAMPLE_PROFILE.summary,
  skills: DEMO_SAMPLE_PROFILE.skills,
  experiences: DEMO_SAMPLE_PROFILE.experiences,
  education: DEMO_SAMPLE_PROFILE.education,
  projects: [],
};

describe("profile grounding", () => {
  it("treats a blank profile as empty", () => {
    expect(isEmptyProfile(empty)).toBe(true);
    expect(isEmptyProfile(DEMO_SAMPLE_PROFILE)).toBe(false);
  });

  it("refuses empty profiles", () => {
    const refusal = emptyProfileRefusal("job match") as JobMatchResult;
    expect(refusal.refused).toBe(true);
    expect(refusal.matchedSkills).toEqual([]);
  });

  it("drops invented matched skills and history", () => {
    const raw: JobMatchResult = {
      summary: "Worked at Invented Corp in 2018 and improved conversion by 40%.",
      matchedSkills: [
        { skill: "React", evidence: "Saved profile skill: React." },
        { skill: "Kubernetes", evidence: "Led a cluster migration." },
      ],
      missingSkills: [{ skill: "Accessibility", note: "Not on the saved profile." }],
      gapNotes: ["No Kubernetes experience is listed."],
      highlightSuggestions: ["Highlight React from the saved profile."],
      disclaimer: "",
      refused: false,
      refusalReason: "",
    };
    const clean = sanitizeJobMatch(raw, DEMO_SAMPLE_PROFILE);
    expect(clean.matchedSkills.map((item) => item.skill)).toEqual(["React"]);
    expect(clean.summary).not.toMatch(/Invented Corp|2018|40%/);
    expect(clean.disclaimer).toMatch(/not a hiring score/i);
  });

  it("keeps demo matches grounded for sparse and rich profiles", () => {
    const jd = "Need React, TypeScript, SQL, accessibility, testing, and Kubernetes.";
    const sparseMatch = sanitizeJobMatch(buildDemoJobMatch(jd, sparse), sparse);
    const richMatch = sanitizeJobMatch(buildDemoJobMatch(jd, DEMO_SAMPLE_PROFILE), DEMO_SAMPLE_PROFILE);
    expect(sparseMatch.matchedSkills.every((item) => item.skill.toLowerCase() === "sql")).toBe(true);
    expect(richMatch.matchedSkills.some((item) => item.skill === "React")).toBe(true);
    expect(richMatch.matchedSkills.some((item) => item.skill === "Kubernetes")).toBe(false);
    expect(richMatch.matchedSkills.some((item) => item.skill.toLowerCase() === "java")).toBe(false);
    expect(richMatch.missingSkills.some((item) => item.skill.toLowerCase() === "testing")).toBe(true);
  });

  it("rejects resume edits that invent metrics or unknown original text", () => {
    const raw: ResumeTailorResult = {
      refused: false,
      refusalReason: "",
      edits: [
        {
          id: "ok",
          target: "summary",
          index: 0,
          original: DEMO_SAMPLE_PROFILE.summary,
          suggested: `${DEMO_SAMPLE_PROFILE.summary} Saved skills include React and TypeScript.`,
          reason: "Uses saved skills.",
        },
        {
          id: "bad-metric",
          target: "experience",
          index: 0,
          original: DEMO_SAMPLE_PROFILE.experiences[0].description,
          suggested: "Raised conversion by 40% at Northstar Digital.",
          reason: "Adds a metric.",
        },
        {
          id: "missing-original",
          target: "summary",
          index: 0,
          original: "This sentence is not on the resume.",
          suggested: "Still not grounded.",
          reason: "Bad original.",
        },
      ],
    };
    const clean = sanitizeResumeTailor(raw, DEMO_SAMPLE_PROFILE, resume);
    expect(clean.edits.map((edit) => edit.id)).toEqual(["ok"]);
  });

  it("builds demo resume edits from existing text only", () => {
    const result = sanitizeResumeTailor(
      buildDemoResumeTailor("React TypeScript internship", DEMO_SAMPLE_PROFILE, resume),
      DEMO_SAMPLE_PROFILE,
      resume,
    );
    expect(result.refused).toBe(false);
    expect(result.edits.length).toBeGreaterThan(0);
    expect(result.edits.every((edit) => resume.summary.includes(edit.original) || resume.experiences.some((item) => item.description.includes(edit.original)))).toBe(true);
  });
});
