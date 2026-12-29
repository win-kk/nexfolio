"use server";

import { revalidatePath } from "next/cache";
import { makePublicResumeDocument, type ResumeDocument } from "@/lib/resume-snapshot";
import { createClient } from "@/lib/supabase/server";

export type ResumePublicationResult = {
  error?: string;
  slug?: string;
  isPublic?: boolean;
};

export async function setResumePublication(resumeId: string, publish: boolean): Promise<ResumePublicationResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired. Sign in again." };

  const { data: resume, error: loadError } = await supabase
    .from("resumes")
    .select("id,name,slug,content")
    .eq("id", resumeId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (loadError) return { error: loadError.message };
  if (!resume) return { error: "This resume could not be found." };

  const document = (resume.content ?? {}) as ResumeDocument;
  const slug = resume.slug || `${(resume.name || "resume").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "resume"}-${crypto.randomUUID().slice(0, 8)}`;
  const { error } = await supabase.from("resumes").update({
    slug,
    is_public: publish,
    public_content: publish ? makePublicResumeDocument({ ...document, includeContact: document.includeContact === true }) : null,
  }).eq("id", resume.id).eq("user_id", user.id);
  if (error) return { error: error.message };

  revalidatePath(`/r/${slug}`);
  return { slug, isPublic: publish };
}
