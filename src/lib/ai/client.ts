import { DEMO_SAMPLE_PROFILE, normalizeProfile, normalizeResume } from "@/lib/ai/profile";
import { demoResumeDocument as sampleResumeDocument } from "@/lib/demo-content";
import type { CareerProfile, ResumeDocument } from "@/lib/ai/types";

function readJson<T>(key: string, fallback: T): T {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch {
    return fallback;
  }
}

export function readDemoProfile(): CareerProfile {
  if (typeof window === "undefined") return DEMO_SAMPLE_PROFILE;
  return normalizeProfile({
    firstName: readJson("nexfolio-demo-first-name", DEMO_SAMPLE_PROFILE.firstName),
    lastName: readJson("nexfolio-demo-last-name", DEMO_SAMPLE_PROFILE.lastName),
    headline: readJson("nexfolio-demo-headline", DEMO_SAMPLE_PROFILE.headline),
    summary: readJson("nexfolio-demo-summary", DEMO_SAMPLE_PROFILE.summary),
    skills: readJson("nexfolio-demo-skills", DEMO_SAMPLE_PROFILE.skills.join(", ")),
    experiences: readJson("nexfolio-demo-experiences", DEMO_SAMPLE_PROFILE.experiences),
    education: readJson("nexfolio-demo-education", DEMO_SAMPLE_PROFILE.education),
    projects: readJson("nexfolio-demo-profile-projects", DEMO_SAMPLE_PROFILE.projects),
    certifications: readJson("nexfolio-demo-certifications", ""),
    languages: readJson("nexfolio-demo-languages", ""),
  });
}

export type DemoResume = {
  id: string | number;
  name: string;
  role: string;
  document?: unknown;
  profileSnapshot?: { summary?: string; skills?: string };
};

export function readDemoResumes(): DemoResume[] {
  if (typeof window === "undefined") return [];
  return readJson<DemoResume[]>("nexfolio-demo-resumes", [
    { id: 101, name: "Software Engineer", role: "Junior Software Engineer", document: sampleResumeDocument, profileSnapshot: sampleResumeDocument.profileSnapshot },
    { id: 102, name: "Internship Resume", role: "Software Engineering Intern", document: { ...sampleResumeDocument, sections: ["Professional summary", "Education", "Skills", "Projects"] }, profileSnapshot: sampleResumeDocument.profileSnapshot },
  ]);
}

export function demoResumeDocument(resume: DemoResume, profile: CareerProfile): ResumeDocument {
  return normalizeResume(resume.document ?? {
    summary: resume.profileSnapshot?.summary || profile.summary,
    skills: resume.profileSnapshot?.skills || profile.skills,
    experiences: profile.experiences,
    education: profile.education,
    projects: profile.projects,
  }, profile);
}

export function applyResumeEdit(document: ResumeDocument, edit: { target: "summary" | "experience" | "project"; index: number; original: string; suggested: string }): ResumeDocument {
  if (edit.target === "summary") {
    return { ...document, summary: document.summary.replace(edit.original, edit.suggested) };
  }
  if (edit.target === "experience") {
    return {
      ...document,
      experiences: document.experiences.map((item, index) => index === edit.index ? { ...item, description: item.description.replace(edit.original, edit.suggested) } : item),
    };
  }
  return {
    ...document,
    projects: document.projects.map((item, index) => index === edit.index ? { ...item, description: item.description.replace(edit.original, edit.suggested) } : item),
  };
}

export async function readNdjson(response: Response, onEvent: (event: Record<string, unknown>) => void) {
  if (!response.body) throw new Error("The assistant returned an empty response.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      onEvent(JSON.parse(line) as Record<string, unknown>);
    }
    if (done) break;
  }
  if (buffer.trim()) onEvent(JSON.parse(buffer) as Record<string, unknown>);
}
