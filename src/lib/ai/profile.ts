import type { CareerEducation, CareerExperience, CareerProfile, CareerProject, ResumeDocument } from "@/lib/ai/types";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((item) => asString(item)).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function asExperience(value: unknown): CareerExperience | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const role = asString(item.role) || asString(item.job_title);
  const company = asString(item.company) || asString(item.company_name);
  if (!role && !company && !asString(item.description)) return null;
  return {
    role,
    company,
    location: asString(item.location),
    startDate: asString(item.startDate) || asString(item.start_date) || asString(item.start),
    endDate: asString(item.endDate) || asString(item.end_date) || asString(item.end),
    description: asString(item.description),
  };
}

function asEducation(value: unknown): CareerEducation | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const school = asString(item.school) || asString(item.institution);
  const degree = asString(item.degree);
  if (!school && !degree) return null;
  return {
    school,
    degree,
    field: asString(item.field) || asString(item.field_of_study),
    startDate: asString(item.startDate) || asString(item.start_date) || asString(item.start),
    endDate: asString(item.endDate) || asString(item.end_date) || asString(item.end),
  };
}

function asProject(value: unknown): CareerProject | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const title = asString(item.title);
  const description = asString(item.description);
  if (!title && !description) return null;
  return { title, description };
}

export function normalizeProfile(input: unknown): CareerProfile {
  const source = input && typeof input === "object" ? input as Record<string, unknown> : {};
  return {
    firstName: asString(source.firstName) || asString(source.first_name),
    lastName: asString(source.lastName) || asString(source.last_name),
    headline: asString(source.headline),
    summary: asString(source.summary),
    skills: asStringArray(source.skills),
    experiences: Array.isArray(source.experiences) ? source.experiences.map(asExperience).filter((item): item is CareerExperience => Boolean(item)) : [],
    education: Array.isArray(source.education) ? source.education.map(asEducation).filter((item): item is CareerEducation => Boolean(item)) : Array.isArray(source.educations) ? source.educations.map(asEducation).filter((item): item is CareerEducation => Boolean(item)) : [],
    projects: Array.isArray(source.projects) ? source.projects.map(asProject).filter((item): item is CareerProject => Boolean(item)) : [],
    certifications: asStringArray(source.certifications),
    languages: asStringArray(source.languages),
  };
}

export function normalizeResume(input: unknown, fallback?: CareerProfile): ResumeDocument {
  const source = input && typeof input === "object" ? input as Record<string, unknown> : {};
  const nested = source.document && typeof source.document === "object" ? source.document as Record<string, unknown> : source;
  const profile = nested.profile && typeof nested.profile === "object" ? nested.profile as Record<string, unknown> : {};
  const snapshot = nested.profileSnapshot && typeof nested.profileSnapshot === "object" ? nested.profileSnapshot as Record<string, unknown> : {};
  const summary = asString(profile.summary) || asString(snapshot.summary) || asString(nested.summary) || fallback?.summary || "";
  const skills = asStringArray(profile.skills).length ? asStringArray(profile.skills) : asStringArray(snapshot.skills).length ? asStringArray(snapshot.skills) : fallback?.skills ?? [];
  const experiences = Array.isArray(nested.experiences) ? nested.experiences.map(asExperience).filter((item): item is CareerExperience => Boolean(item)) : fallback?.experiences ?? [];
  const education = Array.isArray(nested.education) ? nested.education.map(asEducation).filter((item): item is CareerEducation => Boolean(item)) : fallback?.education ?? [];
  const projects = Array.isArray(nested.projects) ? nested.projects.map(asProject).filter((item): item is CareerProject => Boolean(item)) : fallback?.projects ?? [];
  return { summary, skills, experiences, education, projects };
}

export function isEmptyProfile(profile: CareerProfile) {
  return !profile.summary
    && profile.skills.length === 0
    && profile.experiences.length === 0
    && profile.education.length === 0
    && profile.projects.length === 0;
}

export function profileCorpus(profile: CareerProfile, resume?: ResumeDocument) {
  const parts = [
    profile.firstName,
    profile.lastName,
    profile.headline,
    profile.summary,
    ...profile.skills,
    ...profile.certifications,
    ...profile.languages,
    ...profile.experiences.flatMap((item) => [item.role, item.company, item.location, item.startDate, item.endDate, item.description]),
    ...profile.education.flatMap((item) => [item.school, item.degree, item.field, item.startDate, item.endDate]),
    ...profile.projects.flatMap((item) => [item.title, item.description]),
  ];
  if (resume) {
    parts.push(
      resume.summary,
      ...resume.skills,
      ...resume.experiences.flatMap((item) => [item.role, item.company, item.location, item.startDate, item.endDate, item.description]),
      ...resume.education.flatMap((item) => [item.school, item.degree, item.field, item.startDate, item.endDate]),
      ...resume.projects.flatMap((item) => [item.title, item.description]),
    );
  }
  return parts.filter(Boolean).join("\n");
}

export function serializeProfile(profile: CareerProfile) {
  return JSON.stringify(profile, null, 2);
}

export const DEMO_SAMPLE_PROFILE: CareerProfile = {
  firstName: "Alex",
  lastName: "Morgan",
  headline: "Software Engineering Student | Full-stack Developer",
  summary: "Software engineering student focused on building practical web applications. Interested in thoughtful product design, clean code, and using technology to solve real problems.",
  skills: ["TypeScript", "JavaScript", "React", "Next.js", "Java", "SQL", "Git", "Problem Solving"],
  experiences: [{
    role: "Web Development Intern",
    company: "Northstar Digital",
    location: "Remote",
    startDate: "06/2025",
    endDate: "08/2025",
    description: "Built responsive interface components and collaborated with a small product team to improve usability across key pages.",
  }],
  education: [{
    school: "Chiang Mai University",
    degree: "Bachelor of Software Engineering",
    field: "Software Engineering",
    startDate: "2025",
    endDate: "2029",
  }],
  projects: [],
  certifications: [],
  languages: [],
};
