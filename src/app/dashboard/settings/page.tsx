import AccountSettings from "@/components/account-settings";
import DemoSettings from "@/components/demo-settings";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  if (!isSupabaseConfigured()) return <DemoSettings />;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <DemoSettings />;

  const [{ data: profile }, { data: projects }, { data: website }, { data: resumes }, { data: views }] = await Promise.all([
    supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle(),
    supabase.from("projects").select("id,title,image_path").eq("user_id", user.id).order("sort_order"),
    supabase.from("website_publications").select("id,slug,visibility").eq("user_id", user.id).maybeSingle(),
    supabase.from("resumes").select("id,name,slug,is_public").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("portfolio_view_counts").select("view_count").eq("user_id", user.id).maybeSingle(),
  ]);

  return (
    <AccountSettings
      email={user.email ?? null}
      avatarPath={profile?.avatar_path ?? null}
      projects={(projects ?? []).map((project) => ({
        id: project.id,
        title: project.title,
        image_path: project.image_path ?? null,
      }))}
      website={website ? { id: website.id, slug: website.slug, visibility: website.visibility } : null}
      resumes={(resumes ?? []).map((resume) => ({
        id: resume.id,
        name: resume.name,
        slug: resume.slug,
        is_public: Boolean(resume.is_public),
      }))}
      viewCount={Number(views?.view_count ?? 0)}
    />
  );
}
