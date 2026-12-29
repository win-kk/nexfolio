/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import PrintButton from "@/components/print-button";
import { ResumeDocument } from "@/components/resume-document";

export const metadata: Metadata = {
  title: "Print resume",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ id: string }> };

export default async function PrivateResumePrintPage({ params }: PageProps) {
  const { id } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) notFound();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: resume, error } = await supabase
    .from("resumes")
    .select("name,target_role,template,content")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !resume) notFound();
  const content: Record<string, any> = resume.content ?? {};

  return (
    <main id="main" className="min-h-screen bg-canvas px-4 py-8 print:bg-white print:px-0 print:py-0">
      <div className="mx-auto max-w-[850px] print:hidden"><PrintButton /></div>
      <div className="mx-auto max-w-[850px] overflow-hidden rounded-[8px] border border-hairline bg-white print:max-w-none print:rounded-none print:border-0">
        <ResumeDocument
          document={content}
          template={resume.template || "Professional"}
          fallbackName={resume.name}
          fallbackRole={resume.target_role}
          showContact
        />
      </div>
    </main>
  );
}
