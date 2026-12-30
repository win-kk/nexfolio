import { publishedImageSrc } from "@/lib/media";
import { safeExternalUrl } from "@/lib/safe-url";

export type PortfolioTheme = "editorial" | "modern" | "dark";

const themeMap: Record<string, PortfolioTheme> = {
  editorial: "editorial",
  minimal: "editorial",
  modern: "modern",
  dark: "dark",
  forest: "editorial",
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
  rule: string;
  nav: string;
}> = {
  editorial: {
    page: "bg-[#F4EFE6] text-[#1B1916]",
    ink: "text-[#1B1916]",
    muted: "text-[#6B645C]",
    accent: "text-[#8E3D22]",
    card: "border-[#D9D1C3] bg-[#FBF8F2]",
    chip: "border border-[#D9D1C3] bg-[#F4EFE6] text-[#1B1916]",
    media: "bg-[#EBE4D7]",
    title: "font-display",
    heading: "font-display",
    footer: "border-[#D9D1C3] text-[#6B645C]",
    rule: "border-[#1B1916]",
    nav: "text-[#45403A]",
  },
  modern: {
    page: "bg-[#FBF8F2] text-[#1B1916]",
    ink: "text-[#1B1916]",
    muted: "text-[#6B645C]",
    accent: "text-[#6B645C]",
    card: "border-[#D9D1C3] bg-white",
    chip: "border border-[#D9D1C3] bg-[#F4EFE6] text-[#1B1916]",
    media: "bg-[#EBE4D7]",
    title: "font-sans",
    heading: "font-sans",
    footer: "border-[#D9D1C3] text-[#6B645C]",
    rule: "border-[#D9D1C3]",
    nav: "text-[#45403A]",
  },
  dark: {
    page: "bg-[#1B1916] text-[#F4EFE6]",
    ink: "text-[#F4EFE6]",
    muted: "text-[#C9C1B4]",
    accent: "text-[#E08A66]",
    card: "border-[#3A3631] bg-[#24211D]",
    chip: "border border-[#3A3631] bg-[#24211D] text-[#F4EFE6]",
    media: "bg-[#24211D]",
    title: "font-display",
    heading: "font-display",
    footer: "border-[#3A3631] text-[#A39B8E]",
    rule: "border-[#3A3631]",
    nav: "text-[#C9C1B4]",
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
  return themeMap[theme ?? ""] ?? "editorial";
}

const roman = ["i.", "ii.", "iii.", "iv.", "v.", "vi.", "vii."];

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
  const name = content.title || "Your name";
  let sectionIndex = 0;
  const nextMark = () => roman[sectionIndex++] ?? `${sectionIndex}.`;

  return (
    <div className={`min-h-full ${palette.page}`}>
      <header className={`border-b ${palette.rule}`}>
        <div className={`mx-auto flex max-w-[1180px] items-center justify-between px-5 ${preview ? "h-14" : "h-[76px] sm:px-12"}`}>
          <span className={`${palette.title} ${preview ? "text-xl" : "text-[26px]"}`}>{name}</span>
          <nav className={`hidden gap-7 text-sm sm:flex ${palette.nav}`} aria-label="Portfolio">
            {enabled.includes("Selected projects") ? <a href="#work">Work</a> : null}
            {enabled.includes("Experience") ? <a href="#experience">Experience</a> : null}
            {enabled.includes("About me") ? <a href="#about">About</a> : null}
            {enabled.includes("Contact") ? <a href="#contact">Contact</a> : null}
          </nav>
        </div>
      </header>

      <div className={`mx-auto max-w-[1180px] px-5 ${preview ? "" : "sm:px-12"}`}>
        <section className={`border-b border-hairline ${preview ? "py-10" : "py-16 sm:py-20"}`} id="about">
          <div className={`flex justify-between gap-4 folio ${palette.muted}`}>
            <span>Portfolio — Selected work</span>
            <span>{content.headline ? "Profile" : ""}</span>
          </div>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="mt-6 h-20 w-20 rounded-full object-cover" />
          ) : null}
          <h1 className={`mt-6 tracking-[-0.03em] ${palette.title} ${preview ? "text-4xl" : "text-5xl sm:text-7xl lg:text-[92px]"} ${palette.ink} leading-[0.92]`}>
            {name}
          </h1>
          <div className={`mt-8 grid gap-8 ${preview ? "" : "lg:grid-cols-[1.1fr_.9fr] lg:gap-16"}`}>
            {content.headline ? <p className={`${resolved === "modern" ? "text-xl" : "font-display text-[28px] italic leading-tight"} ${palette.accent}`}>{content.headline}</p> : <span />}
            {enabled.includes("About me") && content.about ? (
              <p className={`whitespace-pre-line text-base leading-8 ${palette.muted}`}>{content.about}</p>
            ) : null}
          </div>
        </section>

        {enabled.includes("Selected projects") && projects.length > 0 ? (
          <section id="work" className="border-b border-hairline py-14">
            <div className="mb-9 flex items-baseline gap-4">
              <span className={`font-display text-[26px] italic ${palette.accent}`}>{nextMark()}</span>
              <h2 className={`text-4xl leading-none ${palette.heading}`}>Selected projects</h2>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {projects.map((project, index) => {
                const href = safeExternalUrl(project.link || project.project_url);
                const image = publishedImageSrc(project.image_url || project.image_path);
                return (
                  <article key={project.id ?? index}>
                    {image ? (
                      <div className={`relative h-48 overflow-hidden border ${palette.rule} ${palette.media}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image} alt="" className="h-full w-full object-cover" />
                      </div>
                    ) : null}
                    <div className="grid grid-cols-[auto_1fr] gap-4 pt-4">
                      <span className={`font-mono text-[11.5px] ${palette.muted}`}>{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className={`text-[28px] leading-none ${palette.heading}`}>{project.title}</h3>
                        {project.description ? <p className={`mt-2 text-sm leading-6 ${palette.muted}`}>{project.description}</p> : null}
                        {href ? <a href={href} target="_blank" rel="noopener noreferrer" className={`mt-3 inline-block text-sm underline ${palette.ink}`}>View project</a> : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {enabled.includes("Experience") && (content.experiences?.length ?? 0) > 0 ? (
          <section id="experience" className="border-b border-hairline py-14">
            <div className="mb-6 flex items-baseline gap-4">
              <span className={`font-display text-[26px] italic ${palette.accent}`}>{nextMark()}</span>
              <h2 className={`text-4xl leading-none ${palette.heading}`}>Experience</h2>
            </div>
            <div>
              {content.experiences?.map((item, index) => (
                <article key={index} className={`grid gap-4 border-t border-hairline py-6 ${preview ? "" : "md:grid-cols-[180px_1fr_1.2fr] md:gap-8"}`}>
                  <p className={`font-mono text-xs ${palette.muted}`}>{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</p>
                  <div>
                    <h3 className={`text-[28px] leading-none ${palette.heading}`}>{item.role}</h3>
                    <p className={`mt-1.5 text-sm ${palette.muted}`}>{[item.company, item.location].filter(Boolean).join(" · ")}</p>
                  </div>
                  {item.description ? <p className={`whitespace-pre-line text-sm leading-7 ${palette.muted}`}>{item.description}</p> : null}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {enabled.includes("Education") && (content.education?.length ?? 0) > 0 ? (
          <section className="border-b border-hairline py-14">
            <div className="mb-6 flex items-baseline gap-4">
              <span className={`font-display text-[26px] italic ${palette.accent}`}>{nextMark()}</span>
              <h2 className={`text-4xl leading-none ${palette.heading}`}>Education</h2>
            </div>
            <div className="space-y-5">
              {content.education?.map((item, index) => (
                <article key={index}>
                  <h3 className={`text-2xl ${palette.heading}`}>{item.school}</h3>
                  <p className={`mt-1 text-sm ${palette.muted}`}>{[item.degree, item.field].filter(Boolean).join(" · ")}</p>
                  <p className={`mt-1 font-mono text-xs ${palette.muted}`}>{[item.start_date, item.end_date].filter(Boolean).join(" – ")}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {enabled.includes("Skills") && (content.profile?.skills?.length ?? 0) > 0 ? (
          <section className="border-b border-hairline py-14">
            <div className="mb-6 flex items-baseline gap-4">
              <span className={`font-display text-[26px] italic ${palette.accent}`}>{nextMark()}</span>
              <h2 className={`text-4xl leading-none ${palette.heading}`}>Skills</h2>
            </div>
            {resolved === "modern" ? (
              <div className="flex flex-wrap gap-2">
                {content.profile?.skills?.map((skill) => (
                  <span key={skill} className={`rounded-pill px-3 py-1.5 text-sm ${palette.chip}`}>{skill}</span>
                ))}
              </div>
            ) : (
              <p className={`font-display text-[28px] leading-[1.35] sm:text-[36px] ${palette.ink}`}>
                {content.profile?.skills?.map((skill, index) => (
                  <span key={skill}>
                    {index > 0 ? <span className={`px-2 italic ${palette.accent}`}>·</span> : null}
                    {skill}
                  </span>
                ))}
              </p>
            )}
          </section>
        ) : null}

        {enabled.includes("Certifications") && (content.profile?.certifications?.length ?? 0) > 0 ? (
          <section className="border-b border-hairline py-14">
            <div className="mb-4 flex items-baseline gap-4">
              <span className={`font-display text-[26px] italic ${palette.accent}`}>{nextMark()}</span>
              <h2 className={`text-4xl leading-none ${palette.heading}`}>Certifications</h2>
            </div>
            <p className={`text-sm leading-7 ${palette.muted}`}>{content.profile?.certifications?.join(" · ")}</p>
          </section>
        ) : null}

        {enabled.includes("Contact") ? (
          <section id="contact" className="py-14">
            <p className={`folio ${palette.muted}`}>{nextMark()} Contact</p>
            <div className={`mt-4 grid items-end gap-8 ${preview ? "" : "md:grid-cols-[1fr_auto]"}`}>
              <h2 className={`text-4xl leading-none sm:text-6xl ${palette.heading}`}>
                Let’s make
                <em className={`mt-1 block italic ${palette.accent}`}>something useful.</em>
              </h2>
              <div className={`space-y-2 text-sm ${palette.muted}`}>
                {content.profile?.email ? <p className={`font-display text-2xl ${palette.ink} border-b ${palette.rule}`}>{content.profile.email}</p> : null}
                {website ? <a className="block underline" href={website} target="_blank" rel="noopener noreferrer">{content.profile?.website_url}</a> : null}
              </div>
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
