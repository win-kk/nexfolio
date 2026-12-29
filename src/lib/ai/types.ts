export type CareerExperience = {
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type CareerEducation = {
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
};

export type CareerProject = {
  title: string;
  description: string;
};

export type CareerProfile = {
  firstName: string;
  lastName: string;
  headline: string;
  summary: string;
  skills: string[];
  experiences: CareerExperience[];
  education: CareerEducation[];
  projects: CareerProject[];
  certifications: string[];
  languages: string[];
};

export type ResumeDocument = {
  summary: string;
  skills: string[];
  experiences: CareerExperience[];
  education: CareerEducation[];
  projects: CareerProject[];
};

export type JobMatchResult = {
  summary: string;
  matchedSkills: { skill: string; evidence: string }[];
  missingSkills: { skill: string; note: string }[];
  gapNotes: string[];
  highlightSuggestions: string[];
  disclaimer: string;
  refused: boolean;
  refusalReason: string;
};

export type ResumeEdit = {
  id: string;
  target: "summary" | "experience" | "project";
  index: number;
  original: string;
  suggested: string;
  reason: string;
};

export type ResumeTailorResult = {
  edits: ResumeEdit[];
  refused: boolean;
  refusalReason: string;
};

export type AiMode = "demo" | "live";
