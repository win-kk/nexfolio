import { NOT_A_HIRING_SCORE, skillIsGrounded } from "@/lib/ai/guardrails";
import { DEMO_SAMPLE_PROFILE, isEmptyProfile } from "@/lib/ai/profile";
import type { CareerProfile, JobMatchResult, ResumeDocument, ResumeTailorResult } from "@/lib/ai/types";

function normalizeSkillText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
}

function mentionsSkill(jobDescription: string, skill: string) {
  const haystack = ` ${normalizeSkillText(jobDescription)} `;
  const needle = ` ${normalizeSkillText(skill)} `;
  return needle.trim().length > 0 && haystack.includes(needle);
}

function mentionedSkills(jobDescription: string, skills: string[]) {
  return skills.filter((skill) => mentionsSkill(jobDescription, skill));
}

function extractJdSkills(jobDescription: string) {
  const catalog = [
    "TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Java", "Python", "SQL", "Git",
    "REST APIs", "Testing", "Accessibility", "Communication", "Problem solving", "Teamwork",
    "responsive design", "HTML", "CSS", "Docker", "AWS", "Figma",
  ];
  return catalog.filter((skill) => mentionsSkill(jobDescription, skill));
}

export function buildDemoJobMatch(jobDescription: string, profile: CareerProfile = DEMO_SAMPLE_PROFILE): JobMatchResult {
  if (isEmptyProfile(profile)) {
    return {
      summary: "",
      matchedSkills: [],
      missingSkills: [],
      gapNotes: [],
      highlightSuggestions: [],
      disclaimer: NOT_A_HIRING_SCORE,
      refused: true,
      refusalReason: "Your saved profile is empty, so Nexfolio cannot produce a grounded job match. Add skills, experience, or education first.",
    };
  }

  const requested = extractJdSkills(jobDescription);
  const matched = requested.filter((skill) => skillIsGrounded(skill, profile) || mentionedSkills(jobDescription, profile.skills).includes(skill));
  const profileMatches = mentionedSkills(jobDescription, profile.skills);
  const matchedSkills = [...matched, ...profileMatches]
    .filter((skill, index, list) => list.findIndex((item) => item.toLowerCase() === skill.toLowerCase()) === index)
    .map((skill) => ({
    skill,
    evidence: profile.skills.some((item) => item.toLowerCase() === skill.toLowerCase())
      ? `Saved profile skill: ${skill}.`
      : `Mentioned in saved experience or summary for ${profile.firstName} ${profile.lastName}.`.trim(),
  }));
  const matchedNames = new Set(matchedSkills.map((item) => item.skill.toLowerCase()));
  const missingSkills = requested
    .filter((skill) => !matchedNames.has(skill.toLowerCase()) && !skillIsGrounded(skill, profile))
    .map((skill) => ({ skill, note: "This requirement is not on the saved demo profile." }));

  return {
    summary: `Demo sample for ${profile.firstName} ${profile.lastName}: compared the pasted job description with the saved profile. This demo never calls an AI provider.`,
    matchedSkills,
    missingSkills,
    gapNotes: missingSkills.length
      ? missingSkills.map((item) => `${item.skill} is requested and is not listed on the saved profile.`)
      : ["No extra gaps were found among the demo skill phrases in this description."],
    highlightSuggestions: matchedSkills.slice(0, 3).map((item) => `Highlight ${item.skill} because it already appears on the saved profile.`),
    disclaimer: NOT_A_HIRING_SCORE,
    refused: false,
    refusalReason: "",
  };
}

export function buildDemoResumeTailor(jobDescription: string, profile: CareerProfile, resume: ResumeDocument): ResumeTailorResult {
  if (isEmptyProfile(profile) || (!resume.summary && resume.experiences.length === 0 && resume.projects.length === 0)) {
    return {
      edits: [],
      refused: true,
      refusalReason: "Your saved profile is empty, so Nexfolio cannot produce grounded resume edits. Add profile details first.",
    };
  }

  const edits: ResumeTailorResult["edits"] = [];
  const focus = mentionedSkills(jobDescription, profile.skills).slice(0, 3);
  if (resume.summary) {
    const suggested = focus.length
      ? `${resume.summary} Relevant saved skills for this role: ${focus.join(", ")}.`
      : resume.summary;
    if (suggested !== resume.summary) {
      edits.push({
        id: "demo-summary",
        target: "summary",
        index: 0,
        original: resume.summary,
        suggested,
        reason: "Keeps the existing summary and names skills already saved on the profile.",
      });
    }
  }

  resume.experiences.forEach((experience, index) => {
    if (!experience.description) return;
    const suggested = `${experience.description} Saved role: ${experience.role || "the existing role"} at ${experience.company || "the existing employer"}.`;
    if (suggested !== experience.description) {
      edits.push({
        id: `demo-experience-${index}`,
        target: "experience",
        index,
        original: experience.description,
        suggested,
        reason: "Restates the existing role and employer without adding new history.",
      });
    }
  });

  return { edits: edits.slice(0, 4), refused: false, refusalReason: "" };
}
