import { publishedImageSrc } from "@/lib/media";
import { safeExternalUrl } from "@/lib/safe-url";

export type ResumeDocumentData = {
  sections?: string[];
  includeContact?: boolean;
  avatar_path?: string;
  profile?: {
    first_name?: string;
    last_name?: string;
    headline?: string;
    email?: string;
    location?: string;
    website_url?: string;
    summary?: string;
    skills?: string[];
    avatar_path?: string;
  };
  profileSnapshot?: {
    name?: string;
    headline?: string;
    summary?: string;
    skills?: string;
  };
  experiences?: Array<{
    id?: string | number;
    role?: string;
    company?: string;
    location?: string;
    start_date?: string;
    end_date?: string;
    description?: string;
  }>;
  education?: Array<{
    id?: string | number;
    school?: string;
    degree?: string;
    field?: string;
    start_date?: string;
    end_date?: string;
  }>;
  projects?: Array<{
    id?: string | number;
    title?: string;
    description?: string;
    project_url?: string;
    image_path?: string;
    image_url?: string;
  }>;
};

const templateClass: Record<string, string> = {
  Professional: "resume-template-professional",
  Modern: "resume-template-modern",
  Minimal: "resume-template-minimal",
  Executive: "resume-template-executive",
};

export function ResumeDocument({
  document,
  template = "Professional",
  fallbackName,
  fallbackRole,
  showContact,
  compact = false,
}: {
  document?: ResumeDocumentData | null;
  template?: string;
  fallbackName?: string;
  fallbackRole?: string;
  showContact?: boolean;
  compact?: boolean;
}) {
  const content = document ?? {};
  const profile = content.profile ?? {};
  const snapshot = content.profileSnapshot ?? {};
  const sections = Array.isArray(content.sections) ? content.sections : [];
  const includeContact = showContact ?? content.includeContact === true;
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || snapshot.name || fallbackName || "Your name";
  const headline = profile.headline || snapshot.headline || fallbackRole || "";
  const summary = profile.summary || snapshot.summary || "";
  const skills = Array.isArray(profile.skills) && profile.skills.length
    ? profile.skills
    : (snapshot.skills ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  const experiences = Array.isArray(content.experiences) ? content.experiences : [];
  const education = Array.isArray(content.education) ? content.education : [];
  const projects = Array.isArray(content.projects) ? content.projects : [];
  const website = includeContact ? safeExternalUrl(profile.website_url) : null;
  const avatar = publishedImageSrc(content.avatar_path || profile.avatar_path);

  return (
    <article className={`resume-document ${templateClass[template] ?? templateClass.Professional} bg-white text-[#243044] ${compact ? "resume-document-compact p-6" : "px-7 py-9 sm:px-14 sm:py-12"}`}>
      <header className="border-b-2 pb-5">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" className={`mb-4 rounded-full object-cover ${compact ? "h-12 w-12" : "h-16 w-16"}`} />
        ) : null}
        <h1 className={`font-resume font-semibold tracking-tight ${compact ? "text-2xl" : "text-3xl sm:text-4xl"}`}>{fullName}</h1>
        {headline ? <p className="mt-2 text-sm font-semibold text-muted">{headline}</p> : null}
        {includeContact ? (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            {profile.email ? <span>{profile.email}</span> : null}
            {profile.location ? <span>{profile.location}</span> : null}
            {website ? <a href={website} target="_blank" rel="noopener noreferrer" className="underline">{profile.website_url}</a> : null}
          </div>
        ) : null}
      </header>

      {(sections.includes("Professional summary") || sections.includes("Profile")) && summary ? (
        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Profile</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-7">{summary}</p>
        </section>
      ) : null}

      {sections.some((section) => ["Experience", "Work experience"].includes(section)) && experiences.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Experience</h2>
          <div className="mt-3 space-y-4">
            {experiences.map((item, index) => (
              <div key={item.id ?? index}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-sm font-bold">{item.role}</h3>
                  <span className="text-xs text-muted">{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{item.company}{item.location ? ` · ${item.location}` : ""}</p>
                {item.description ? <p className="mt-2 whitespace-pre-line text-sm leading-6">{item.description}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {sections.includes("Education") && education.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Education</h2>
          <div className="mt-3 space-y-3">
            {education.map((item, index) => (
              <div key={item.id ?? index}>
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="text-sm font-bold">{item.school}</h3>
                  <span className="text-xs text-muted">{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{[item.degree, item.field].filter(Boolean).join(" · ")}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {sections.includes("Skills") && skills.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Skills</h2>
          <p className="mt-3 text-sm leading-6">{skills.join(" · ")}</p>
        </section>
      ) : null}

      {sections.includes("Projects") && projects.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em]">Projects</h2>
          <div className="mt-3 space-y-3">
            {projects.map((item, index) => {
              const href = safeExternalUrl(item.project_url);
              const image = publishedImageSrc(item.image_url || item.image_path);
              return (
                <div key={item.id ?? index}>
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt="" className="mb-2 h-28 w-full max-w-sm rounded object-cover" />
                  ) : null}
                  <h3 className="text-sm font-bold">{item.title}</h3>
                  {item.description ? <p className="mt-1 text-sm leading-6">{item.description}</p> : null}
                  {href ? <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline">View project</a> : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </article>
  );
}
