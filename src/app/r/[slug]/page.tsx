/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound, redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public-server";
import PrintButton from "@/components/print-button";
import { ResumeDocument } from "@/components/resume-document";
import { demoResumeDocument } from "@/lib/demo-content";
import { resolvePublicSlug } from "@/lib/public-slug";
import { resumeIncludesContact } from "@/lib/resume-snapshot";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type PageProps = { params: Promise<{ slug: string }> };

function PublicResumeChrome({
  children,
  showFooter = true,
}: {
  children: React.ReactNode;
  showFooter?: boolean;
}) {
  return (
    <main id="main" className="min-h-screen bg-[#f4f2ee] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[850px]"><PrintButton /></div>
      <div className="mx-auto max-w-[850px] overflow-hidden rounded-[8px] border border-[#e6e2d8] bg-white print:max-w-none print:rounded-none print:border-0">
        {children}
      </div>
      {showFooter ? (
        <p className="mx-auto mt-6 max-w-[850px] text-center text-[0.75rem] text-[#8a847a] print:hidden">Made with Nexfolio</p>
      ) : null}
    </main>
  );
}

export default async function PublicResumePage({ params }: PageProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    if (slug !== "demo") notFound();
    return (
      <PublicResumeChrome>
        <ResumeDocument document={demoResumeDocument} template="Professional" showContact={false} />
      </PublicResumeChrome>
    );
  }

  const resolved = await resolvePublicSlug("resume", slug);
  if (!resolved) notFound();
  if (resolved !== slug) redirect(`/r/${resolved}`);

  try {
    const supabase = createPublicClient();
    const { data: resume } = await supabase
      .from("resumes")
      .select("name,target_role,template,public_content,updated_at")
      .eq("slug", resolved)
      .eq("is_public", true)
      .maybeSingle();

    if (!resume) notFound();
    const content: Record<string, any> = resume.public_content ?? {};

    return (
      <PublicResumeChrome showFooter={content.showFooter !== false}>
        <ResumeDocument
          document={content}
          template={resume.template || "Professional"}
          fallbackName={resume.name}
          fallbackRole={resume.target_role}
          showContact={resumeIncludesContact(content)}
        />
      </PublicResumeChrome>
    );
  } catch {
    notFound();
  }
}
