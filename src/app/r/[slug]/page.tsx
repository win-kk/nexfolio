/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PrintButton from "@/components/print-button";
import { ResumeDocument } from "@/components/resume-document";
import { demoResumeDocument } from "@/lib/demo-content";
import { getPublicResume, resumeDisplayName, resumeHeadline } from "@/lib/public-publications";
import { resumeIncludesContact } from "@/lib/resume-snapshot";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const resume = await getPublicResume(slug);
  if (!resume) {
    return { title: "Resume not found", robots: { index: false, follow: false } };
  }

  const name = resumeDisplayName(resume);
  const headline = resumeHeadline(resume);
  const title = headline ? `${name} — ${headline}` : name;
  const description = headline || `${name} resume on ${SITE_NAME}`;
  const url = absoluteUrl(`/r/${resume.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "profile" },
    twitter: { card: "summary_large_image", title, description },
  };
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

  const resume = await getPublicResume(slug);
  if (!resume) notFound();
  if (resume.slug !== slug) redirect(`/r/${resume.slug}`);

  try {
    const content: Record<string, any> = resume.public_content ?? {};

    return (
      <PublicResumeChrome showFooter={content.showFooter !== false}>
        <ResumeDocument
          document={content}
          template={resume.template || "Professional"}
          fallbackName={resume.name}
          fallbackRole={resume.target_role ?? undefined}
          showContact={resumeIncludesContact(content)}
        />
      </PublicResumeChrome>
    );
  } catch {
    notFound();
  }
}
