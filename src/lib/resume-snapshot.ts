export type ResumeDocument = {
  sections?: unknown;
  includeContact?: unknown;
  profile?: Record<string, unknown>;
  profileSnapshot?: Record<string, unknown>;
  experiences?: unknown;
  education?: unknown;
  projects?: unknown;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function sectionList(document: ResumeDocument): string[] {
  return asStringArray(document.sections);
}

function includesSection(sections: string[], ...names: string[]): boolean {
  return names.some((name) => sections.includes(name));
}

export function resumeIncludesContact(document: ResumeDocument = {}): boolean {
  if (document.includeContact === true) return true;
  return sectionList(document).includes("Contact");
}

/** Build the anonymous resume snapshot. Contact fields stay empty unless the owner opted in. */
export function makePublicResumeDocument(document: ResumeDocument = {}) {
  const sections = sectionList(document);
  const profile = asRecord(document.profile);
  const snapshot = asRecord(document.profileSnapshot);
  const includeContact = resumeIncludesContact(document);
  const experiences = Array.isArray(document.experiences) ? document.experiences : [];
  const education = Array.isArray(document.education) ? document.education : [];
  const projects = Array.isArray(document.projects) ? document.projects : [];

  return {
    sections,
    includeContact,
    avatar_path: asString(profile.avatar_path) || asString((document as { avatar_path?: unknown }).avatar_path),
    profile: {
      first_name: asString(profile.first_name),
      last_name: asString(profile.last_name),
      headline: asString(profile.headline) || asString(snapshot.headline),
      email: includeContact ? asString(profile.email) : "",
      location: includeContact ? asString(profile.location) : "",
      website_url: includeContact ? asString(profile.website_url) : "",
      summary: includesSection(sections, "Professional summary", "Profile")
        ? asString(profile.summary) || asString(snapshot.summary)
        : "",
      skills: includesSection(sections, "Skills") ? asStringArray(profile.skills) : [],
      avatar_path: asString(profile.avatar_path) || asString((document as { avatar_path?: unknown }).avatar_path),
    },
    profileSnapshot: {
      name: asString(snapshot.name),
      headline: asString(snapshot.headline),
      summary: includesSection(sections, "Professional summary", "Profile") ? asString(snapshot.summary) : "",
      skills: includesSection(sections, "Skills") ? asString(snapshot.skills) : "",
    },
    experiences: includesSection(sections, "Experience", "Work experience")
      ? experiences.map((item) => {
          const row = asRecord(item);
          return {
            role: asString(row.role),
            company: asString(row.company),
            location: asString(row.location),
            start_date: asString(row.start_date),
            end_date: asString(row.end_date),
            description: asString(row.description),
          };
        })
      : [],
    education: includesSection(sections, "Education")
      ? education.map((item) => {
          const row = asRecord(item);
          return {
            school: asString(row.school),
            degree: asString(row.degree),
            field: asString(row.field),
            start_date: asString(row.start_date),
            end_date: asString(row.end_date),
          };
        })
      : [],
    projects: includesSection(sections, "Projects")
      ? projects.map((item) => {
          const row = asRecord(item);
          return {
            title: asString(row.title),
            description: asString(row.description),
            project_url: asString(row.project_url),
            image_path: asString(row.image_path),
          };
        })
      : [],
  };
}
