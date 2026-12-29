import { profileCorpus } from "@/lib/ai/profile";
import type { CareerProfile, JobMatchResult, ResumeDocument, ResumeEdit, ResumeTailorResult } from "@/lib/ai/types";

export const NOT_A_HIRING_SCORE =
  "This comparison is not a hiring score. Review the job requirements and only claim skills you can honestly demonstrate.";

const YEAR_RE = /\b(?:19|20)\d{2}\b/g;
const METRIC_RE = /\b\d+(?:\.\d+)?\s*(?:%|percent\b|x\b|k\b|hrs?\b|hours\b|users\b|customers\b|requests\b)/gi;

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
}

function includesNormalized(corpus: string, value: string) {
  const haystack = normalize(corpus).split(" ").filter(Boolean);
  const needle = normalize(value).split(" ").filter(Boolean);
  if (needle.length === 0) return false;
  return haystack.some((_, index) => needle.every((token, offset) => haystack[index + offset] === token));
}

export function skillIsGrounded(skill: string, profile: CareerProfile) {
  return includesNormalized(profileCorpus(profile), skill);
}

function extractYears(text: string) {
  return text.match(YEAR_RE) ?? [];
}

function extractMetrics(text: string) {
  return text.match(METRIC_RE) ?? [];
}

function allowedFactSet(profile: CareerProfile, resume?: ResumeDocument) {
  const values = [
    ...profile.experiences.flatMap((item) => [item.company, item.role, item.startDate, item.endDate]),
    ...profile.education.flatMap((item) => [item.school, item.degree, item.field, item.startDate, item.endDate]),
    ...profile.projects.map((item) => item.title),
    ...profile.certifications,
  ];
  if (resume) {
    values.push(
      ...resume.experiences.flatMap((item) => [item.company, item.role, item.startDate, item.endDate]),
      ...resume.education.flatMap((item) => [item.school, item.degree, item.field, item.startDate, item.endDate]),
      ...resume.projects.map((item) => item.title),
    );
  }
  return values.filter(Boolean);
}

export function findInventedHistory(text: string, profile: CareerProfile, resume?: ResumeDocument) {
  const corpus = profileCorpus(profile, resume);
  const invented: string[] = [];
  for (const year of extractYears(text)) {
    if (!corpus.includes(year)) invented.push(year);
  }
  for (const metric of extractMetrics(text)) {
    if (!corpus.toLowerCase().includes(metric.toLowerCase()) && !/^\d{4}$/.test(metric)) {
      invented.push(metric);
    }
  }
  return invented;
}

function textIsGrounded(text: string, profile: CareerProfile, resume?: ResumeDocument) {
  if (!text.trim()) return true;
  return findInventedHistory(text, profile, resume).length === 0;
}

export function emptyProfileRefusal(kind: "job match" | "resume tailoring"): JobMatchResult | ResumeTailorResult {
  const refusalReason = `Your saved profile is empty, so Nexfolio cannot produce a grounded ${kind}. Add skills, experience, or education first.`;
  if (kind === "job match") {
    return {
      summary: "",
      matchedSkills: [],
      missingSkills: [],
      gapNotes: [],
      highlightSuggestions: [],
      disclaimer: NOT_A_HIRING_SCORE,
      refused: true,
      refusalReason,
    };
  }
  return { edits: [], refused: true, refusalReason };
}

export function sanitizeJobMatch(raw: JobMatchResult, profile: CareerProfile): JobMatchResult {
  if (raw.refused) {
    return {
      ...raw,
      matchedSkills: [],
      missingSkills: [],
      gapNotes: raw.gapNotes.filter((note) => textIsGrounded(note, profile)),
      highlightSuggestions: [],
      disclaimer: NOT_A_HIRING_SCORE,
    };
  }

  const matchedSkills = raw.matchedSkills
    .filter((item) => skillIsGrounded(item.skill, profile))
    .filter((item, index, list) => list.findIndex((other) => other.skill.toLowerCase() === item.skill.toLowerCase()) === index)
    .map((item) => ({
      skill: item.skill.trim(),
      evidence: textIsGrounded(item.evidence, profile) && item.evidence.trim()
        ? item.evidence.trim()
        : `Listed on the saved profile as ${item.skill.trim()}.`,
    }));

  const matchedNames = new Set(matchedSkills.map((item) => normalize(item.skill)));
  const missingSkills = raw.missingSkills
    .filter((item) => item.skill.trim() && !matchedNames.has(normalize(item.skill)) && !skillIsGrounded(item.skill, profile))
    .map((item) => ({
      skill: item.skill.trim(),
      note: textIsGrounded(item.note, profile) ? item.note.trim() : "This skill is not present on the saved profile.",
    }));

  return {
    summary: textIsGrounded(raw.summary, profile) ? raw.summary.trim() : "The saved profile was compared with the job description. Only grounded matches are shown.",
    matchedSkills,
    missingSkills,
    gapNotes: raw.gapNotes.map((note) => note.trim()).filter((note) => note && textIsGrounded(note, profile)),
    highlightSuggestions: raw.highlightSuggestions.map((note) => note.trim()).filter((note) => note && textIsGrounded(note, profile)),
    disclaimer: NOT_A_HIRING_SCORE,
    refused: false,
    refusalReason: "",
  };
}

function originalExists(edit: ResumeEdit, resume: ResumeDocument) {
  if (edit.target === "summary") return resume.summary.includes(edit.original) || resume.summary.trim() === edit.original.trim();
  if (edit.target === "experience") return Boolean(resume.experiences[edit.index]?.description.includes(edit.original) || resume.experiences[edit.index]?.description.trim() === edit.original.trim());
  return Boolean(resume.projects[edit.index]?.description.includes(edit.original) || resume.projects[edit.index]?.description.trim() === edit.original.trim());
}

function suggestionKeepsFacts(edit: ResumeEdit, profile: CareerProfile, resume: ResumeDocument) {
  const allowed = `${edit.original}\n${profileCorpus(profile, resume)}`;
  for (const fact of allowedFactSet(profile, resume)) {
    if (includesNormalized(edit.suggested, fact) && !includesNormalized(allowed, fact) && !includesNormalized(edit.original, fact)) {
      return false;
    }
  }
  return textIsGrounded(edit.suggested, profile, resume);
}

export function sanitizeResumeTailor(raw: ResumeTailorResult, profile: CareerProfile, resume: ResumeDocument): ResumeTailorResult {
  if (raw.refused) {
    return { edits: [], refused: true, refusalReason: raw.refusalReason || "Resume tailoring was refused because the profile is too sparse to ground edits." };
  }

  const edits = raw.edits.filter((edit) => {
    if (!edit.original.trim() || !edit.suggested.trim() || edit.original.trim() === edit.suggested.trim()) return false;
    if (!originalExists(edit, resume)) return false;
    return suggestionKeepsFacts(edit, profile, resume);
  }).map((edit, index) => ({
    ...edit,
    id: edit.id || `edit-${index + 1}`,
    original: edit.original.trim(),
    suggested: edit.suggested.trim(),
    reason: textIsGrounded(edit.reason, profile, resume) ? edit.reason.trim() : "Reworded using facts already on this resume.",
  }));

  return { edits, refused: false, refusalReason: "" };
}

export function groundednessIssues(text: string, profile: CareerProfile, resume?: ResumeDocument) {
  return findInventedHistory(text, profile, resume);
}
