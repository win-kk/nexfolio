import { cookies } from "next/headers";
import { DEMO_COOKIE, isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { normalizeProfile } from "@/lib/ai/profile";
import type { CareerProfile } from "@/lib/ai/types";

export async function getAiSession() {
  if (!isSupabaseConfigured()) {
    return { mode: "demo" as const, userId: null, supabase: null };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const cookieStore = await cookies();
    const demo = cookieStore.get(DEMO_COOKIE)?.value === "1";
    return { mode: demo ? "demo" as const : "signed_out" as const, userId: null, supabase };
  }

  return { mode: "live" as const, userId: user.id, supabase };
}

export async function loadAccountProfile(userId: string, supabase: NonNullable<Awaited<ReturnType<typeof getAiSession>>["supabase"]>): Promise<CareerProfile> {
  const [{ data: profile }, { data: experiences }, { data: education }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("first_name,last_name,headline,summary,skills,certifications,languages").eq("id", userId).maybeSingle(),
    supabase.from("experiences").select("role,job_title,company,company_name,location,start_date,end_date,description").eq("user_id", userId).order("sort_order"),
    supabase.from("educations").select("school,institution,degree,field,field_of_study,start_date,end_date").eq("user_id", userId).order("sort_order"),
    supabase.from("projects").select("title,description").eq("user_id", userId).order("sort_order"),
  ]);

  return normalizeProfile({
    ...profile,
    experiences: experiences ?? [],
    education: education ?? [],
    projects: projects ?? [],
  });
}
