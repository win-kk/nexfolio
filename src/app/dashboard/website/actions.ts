"use server";

import { revalidatePath } from "next/cache";
import { buildPublishedPortfolioSnapshot } from "@/lib/website-snapshot";
import { createClient } from "@/lib/supabase/server";

export type WebsitePublicationResult = {
  error?: string;
  slug?: string;
  isPublic?: boolean;
};

function slugFor(title: string, existing: string | null) {
  if (existing) return existing;
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "portfolio";
  return `${base}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function setWebsitePublication(publish: boolean): Promise<WebsitePublicationResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired. Sign in again." };

  const [{ data: publication, error: publicationError }, { data: profile, error: profileError }, { data: experiences, error: workError }, { data: education, error: studyError }, { data: projects, error: projectsError }] = await Promise.all([
    supabase.from("website_publications").select("slug,draft_content,title").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
  ]);
  if (publicationError) return { error: publicationError.message };
  if (profileError) return { error: profileError.message };
  if (workError) return { error: workError.message };
  if (studyError) return { error: studyError.message };
  if (projectsError) return { error: projectsError.message };
  if (!publication?.draft_content) return { error: "Save your portfolio before changing its publishing settings." };

  const draft = publication.draft_content as { title?: unknown; projects?: unknown };
  const draftProjects = Array.isArray(draft.projects) ? draft.projects : [];
  const draftTitles = draftProjects.map((item) => item && typeof item === "object" && "title" in item ? String((item as { title?: unknown }).title ?? "") : "");
  const profileName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
  if (publish && draft.title === "Alex Morgan" && profileName !== "Alex Morgan" && draftTitles.includes("Campus Connect") && draftTitles.includes("Study Planner") && draftTitles.includes("Lab Queue")) {
    return { error: "This portfolio still has demo content. Save your own details before publishing." };
  }

  const snapshot = publish
    ? buildPublishedPortfolioSnapshot({
        draft: publication.draft_content,
        profile: profile ?? null,
        experiences: experiences ?? [],
        education: education ?? [],
        profileProjects: projects ?? [],
      })
    : null;
  const slug = slugFor(snapshot?.title || publication.title || "portfolio", publication.slug);
  const { error } = await supabase.from("website_publications").update({
    slug,
    visibility: publish ? "public" : "private",
    published_snapshot: snapshot,
    published_at: publish ? new Date().toISOString() : null,
  }).eq("user_id", user.id);
  if (error) return { error: error.message };

  revalidatePath(`/p/${slug}`);
  return { slug, isPublic: publish };
}
