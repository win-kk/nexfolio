import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight,
  CirclePlus, FileText, FolderKanban, Globe2, MoreHorizontal,
  Sparkles, Target, UserRound, WandSparkles,
} from "lucide-react";

const resumes = [
  { title: "Software Engineer", subtitle: "General application · Updated recently", status: "Draft", tone: "blue", initials: "SE" },
  { title: "Internship Resume", subtitle: "Student opportunities · Updated 2 days ago", status: "Draft", tone: "violet", initials: "IN" },
  { title: "Academic CV", subtitle: "Education & research · Updated last week", status: "Private", tone: "emerald", initials: "AC" },
];

const tasks = [
  { title: "Add your work experience", detail: "Help recruiters understand what you have done.", href: "/dashboard/profile", icon: BriefcaseBusiness },
  { title: "Create your first tailored resume", detail: "Choose the experience that matters for a role.", href: "/dashboard/resumes", icon: FileText },
  { title: "Showcase a project", detail: "Give your work a home on your portfolio.", href: "/dashboard/website", icon: FolderKanban },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Monday, December 21, 2026</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52] sm:text-[34px]">Welcome to your workspace<span className="text-blue-600">.</span></h1>
          <p className="mt-2 text-sm text-slate-500">A clearer view of your career, and what to do next.</p>
        </div>
        <Link href="/dashboard/resumes" className="inline-flex w-fit items-center justify-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700"> <CirclePlus size={15} className="mr-2" /> Create a resume</Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Profile completeness</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-700"><UserRound size={16} /></span></div>
          <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-semibold tracking-tight text-[#142D52]">35%</span><span className="text-[10px] font-semibold text-blue-700">Getting started</span></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[35%] rounded-full bg-blue-600" /></div>
          <Link href="/dashboard/profile" className="mt-3 inline-flex items-center text-[11px] font-bold text-blue-700">Complete profile <ArrowRight size={12} className="ml-1" /></Link>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Resumes created</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-700"><FileText size={16} /></span></div>
          <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-semibold tracking-tight text-[#142D52]">3 <span className="text-base font-medium text-slate-400">/ 3</span></span><span className="text-[10px] font-semibold text-slate-500">Free plan limit</span></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-full rounded-full bg-indigo-500" /></div>
          <Link href="/dashboard/resumes" className="mt-3 inline-flex items-center text-[11px] font-bold text-blue-700">Manage resumes <ArrowRight size={12} className="ml-1" /></Link>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">Portfolio website</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Globe2 size={16} /></span></div>
          <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-semibold tracking-tight text-[#142D52]">Not live</span><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-500">Private</span></div>
          <p className="mt-3 text-[11px] text-slate-500">Your website is private until you publish it.</p>
          <Link href="/dashboard/website" className="mt-3 inline-flex items-center text-[11px] font-bold text-blue-700">Set up website <ArrowRight size={12} className="ml-1" /></Link>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">AI writing credits</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-50 text-amber-700"><Sparkles size={16} /></span></div>
          <div className="mt-4 flex items-end justify-between"><span className="text-3xl font-semibold tracking-tight text-[#142D52]">—</span><span className="text-[10px] font-semibold text-slate-500">Not connected</span></div>
          <p className="mt-3 text-[11px] text-slate-500">AI tools will appear here when enabled.</p>
          <Link href="/dashboard/assistant" className="mt-3 inline-flex items-center text-[11px] font-bold text-blue-700">Explore AI assistant <ArrowRight size={12} className="ml-1" /></Link>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <div className="rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div><h2 className="text-sm font-bold text-[#142D52]">Your resumes</h2><p className="mt-1 text-[11px] text-slate-500">Different versions, one career profile.</p></div>
            <Link href="/dashboard/resumes" className="text-[11px] font-bold text-blue-700 hover:text-blue-900">View all <ArrowUpRight size={12} className="ml-1 inline" /></Link>
          </div>
          <div className="divide-y divide-slate-100">
            {resumes.map((resume) => <div key={resume.title} className="flex items-center gap-3 px-5 py-4 sm:px-6">
              <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[10px] font-bold ${resume.tone === "blue" ? "bg-blue-50 text-blue-700" : resume.tone === "violet" ? "bg-violet-50 text-violet-700" : "bg-emerald-50 text-emerald-700"}`}>{resume.initials}</div>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">{resume.title}</p><p className="mt-1 truncate text-[10px] text-slate-500">{resume.subtitle}</p></div>
              <span className="hidden rounded-full bg-slate-50 px-2.5 py-1 text-[9px] font-semibold text-slate-500 sm:inline-flex">{resume.status}</span>
              <button aria-label={`More options for ${resume.title}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-50"><MoreHorizontal size={17} /></button>
            </div>)}
          </div>
          <div className="border-t border-slate-100 px-5 py-3 sm:px-6"><Link href="/dashboard/resumes" className="inline-flex items-center text-[11px] font-bold text-slate-600 hover:text-blue-700">Open resume builder <ChevronRight size={13} className="ml-1" /></Link></div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-[#142D52] to-[#234C83] p-5 text-white sm:p-6">
          <div className="flex items-center justify-between"><span className="rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-blue-100">Your next step</span><Target size={18} className="text-blue-200" /></div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight">Build a profile that opens doors.</h2>
          <p className="mt-2 text-xs leading-5 text-blue-100/80">Start with the information that makes your career yours. You can reuse it across every resume and your website.</p>
          <Link href="/dashboard/profile" className="mt-5 inline-flex items-center rounded-lg bg-white px-3.5 py-2.5 text-[11px] font-bold text-[#142D52] transition hover:bg-blue-50">Go to career profile <ArrowRight size={13} className="ml-2" /></Link>
          <div className="mt-6 border-t border-white/15 pt-4"><p className="text-[10px] font-semibold text-blue-100">A good place to begin</p><div className="mt-3 flex items-center gap-2 text-[11px] text-white/90"><Check size={13} className="text-emerald-300" /> Add a professional headline</div><div className="mt-2 flex items-center gap-2 text-[11px] text-white/90"><Check size={13} className="text-emerald-300" /> Add your education and skills</div></div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h2 className="text-sm font-bold text-[#142D52]">Recommended next steps</h2><p className="mt-1 text-[11px] text-slate-500">A few small actions can make your profile more useful.</p></div><span className="hidden rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-700 sm:inline-flex">Getting started</span></div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {tasks.map(({title,detail,href,icon:Icon},i)=><Link href={href} key={title} className="group rounded-xl border border-slate-100 p-4 transition hover:border-blue-200 hover:bg-blue-50/40"><div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-50 text-slate-600 group-hover:bg-white group-hover:text-blue-700"><Icon size={17}/></span><ArrowUpRight size={15} className="text-slate-300 transition group-hover:text-blue-700"/></div><p className="mt-4 text-xs font-bold text-slate-800">{i+1}. {title}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{detail}</p></Link>)}
        </div>
      </section>

      <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-[10px] text-slate-400 sm:flex-row"><span>Nexfolio workspace · Preview data only</span><span>Built around one source of truth for your career.</span></div>
    </div>
  );
}
