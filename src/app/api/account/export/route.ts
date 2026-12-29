import { NextResponse } from "next/server";
import { buildAccountExport } from "@/lib/account-export";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.json({ error: "Account export needs a configured Supabase project." }, { status: 503 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to export your account." }, { status: 401 });

  const [
    profile,
    experiences,
    educations,
    projects,
    skills,
    resumes,
    website,
    mediaAssets,
    views,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("skills").select("*").eq("user_id", user.id).order("sort_order"),
    supabase.from("resumes").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("website_publications").select("*").eq("user_id", user.id).maybeSingle(),
    supabase.from("media_assets").select("*").eq("user_id", user.id).order("created_at"),
    supabase.from("portfolio_view_counts").select("view_count").eq("user_id", user.id).maybeSingle(),
  ]);

  const firstError = [profile, experiences, educations, projects, skills, resumes, website, mediaAssets, views]
    .map((result) => result.error)
    .find(Boolean);
  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500 });
  }

  const payload = buildAccountExport({
    account: { id: user.id, email: user.email ?? null },
    profile: (profile.data as Record<string, unknown> | null) ?? null,
    experiences: (experiences.data ?? []) as Record<string, unknown>[],
    educations: (educations.data ?? []) as Record<string, unknown>[],
    projects: (projects.data ?? []) as Record<string, unknown>[],
    skills: (skills.data ?? []) as Record<string, unknown>[],
    resumes: (resumes.data ?? []) as Record<string, unknown>[],
    website: (website.data as Record<string, unknown> | null) ?? null,
    mediaAssets: (mediaAssets.data ?? []) as Record<string, unknown>[],
    portfolioViews: views.data ? { view_count: Number(views.data.view_count) } : { view_count: 0 },
  });

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="nexfolio-account-export.json"',
      "Cache-Control": "no-store",
    },
  });
}
