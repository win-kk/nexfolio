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
  theme: "plum",
  visibility: "public",
  slug: "demo",
  updated_at: "2026-12-21T00:00:00.000Z",
  published_snapshot: {
    title: "Alex Morgan",
    headline: "Software Engineering Student & Full-stack Developer",
    about:
      "I build accessible product interfaces and career tools. This demo portfolio shows how a published Nexfolio site reads for visitors.",
    theme: "plum",
    enabled: ["About me", "Selected projects", "Experience", "Education", "Skills"],
    projects: [
      {
        id: "demo-project",
        title: "Campus course planner",
        description: "A weekly planner that helps students balance labs, studios, and project work.",
        link: "https://example.com",
      },
    ],
    experiences: [
      {
        id: "demo-exp",
        role: "Frontend Developer",
        company: "Studio North",
        start_date: "2025-06",
        end_date: "Present",
        description: "Shipped responsive product UI and partnered with design on accessible flows.",
      },
    ],
    education: [
      {
        id: "demo-edu",
        school: "State University",
        degree: "B.Sc.",
        field: "Computer Science",
        start_date: "2022",
        end_date: "2026",
      },
    ],
    profile: {
      skills: ["React", "TypeScript", "Next.js", "SQL"],
    },
  },
};

const DEMO_RESUME: PublicResumeRecord = {
  name: "Alex Morgan",
  target_role: "Software engineering intern",
  template: "Professional",
  slug: "demo",
  updated_at: "2026-12-21T00:00:00.000Z",
  public_content: {
    profile: {
      first_name: "Alex",
      last_name: "Morgan",
      headline: "Software Engineering Student | Full-stack Developer",
      summary: "Student engineer focused on accessible interfaces, typed APIs, and clear product writing.",
      skills: ["React", "TypeScript", "Next.js", "SQL"],
    },
    sections: ["Professional summary", "Experience", "Education", "Skills", "Projects"],
    experiences: [
      {
        id: "demo-exp",
        role: "Frontend Developer",
        company: "Studio North",
        start_date: "Jun 2025",
        end_date: "Present",
        description: "Shipped responsive product UI and partnered with design on accessible flows.",
      },
    ],
    education: [
      {
        id: "demo-edu",
        school: "State University",
        degree: "B.Sc.",
        field: "Computer Science",
        start_date: "2022",
        end_date: "2026",
      },
    ],
    projects: [
      {
        id: "demo-project",
        title: "Campus course planner",
        description: "Helped students balance labs, studios, and project work in one weekly view.",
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
