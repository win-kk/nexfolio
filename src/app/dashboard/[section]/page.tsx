import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";

const sections: Record<string, { title: string; eyebrow: string; description: string; features: string[] }> = {
  profile: {
    title: "Your career profile",
    eyebrow: "The source of truth",
    description: "Build one complete career profile with your experience, education, skills, projects, and achievements. Reuse it across every resume and your public website.",
    features: ["Personal details and professional headline", "Work experience and education", "Skills, projects, and certifications", "Achievements, languages, and links"],
  },
  resumes: {
    title: "Your resumes",
    eyebrow: "Resume builder",
    description: "Create focused resume versions for different opportunities. Each resume will select and arrange information from your master career profile.",
    features: ["Create, duplicate, and organize resume versions", "Choose sections and tailor descriptions", "Browse platform-provided templates", "Preview and export polished PDFs"],
  },
  templates: {
    title: "Find your layout",
    eyebrow: "Template gallery",
    description: "Choose a professional starting point for your next resume. Your content stays separate from the design, so changing templates never means starting over.",
    features: ["Professional, modern, academic, and technical styles", "Preview templates before applying them", "Customize supported colors and typography", "Premium layouts for more design control"],
  },
  website: {
    title: "Your career website",
    eyebrow: "Publishing studio",
    description: "Bring your profile and selected work together in a shareable website. Keep it private while you build, then publish when you are ready.",
    features: ["A free one-page digital resume", "Premium multi-page portfolio websites", "Project galleries and detailed project pages", "Privacy controls and a platform-hosted link"],
  },
  assistant: {
    title: "Your AI career assistant",
    eyebrow: "Thoughtful help, grounded in your profile",
    description: "Improve the way you present your real experience. AI suggestions will be based on information you provide and will never invent qualifications or achievements.",
    features: ["Improve summaries and experience descriptions", "Tailor resume language to a job description", "Review clarity, grammar, and completeness", "Suggest skills and improvements for your approval"],
  },
  settings: {
    title: "Workspace settings",
    eyebrow: "Your account and preferences",
    description: "Manage your account, privacy, subscription, and the information you keep in Nexfolio.",
    features: ["Account details and sign-in methods", "Profile and publication privacy", "Subscription and storage management", "Export or delete your account data"],
  },
  help: {
    title: "How can we help?",
    eyebrow: "Nexfolio help center",
    description: "Find guidance for building your career profile, creating resumes, and publishing your website.",
    features: ["Getting started with your career profile", "Building and tailoring resumes", "Managing website visibility", "Understanding Free and Premium plans"],
  },
};

export default async function WorkspaceSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const content = sections[section];
  if (!content) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/dashboard" className="inline-flex items-center text-xs font-semibold text-slate-500 transition hover:text-blue-700"><ArrowLeft size={14} className="mr-2" /> Back to overview</Link>
      <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-blue-700"><Sparkles size={13} /> {content.eyebrow}</span>
        <h1 className="mt-5 text-3xl font-semibold tracking-[-0.045em] text-[#142D52] sm:text-4xl">{content.title}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">{content.description}</p>
        <div className="mt-9 grid gap-3 sm:grid-cols-2">
          {content.features.map((feature, index) => <div key={feature} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white text-[10px] font-bold text-blue-700 shadow-sm">{index + 1}</span><span className="text-xs font-semibold leading-5 text-slate-700">{feature}</span></div>)}
        </div>
        <div className="mt-9 flex flex-col justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:flex-row sm:items-center">
          <div><p className="text-sm font-bold text-[#142D52]">This section is in development</p><p className="mt-1 text-xs leading-5 text-slate-600">The workspace structure is ready. The full editor and connected features will be implemented in upcoming development stages.</p></div>
          <span className="inline-flex shrink-0 items-center rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-blue-700">Coming in development <ArrowUpRight size={12} className="ml-1" /></span>
        </div>
      </div>
    </div>
  );
}
