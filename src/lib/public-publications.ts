import "server-only";
import { resolvePublicSlug } from "@/lib/public-slug";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public-server";

export type PublicPortfolioRecord = {
  title: string | null;
  theme: string | null;
  published_snapshot: Record<string, unknown> | null;
  visibility: string;
  slug: string;
  updated_at: string | null;
};

export type PublicResumeRecord = {
  name: string;
  target_role: string | null;
  template: string | null;
  public_content: Record<string, unknown> | null;
  updated_at: string | null;
  slug: string;
};

const DEMO_PORTFOLIO: PublicPortfolioRecord = {
  title: "Alex Morgan",
  theme: "editorial",
  visibility: "public",
  slug: "demo",
  updated_at: "2026-12-21T00:00:00.000Z",
  published_snapshot: {
    title: "Alex Morgan",
    headline: "Software Engineering Student & Full-stack Developer",
    about:
      "I build useful web products for students and small teams. My work sits across frontend and backend: typed React interfaces, SQL-backed APIs, and pages that stay readable on a phone.",
    theme: "editorial",
    enabled: ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"],
    showFooter: true,
    projects: [
      {
        id: "demo-project-campus",
        title: "Campus Connect",
        description: "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
        link: "https://github.com/alexmorgan/campus-connect",
      },
      {
        id: "demo-project-planner",
        title: "Study Planner",
        description: "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
        link: "https://github.com/alexmorgan/study-planner",
      },
      {
        id: "demo-project-lab",
        title: "Lab Queue",
        description: "A Next.js booking board that lets students reserve lab benches and see remaining slots without emailing a coordinator.",
        link: "https://github.com/alexmorgan/lab-queue",
      },
    ],
    experiences: [
      {
        id: "demo-exp-intern",
        role: "Web Development Intern",
        company: "Northstar Digital",
        location: "Remote",
        start_date: "06/2025",
        end_date: "08/2025",
        description: "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages.",
      },
      {
        id: "demo-exp-ta",
        role: "Undergraduate Teaching Assistant",
        company: "Chiang Mai University",
        location: "Chiang Mai, Thailand",
        start_date: "01/2026",
        end_date: "Present",
        description: "Led weekly lab sessions for an introductory web course and reviewed student projects for Git hygiene and readable UI.",
      },
    ],
    education: [
      {
        id: "demo-edu",
        school: "Chiang Mai University",
        degree: "Bachelor of Software Engineering",
        field: "Software Engineering",
        start_date: "2025",
        end_date: "2029",
      },
    ],
    profile: {
      skills: ["TypeScript", "React", "Next.js", "Node.js", "SQL", "PostgreSQL", "Git", "REST APIs"],
      certifications: ["freeCodeCamp Responsive Web Design"],
      email: "alex.morgan@example.com",
      website_url: "https://alexmorgan.dev",
    },
  },
};

const DEMO_RESUME: PublicResumeRecord = {
  name: "Alex Morgan",
  target_role: "Junior Software Engineer",
  template: "Professional",
  slug: "demo",
  updated_at: "2026-12-21T00:00:00.000Z",
  public_content: {
    includeContact: false,
    profile: {
      first_name: "Alex",
      last_name: "Morgan",
      headline: "Software Engineering Student | Full-stack Developer",
      summary: "Software engineering student who ships practical web products with TypeScript, React, Next.js, and SQL.",
      skills: ["TypeScript", "JavaScript", "React", "Next.js", "Node.js", "SQL", "PostgreSQL", "Git", "REST APIs"],
    },
    sections: ["Professional summary", "Experience", "Education", "Skills", "Projects"],
    experiences: [
      {
        id: "demo-exp-intern",
        role: "Web Development Intern",
        company: "Northstar Digital",
        location: "Remote",
        start_date: "06/2025",
        end_date: "08/2025",
        description: "Built reusable React components for a client dashboard, added TypeScript types to form flows, and paired with design to tighten keyboard navigation on checkout pages.",
      },
      {
        id: "demo-exp-ta",
        role: "Undergraduate Teaching Assistant",
        company: "Chiang Mai University",
        location: "Chiang Mai, Thailand",
        start_date: "01/2026",
        end_date: "Present",
        description: "Led weekly lab sessions for an introductory web course and reviewed student projects for Git hygiene and readable UI.",
      },
    ],
    education: [
      {
        id: "demo-edu",
        school: "Chiang Mai University",
        degree: "Bachelor of Software Engineering",
        field: "Software Engineering",
        start_date: "2025",
        end_date: "2029",
      },
    ],
    projects: [
      {
        id: "demo-project-campus",
        title: "Campus Connect",
        description: "A student community platform that lists campus events, club pages, and study spaces in one searchable feed.",
        project_url: "https://github.com/alexmorgan/campus-connect",
      },
      {
        id: "demo-project-planner",
        title: "Study Planner",
        description: "A responsive planner for weekly coursework, with task grouping, due-date reminders, and a compact progress dashboard.",
        project_url: "https://github.com/alexmorgan/study-planner",
      },
    ],
  },
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function portfolioDisplayName(record: PublicPortfolioRecord) {
  const snapshot = asRecord(record.published_snapshot);
  const title = typeof snapshot.title === "string" && snapshot.title.trim() ? snapshot.title.trim() : record.title;
  return title?.trim() || "Portfolio";
}

export function portfolioHeadline(record: PublicPortfolioRecord) {
  const snapshot = asRecord(record.published_snapshot);
  return typeof snapshot.headline === "string" ? snapshot.headline.trim() : "";
}

export function resumeDisplayName(record: PublicResumeRecord) {
  const content = asRecord(record.public_content);
  const profile = asRecord(content.profile);
  const snapshot = asRecord(content.profileSnapshot);
  const fullName = [profile.first_name, profile.last_name].filter((part) => typeof part === "string" && part.trim()).join(" ");
  if (fullName) return fullName;
  if (typeof snapshot.name === "string" && snapshot.name.trim()) return snapshot.name.trim();
  return record.name;
}

export function resumeHeadline(record: PublicResumeRecord) {
  const content = asRecord(record.public_content);
  const profile = asRecord(content.profile);
  const snapshot = asRecord(content.profileSnapshot);
  if (typeof profile.headline === "string" && profile.headline.trim()) return profile.headline.trim();
  if (typeof snapshot.headline === "string" && snapshot.headline.trim()) return snapshot.headline.trim();
  return record.target_role?.trim() || "";
}

export async function getPublicPortfolio(slug: string): Promise<PublicPortfolioRecord | null> {
  if (!isSupabaseConfigured()) return slug === "demo" ? DEMO_PORTFOLIO : null;

  try {
    const resolved = await resolvePublicSlug("portfolio", slug);
    if (!resolved) return null;
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("website_publications")
      .select("title,theme,published_snapshot,visibility,slug,updated_at")
      .eq("slug", resolved)
      .eq("visibility", "public")
      .maybeSingle();

    if (!data) return null;
    return {
      title: data.title,
      theme: data.theme,
      published_snapshot: asRecord(data.published_snapshot),
      visibility: data.visibility,
      slug: data.slug,
      updated_at: data.updated_at,
    };
  } catch {
    return null;
  }
}

export async function getPublicResume(slug: string): Promise<PublicResumeRecord | null> {
  if (!isSupabaseConfigured()) return slug === "demo" ? DEMO_RESUME : null;

  try {
    const resolved = await resolvePublicSlug("resume", slug);
    if (!resolved) return null;
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("resumes")
      .select("name,target_role,template,public_content,updated_at,slug")
      .eq("slug", resolved)
      .eq("is_public", true)
      .maybeSingle();

    if (!data || !data.slug) return null;
    return {
      name: data.name,
      target_role: data.target_role,
      template: data.template,
      public_content: asRecord(data.public_content),
      updated_at: data.updated_at,
      slug: data.slug,
    };
  } catch {
    return null;
  }
}

export async function listPublicSitemapEntries() {
  if (!isSupabaseConfigured()) {
    return {
      portfolios: [{ slug: "demo", updated_at: DEMO_PORTFOLIO.updated_at }],
      resumes: [{ slug: "demo", updated_at: DEMO_RESUME.updated_at }],
    };
  }

  try {
    const supabase = createPublicClient();
    const [{ data: portfolios }, { data: resumes }] = await Promise.all([
      supabase.from("website_publications").select("slug,updated_at,published_snapshot").eq("visibility", "public").not("published_snapshot", "is", null),
      supabase.from("resumes").select("slug,updated_at,public_content").eq("is_public", true).not("public_content", "is", null),
    ]);

    return {
      portfolios: (portfolios ?? []).filter((row) => row.slug).map((row) => ({ slug: row.slug, updated_at: row.updated_at })),
      resumes: (resumes ?? [])
        .filter((row) => Boolean(row.slug))
        .map((row) => ({ slug: row.slug as string, updated_at: row.updated_at })),
    };
  } catch {
    return { portfolios: [], resumes: [] };
  }
}
