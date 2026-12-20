import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, FileText, Globe2, Plus, Sparkles,
  UserRound, WandSparkles, Layers3, Target,
} from "lucide-react";

const shortcuts = [
  { title: "Career profile", description: "Your experience, skills and education.", href: "/dashboard/profile", icon: UserRound, tone: "nx-card-pink", number: "01" },
  { title: "Resume builder", description: "Create a version for your next role.", href: "/dashboard/resumes", icon: FileText, tone: "nx-card-blue", number: "02" },
  { title: "Portfolio website", description: "Show projects and work samples.", href: "/dashboard/website", icon: Globe2, tone: "nx-card-yellow", number: "03" },
];
const resumes = [
  { title: "Software Engineer", detail: "General application", initials: "SE", tone: "bg-[#F47BB5]" },
  { title: "Internship Resume", detail: "Student opportunities", initials: "IN", tone: "bg-[#8CC9F5]" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-7 sm:space-y-9">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-black tracking-[.18em] text-[#8a5d8f]">YOUR CAREER, IN ONE PLACE</p><h1 className="nx-display mt-2 text-4xl leading-none sm:text-5xl">Your workspace<span className="text-[#e85e9e]">.</span></h1><p className="mt-3 text-sm font-medium text-slate-500">Pick up where you left off.</p></div>
        <Link href="/dashboard/resumes" className="nx-button w-fit !bg-[#f47bb5]"><Plus size={15}/>New resume</Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="nx-card nx-card-pink p-5"><div className="flex items-center justify-between"><span className="text-xs font-black">PROFILE</span><UserRound size={19}/></div><p className="nx-display mt-5 text-4xl">85%</p><div className="mt-3 h-2 overflow-hidden rounded-full border border-[#171717] bg-white/70"><div className="h-full w-[85%] bg-[#171717]"/></div><Link href="/dashboard/profile" className="mt-4 inline-flex items-center text-xs font-black">Finish profile <ArrowRight size={13} className="ml-1"/></Link></div>
        <div className="nx-card nx-card-blue p-5"><div className="flex items-center justify-between"><span className="text-xs font-black">RESUMES</span><FileText size={19}/></div><p className="nx-display mt-5 text-4xl">02 <span className="text-sm">SAVED</span></p><Link href="/dashboard/resumes" className="mt-4 inline-flex items-center text-xs font-black">Manage resumes <ArrowRight size={13} className="ml-1"/></Link></div>
        <div className="nx-card nx-card-green p-5"><div className="flex items-center justify-between"><span className="text-xs font-black">PORTFOLIO</span><Globe2 size={19}/></div><p className="nx-display mt-5 text-4xl">DRAFT</p><Link href="/dashboard/website" className="mt-4 inline-flex items-center text-xs font-black">Edit website <ArrowRight size={13} className="ml-1"/></Link></div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <div className="nx-card bg-[#171717] p-6 text-white sm:p-8">
          <div className="flex items-center gap-2 text-xs font-black text-[#f7d96b]"><Sparkles size={16}/> SUGGESTED NEXT STEP</div>
          <h2 className="nx-display mt-5 max-w-md text-3xl leading-tight sm:text-4xl">Make your profile work harder.</h2>
          <p className="mt-3 max-w-md text-sm font-medium leading-6 text-white/70">Add your experience and projects. Reuse them in every resume.</p>
          <Link href="/dashboard/profile" className="mt-6 inline-flex items-center rounded-full border-2 border-[#171717] bg-[#f7d96b] px-4 py-2.5 text-xs font-black text-[#171717] shadow-[3px_3px_0_#f47bb5] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none">Complete your profile <ArrowRight size={14} className="ml-2"/></Link>
        </div>
        <div className="nx-card p-5 sm:p-6">
          <div className="flex items-center justify-between"><h2 className="nx-display text-xl">Your resumes</h2><Link href="/dashboard/resumes" className="text-[11px] font-black underline underline-offset-4">See all <ArrowUpRight size={13} className="ml-1 inline"/></Link></div>
          <div className="mt-5 space-y-3">{resumes.map(resume=><Link href="/dashboard/resumes" key={resume.title} className="flex items-center gap-3 rounded-xl border-2 border-[#171717] bg-[#fbf7ee] p-3 shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#171717]"><span className={`grid h-10 w-10 place-items-center rounded-lg border-2 border-[#171717] text-[10px] font-black ${resume.tone}`}>{resume.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-black">{resume.title}</span><span className="mt-0.5 block text-[10px] font-medium text-slate-500">{resume.detail}</span></span><ArrowUpRight size={15}/></Link>)}</div>
          <Link href="/dashboard/resumes" className="mt-4 flex items-center justify-center gap-2 rounded-full border-2 border-dashed border-[#171717] py-2.5 text-xs font-black transition hover:bg-[#f7d96b]"><Plus size={14}/> Create another resume</Link>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between"><div><p className="text-[10px] font-black tracking-[.18em] text-[#8a5d8f]">YOUR TOOLS</p><h2 className="nx-display mt-1 text-2xl">Go to a workspace</h2><p className="mt-1 text-xs font-medium text-slate-500">Everything you need, without the clutter.</p></div><Layers3 size={22}/></div>
        <div className="grid gap-4 md:grid-cols-3">{shortcuts.map(({title,description,href,icon:Icon,tone,number})=><Link href={href} key={title} className={`nx-card nx-hover ${tone} group flex min-h-[155px] items-start gap-4 p-5`}><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#171717] bg-white/60"><Icon size={20}/></span><span className="min-w-0 flex-1"><span className="block text-[10px] font-black">{number} / TOOL</span><span className="mt-2 block text-lg font-black leading-tight">{title}</span><span className="mt-1.5 block text-xs font-semibold leading-5 text-[#514a3b]">{description}</span></span><ArrowUpRight size={16} className="shrink-0 transition group-hover:translate-x-1 group-hover:-translate-y-1"/></Link>)}</div>
      </section>
      <div className="flex items-center justify-between border-t-2 border-[#171717] pt-4 text-[10px] font-semibold text-slate-500"><span>PUBLIC DEMO · SAMPLE DATA ONLY</span><span className="flex items-center gap-1"><Target size={12}/> Your Career. Your Next.</span></div>
    </div>
  );
}
