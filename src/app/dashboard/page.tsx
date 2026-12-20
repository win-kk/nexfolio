import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, Globe2,
  Plus, Sparkles, UserRound,
} from "lucide-react";

const shortcuts = [
  { title: "Career profile", description: "Your experience, skills and education.", href: "/dashboard/profile", icon: UserRound },
  { title: "Resume builder", description: "Create a version for your next role.", href: "/dashboard/resumes", icon: FileText },
  { title: "Portfolio website", description: "Show projects and work samples.", href: "/dashboard/website", icon: Globe2 },
];

const resumes = [
  { title: "Software Engineer", detail: "General application", initials: "SE", color: "bg-blue-50 text-blue-700" },
  { title: "Internship Resume", detail: "Student opportunities", initials: "IN", color: "bg-violet-50 text-violet-700" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-semibold text-blue-700">YOUR CAREER, IN ONE PLACE</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52] sm:text-4xl">Your workspace</h1><p className="mt-2 text-sm text-slate-500">Pick up where you left off.</p></div>
        <Link href="/dashboard/resumes" className="inline-flex w-fit items-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"><Plus size={15} className="mr-2"/>New resume</Link>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5"><div className="flex items-center gap-2 text-xs font-medium text-slate-500"><UserRound size={15}/>Profile</div><p className="mt-3 text-2xl font-semibold text-[#142D52]">85%</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[85%] rounded-full bg-blue-600"/></div><Link href="/dashboard/profile" className="mt-3 inline-flex text-[11px] font-bold text-blue-700">Finish profile <ArrowRight size={12} className="ml-1"/></Link></div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5"><div className="flex items-center gap-2 text-xs font-medium text-slate-500"><FileText size={15}/>Resumes</div><p className="mt-3 text-2xl font-semibold text-[#142D52]">2 <span className="text-sm font-medium text-slate-400">saved</span></p><Link href="/dashboard/resumes" className="mt-3 inline-flex text-[11px] font-bold text-blue-700">Manage resumes <ArrowRight size={12} className="ml-1"/></Link></div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5"><div className="flex items-center gap-2 text-xs font-medium text-slate-500"><Globe2 size={15}/>Portfolio</div><p className="mt-3 text-2xl font-semibold text-[#142D52]">Draft</p><Link href="/dashboard/website" className="mt-3 inline-flex text-[11px] font-bold text-blue-700">Edit website <ArrowRight size={12} className="ml-1"/></Link></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl bg-[#142D52] p-5 text-white sm:p-7">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-200"><Sparkles size={15}/> SUGGESTED NEXT STEP</div>
          <h2 className="mt-4 max-w-md text-2xl font-semibold tracking-tight sm:text-3xl">Make your profile work harder.</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-blue-100/80">Add your experience and projects. Reuse them in every resume.</p>
          <Link href="/dashboard/profile" className="mt-5 inline-flex items-center rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#142D52] transition hover:bg-blue-50">Complete your profile <ArrowRight size={14} className="ml-2"/></Link>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold text-[#142D52]">Your resumes</h2><Link href="/dashboard/resumes" className="text-[11px] font-bold text-blue-700">See all <ArrowUpRight size={13} className="ml-1 inline"/></Link></div>
          <div className="mt-4 space-y-2.5">{resumes.map(resume=><Link href="/dashboard/resumes" key={resume.title} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/30"><span className={`grid h-9 w-9 place-items-center rounded-lg text-[10px] font-bold ${resume.color}`}>{resume.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-slate-800">{resume.title}</span><span className="mt-0.5 block text-[10px] text-slate-500">{resume.detail}</span></span><ArrowUpRight size={14} className="text-slate-400"/></Link>)}</div>
        </div>
      </section>

      <section>
        <div className="mb-3"><h2 className="text-sm font-bold text-[#142D52]">Go to a workspace</h2><p className="mt-1 text-xs text-slate-500">Everything you need, without the clutter.</p></div>
        <div className="grid gap-3 md:grid-cols-3">{shortcuts.map(({title,description,href,icon:Icon})=><Link href={href} key={title} className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-sm sm:p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={19}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-[#142D52]">{title}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span></span><ArrowUpRight size={16} className="shrink-0 text-slate-300 transition group-hover:text-blue-700"/></Link>)}</div>
      </section>
      <p className="border-t border-slate-200 pt-4 text-[10px] text-slate-400">Public demo · Sample data only</p>
    </div>
  );
}
