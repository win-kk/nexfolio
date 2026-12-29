import { publishedImageSrc } from "@/lib/media";
import { safeExternalUrl } from "@/lib/safe-url";

export type PortfolioTheme = "minimal" | "modern" | "dark";

const themeMap: Record<string, PortfolioTheme> = {
  minimal: "minimal",
  modern: "modern",
  dark: "dark",
  editorial: "minimal",
  forest: "minimal",
  ink: "modern",
  studio: "modern",
  navy: "modern",
  blue: "modern",
  plum: "dark",
};

const themes: Record<PortfolioTheme, {
  page: string;
  ink: string;
  muted: string;
  accent: string;
  card: string;
  chip: string;
  media: string;
  title: string;
  heading: string;
  footer: string;
}> = {
  minimal: {
    page: "bg-[#f7f4ee] text-[#2a241c]",
    ink: "text-[#2a241c]",
    muted: "text-[#6b6258]",
    accent: "text-[#6b6258]",
    card: "border-[#e4d8c8] bg-[#fffaf3]",
    chip: "border border-[#e4d8c8] bg-transparent text-[#2a241c]",
    media: "bg-[#efe7d8]",
    title: "font-resume",
    heading: "font-resume",
    footer: "border-[#e4d8c8] text-[#8a8176]",
  },
  modern: {
    page: "bg-white text-[#171717]",
    ink: "text-[#171717]",
    muted: "text-[#5c5852]",
    accent: "text-[#5c5852]",
    card: "border-[#e6e2d8] bg-white",
    chip: "border border-[#e6e2d8] bg-[#f7f5f1] text-[#171717]",
    media: "bg-[#f3f1ec]",
    title: "font-sans",
    heading: "font-sans",
    footer: "border-[#e6e2d8] text-[#8a847a]",
  },
  dark: {
    page: "bg-[#141414] text-[#f4f1ea]",
    ink: "text-[#f4f1ea]",
    muted: "text-[#b7b1a6]",
    accent: "text-[#b7b1a6]",
    card: "border-[#2c2c2c] bg-[#1b1b1b]",
    chip: "border border-[#2c2c2c] bg-[#222] text-[#f4f1ea]",
    media: "bg-[#222]",
    title: "font-sans",
    heading: "font-sans",
    footer: "border-[#2c2c2c] text-[#8a847a]",
  },
};

export type PortfolioContent = {
  title?: string;
  headline?: string;
  about?: string;
  theme?: string;
  enabled?: string[];
  showFooter?: boolean;
  avatar_path?: string;
  profile?: {
    skills?: string[];
    certifications?: string[];
    email?: string;
    website_url?: string;
    avatar_path?: string;
  };
  experiences?: Array<{ role?: string; company?: string; location?: string; start_date?: string; end_date?: string; description?: string }>;
  education?: Array<{ school?: string; degree?: string; field?: string; start_date?: string; end_date?: string }>;
  projects?: Array<{ id?: string | number; title?: string; description?: string; link?: string; project_url?: string; image_url?: string; image_path?: string }>;
  profileProjects?: Array<{ id?: string | number; title?: string; description?: string; link?: string; project_url?: string; image_url?: string; image_path?: string }>;
};

export function resolvePortfolioTheme(theme?: string): PortfolioTheme {
  return themeMap[theme ?? ""] ?? "modern";
}

export function PortfolioDocument({
  content,
  theme,
  preview = false,
}: {
  content: PortfolioContent;
  theme?: string;
  preview?: boolean;
}) {
  const resolved = resolvePortfolioTheme(theme ?? content.theme);
  const palette = themes[resolved];
  const enabled = Array.isArray(content.enabled) ? content.enabled : ["About me", "Selected projects"];
  const projects = Array.isArray(content.projects) && content.projects.length > 0
    ? content.projects
    : (content.profileProjects ?? []);
  const website = safeExternalUrl(content.profile?.website_url);
  const avatar = publishedImageSrc(content.avatar_path || content.profile?.avatar_path);

  return (
    <div className={`min-h-full ${palette.page}`}>
      <header className={`mx-auto max-w-5xl px-5 ${preview ? "py-10" : "py-16 sm:px-10 sm:py-24"}`}>
        <p className={`text-[0.8125rem] font-medium uppercase tracking-[0.18em] ${palette.accent}`}>Portfolio</p>
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="" className="mt-6 h-20 w-20 rounded-full object-cover" />
        ) : null}
        <h1 className={`mt-4 font-semibold tracking-tight ${palette.title} ${preview ? "text-4xl" : "text-5xl sm:text-6xl"} ${palette.ink}`}>
          {content.title || "Your name"}
        </h1>
        {content.headline ? <p className={`mt-4 max-w-2xl text-lg ${palette.muted}`}>{content.headline}</p> : null}
        {enabled.includes("About me") && content.about ? (
          <p className={`mt-8 max-w-3xl whitespace-pre-line text-base leading-8 ${palette.muted}`}>{content.about}</p>
        ) : null}
      </header>

      <div className={`mx-auto max-w-5xl space-y-14 px-5 pb-16 ${preview ? "" : "sm:px-10"}`}>
        {enabled.includes("Experience") && (content.experiences?.length ?? 0) > 0 ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Experience</h2>
            <div className="mt-6 space-y-6">
              {content.experiences?.map((item, index) => (
                <article key={index}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <h3 className={`text-2xl font-semibold ${palette.heading}`}>{item.role}</h3>
                    <span className={`text-sm ${palette.muted}`}>{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</span>
                  </div>
                  <p className={`mt-1 text-sm ${palette.muted}`}>{[item.company, item.location].filter(Boolean).join(" · ")}</p>
                  {item.description ? <p className={`mt-3 whitespace-pre-line text-sm leading-7 ${palette.muted}`}>{item.description}</p> : null}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {enabled.includes("Education") && (content.education?.length ?? 0) > 0 ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Education</h2>
            <div className="mt-6 space-y-4">
              {content.education?.map((item, index) => (
                <article key={index}>
                  <h3 className={`text-xl font-semibold ${palette.heading}`}>{item.school}</h3>
                  <p className={`mt-1 text-sm ${palette.muted}`}>{[item.degree, item.field].filter(Boolean).join(" · ")}</p>
                  <p className={`mt-1 text-sm ${palette.muted}`}>{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {enabled.includes("Skills") && (content.profile?.skills?.length ?? 0) > 0 ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Skills</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {content.profile?.skills?.map((skill) => (
                <span key={skill} className={`rounded-pill px-3 py-1.5 text-sm ${palette.chip}`}>{skill}</span>
              ))}
            </div>
          </section>
        ) : null}

        {enabled.includes("Selected projects") && projects.length > 0 ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Selected projects</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {projects.map((project, index) => {
                const href = safeExternalUrl(project.link || project.project_url);
                const image = publishedImageSrc(project.image_url || project.image_path);
                return (
                  <article key={project.id ?? index} className={`overflow-hidden rounded-[12px] border ${palette.card}`}>
                    <div className={`relative h-40 overflow-hidden ${palette.media}`}>
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className={`absolute bottom-4 left-4 text-[0.8125rem] uppercase tracking-[0.14em] ${palette.muted}`}>Project media</span>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className={`text-xl font-semibold ${palette.heading}`}>{project.title}</h3>
                      {project.description ? <p className={`mt-2 text-sm leading-6 ${palette.muted}`}>{project.description}</p> : null}
                      {href ? <a href={href} target="_blank" rel="noopener noreferrer" className={`mt-4 inline-block text-sm underline ${palette.ink}`}>View project</a> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {enabled.includes("Certifications") && (content.profile?.certifications?.length ?? 0) > 0 ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Certifications</h2>
            <p className={`mt-4 text-sm leading-7 ${palette.muted}`}>{content.profile?.certifications?.join(" · ")}</p>
          </section>
        ) : null}

        {enabled.includes("Contact") ? (
          <section>
            <h2 className={`text-[0.8125rem] font-medium uppercase tracking-[0.16em] ${palette.accent}`}>Contact</h2>
            <div className={`mt-4 space-y-2 text-sm ${palette.muted}`}>
              {content.profile?.email ? <p>{content.profile.email}</p> : null}
              {website ? <a className="block underline" href={website} target="_blank" rel="noopener noreferrer">{content.profile?.website_url}</a> : null}
            </div>
          </section>
        ) : null}
      </div>

      {content.showFooter !== false ? (
        <footer className={`border-t px-5 py-5 text-center text-[0.75rem] ${palette.footer}`}>
          Made with Nexfolio
        </footer>
      ) : null}
    </div>
  );
}
