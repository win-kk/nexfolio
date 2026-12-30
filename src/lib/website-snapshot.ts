export const DEFAULT_WEBSITE_SECTIONS = ["About me", "Experience", "Education", "Skills", "Selected projects"];

type Row = Record<string, unknown>;

function asRecord(value: unknown): Row {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Row : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function enabledSections(draft: Row): string[] {
  const enabled = asStringArray(draft.enabled);
  return enabled.length ? enabled : DEFAULT_WEBSITE_SECTIONS;
}

/** Public portfolio snapshot built from the stored draft and the owner's database rows. */
export function buildPublishedPortfolioSnapshot(input: {
  draft: unknown;
  profile: Row | null;
  experiences: Row[];
  education: Row[];
  profileProjects: Row[];
}) {
  const draft = asRecord(input.draft);
  const profile = input.profile ?? {};
  const enabled = enabledSections(draft);
  const contact = enabled.includes("Contact");
  const titleLinked = draft.titleLinked !== false;
  const headlineLinked = draft.headlineLinked !== false;
  const aboutLinked = draft.aboutLinked !== false;
  const profileName = [asString(profile.first_name), asString(profile.last_name)].filter(Boolean).join(" ");

  return {
    title: titleLinked ? profileName : asString(draft.title) || profileName,
    headline: headlineLinked ? asString(profile.headline) : asString(draft.headline),
    about: enabled.includes("About me")
      ? (aboutLinked ? asString(profile.summary) : asString(draft.about))
      : "",
    theme: asString(draft.theme) || "editorial",
    visibility: "Public",
    enabled,
    showFooter: draft.showFooter !== false,
    titleLinked,
    headlineLinked,
    aboutLinked,
    publishedPreview: draft.publishedPreview === true,
    avatar_path: asString(profile.avatar_path),
    projects: enabled.includes("Selected projects") && Array.isArray(draft.projects)
      ? draft.projects.map((item) => {
          const project = asRecord(item);
          return {
            title: asString(project.title),
            description: asString(project.description),
            link: asString(project.link) || asString(project.project_url),
          };
        })
      : [],
    profileProjects: enabled.includes("Selected projects")
      ? input.profileProjects.map((item) => ({
          title: asString(item.title),
          description: asString(item.description),
          project_url: asString(item.project_url),
          image_path: asString(item.image_path),
        }))
      : [],
    experiences: enabled.includes("Experience")
      ? input.experiences.map((item) => ({
          role: asString(item.role),
          company: asString(item.company),
          location: asString(item.location),
          start_date: asString(item.start_date),
          end_date: asString(item.end_date),
          description: asString(item.description),
        }))
      : [],
    education: enabled.includes("Education")
      ? input.education.map((item) => ({
          school: asString(item.school),
          degree: asString(item.degree),
          field: asString(item.field),
          start_date: asString(item.start_date),
          end_date: asString(item.end_date),
          description: asString(item.description),
        }))
      : [],
    profile: {
      first_name: "",
      last_name: "",
      headline: "",
      summary: enabled.includes("About me") && aboutLinked ? asString(profile.summary) : "",
      skills: enabled.includes("Skills") ? asStringArray(profile.skills) : [],
      certifications: enabled.includes("Certifications") ? asStringArray(profile.certifications) : [],
      email: contact ? asString(profile.email) : "",
      website_url: contact ? asString(profile.website_url) : "",
      avatar_path: asString(profile.avatar_path),
    },
  };
}
