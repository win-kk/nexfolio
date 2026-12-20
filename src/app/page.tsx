import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, FileText, FolderKanban,
  Globe2, Layers3, Menu, Sparkles, WandSparkles, ShieldCheck, Zap,
} from "lucide-react";

const features = [
  { icon: Layers3, title: "One profile. Every version.", body: "Keep your experience, education, skills, and projects in one living career profile. Reuse the details wherever you need them." },
  { icon: FileText, title: "Resumes for every opportunity.", body: "Create focused versions for internships, roles, and academic applications without starting from scratch." },
  { icon: Globe2, title: "A portfolio that moves with you.", body: "Turn your work into a polished online presence with project pages, galleries, and a link you can share anywhere." },
];

const resumeRows = [
  { title: "Software Engineer", meta: "Updated today · 1 page", tag: "Job application", tone: "blue" },
  { title: "Product Design Intern", meta: "Updated 2 days ago · 1 page", tag: "Internship", tone: "purple" },
  { title: "Academic CV", meta: "Updated last week · 2 pages", tag: "Academic", tone: "green" },
];

export default function Home() {
  return (
    <main className="overflow-hidden">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <a href="#" className="flex items-center gap-2.5" aria-label="Nexfolio home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#142D52] text-white"><span className="text-lg font-bold">n.</span></span>
          <span className="text-xl font-bold tracking-tight text-[#142D52]">nexfolio</span>
        </a>
        <div className="hidden items-center gap-9 text-sm font-medium text-slate-600 md:flex">
          <a className="transition hover:text-blue-700" href="#product">Product</a>
          <a className="transition hover:text-blue-700" href="#how-it-works">How it works</a>
          <a className="transition hover:text-blue-700" href="#demo">Live demo</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="hidden text-sm font-semibold text-slate-700 hover:text-blue-700 sm:inline">Workspace preview</Link>
          <Link href="/dashboard" className="rounded-full bg-[#142D52] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">Explore workspace <ArrowUpRight className="ml-1 inline h-4 w-4" /></Link>
          <button aria-label="Open menu" className="rounded-lg p-2 text-slate-600 md:hidden"><Menu size={21} /></button>
        </div>
      </nav>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-14 lg:px-10 lg:pb-28 lg:pt-20">
        <div className="pointer-events-none absolute -right-48 -top-24 h-[520px] w-[520px] rounded-full bg-blue-50 blur-3xl" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[1.02fr_.98fr]">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3.5 py-1.5 text-xs font-semibold text-blue-800"><Sparkles size={14} /> Open interactive demo · No sign-in required</div>
            <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.055em] text-[#142D52] sm:text-6xl lg:text-[68px]">Your career,<br /> beautifully <span className="text-[#4778E8]">connected.</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">Build your career profile once. Create tailored resumes, showcase your work, and bring every opportunity into focus.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link id="get-started" href="/dashboard" className="group rounded-full bg-[#356AE6] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700">Explore the workspace <ArrowRight className="ml-2 inline h-4 w-4 transition group-hover:translate-x-1" /></Link>
              <a href="#product" className="rounded-full px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Explore Nexfolio <ArrowUpRight className="ml-1 inline h-4 w-4" /></a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600" /> Free to get started</span>
              <span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600" /> No credit card required</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[570px]">
            <div className="absolute -left-7 top-14 h-28 w-28 rounded-full bg-blue-100/70 blur-2xl" />
            <div className="relative rounded-[28px] border border-slate-200/80 bg-white p-3 shadow-[0_28px_90px_rgba(31,56,100,0.15)] sm:p-4">
              <div className="flex items-center justify-between border-b border-slate-100 px-3 pb-4 pt-2">
                <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[#142D52] text-xs font-bold text-white">n.</span><span className="text-sm font-bold text-slate-800">My workspace</span></div>
                <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /><span className="text-[11px] font-medium text-slate-500">All changes saved</span></div>
              </div>
              <div className="p-3 sm:p-4">
                <div className="flex items-start justify-between gap-4">
                  <div><p className="text-xs font-medium text-slate-500">MONDAY, DECEMBER 20</p><h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#142D52]">Good morning, Alex <span>✦</span></h2><p className="mt-1 text-xs text-slate-500">Your career story is coming together.</p></div>
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-200 text-sm font-bold text-blue-900">A</div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2.5">
                  {[["Profile","85%"],["Resumes","3"],["Portfolio","Live"]].map(([label,value]) => <div key={label} className="rounded-xl bg-[#F5F7FB] p-3"><p className="text-[10px] font-medium text-slate-500">{label}</p><p className="mt-1 text-xl font-semibold text-[#142D52]">{value}</p></div>)}
                </div>
                <div className="mt-6 flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Your resumes</h3><span className="text-xs font-semibold text-blue-700">View all <ArrowRight className="ml-1 inline h-3 w-3" /></span></div>
                <div className="mt-3 space-y-2.5">
                  {resumeRows.map((resume) => <div key={resume.title} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><FileText size={17} /></div>
                    <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{resume.title}</p><p className="mt-0.5 text-[10px] text-slate-500">{resume.meta}</p></div>
                    <span className="hidden rounded-full bg-slate-50 px-2 py-1 text-[9px] font-medium text-slate-500 sm:inline">{resume.tag}</span>
                    <ArrowUpRight size={15} className="text-slate-400" />
                  </div>)}
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-blue-700 shadow-sm"><WandSparkles size={17} /></div>
                  <div className="flex-1"><p className="text-xs font-semibold text-[#142D52]">Make your experience stand out</p><p className="mt-0.5 text-[10px] text-slate-500">AI suggestions are ready for your profile.</p></div>
                  <ArrowRight size={15} className="text-blue-700" />
                </div>
              </div>
            </div>
            <div className="absolute -right-4 -top-5 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-soft sm:flex"><span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><ShieldCheck size={16} /></span><span className="text-xs font-semibold text-slate-700">Your data, in your control</span></div>
            <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-soft sm:flex"><span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Zap size={16} /></span><span className="text-xs font-semibold text-slate-700">Built for what’s next</span></div>
          </div>
        </div>
      </section>

      <section id="product" className="border-y border-slate-100 bg-[#F8FAFD] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Everything works together</p><h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-[#142D52] sm:text-4xl">Your career toolkit, in one place.</h2><p className="mt-4 leading-7 text-slate-600">Stop rebuilding your story for every application. Keep your career information connected and make it work harder for you.</p></div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {features.map(({icon: Icon,title,body},index) => <article key={title} className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-soft"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={21} /></div><p className="mt-7 text-xs font-semibold text-blue-700">0{index+1}</p><h3 className="mt-2 text-xl font-semibold tracking-tight text-[#142D52]">{title}</h3><p className="mt-3 text-sm leading-6 text-slate-600">{body}</p></article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-24">
        <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">A simpler way forward</p><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#142D52] sm:text-4xl">One source of truth.<br />More ways to move forward.</h2><p className="mt-5 leading-7 text-slate-600">Your master profile keeps the details. Your resumes choose what to highlight. Your portfolio brings your best work to life. Update once, then shape your story for what comes next.</p><div className="mt-8 space-y-4">{["Build your career profile","Create resumes for different goals","Publish your work when you’re ready"].map((item,i)=><div key={item} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{i+1}</span><span className="text-sm font-semibold text-slate-700">{item}</span></div>)}</div></div>
        <div className="rounded-[26px] bg-[#142D52] p-7 text-white shadow-[0_25px_70px_rgba(20,45,82,0.18)] sm:p-10">
          <div className="flex items-center justify-between"><span className="text-sm font-semibold text-blue-100">Your career profile</span><span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold text-blue-100">SOURCE OF TRUTH</span></div>
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-5"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-full bg-blue-300/20 text-sm font-bold text-blue-100">AK</div><div><p className="font-semibold">Alex Kim</p><p className="mt-0.5 text-xs text-blue-200/70">Product-minded software engineer</p></div></div><div className="mt-5 flex flex-wrap gap-2">{["Experience","Education","Skills","Projects","Achievements"].map(x=><span key={x} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-blue-100">{x}</span>)}</div></div>
          <div className="my-4 flex justify-center"><ChevronDown className="text-blue-300" size={20} /></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-white p-4 text-[#142D52]"><FileText className="text-blue-700" size={19}/><p className="mt-3 text-sm font-semibold">Tailored resumes</p><p className="mt-1 text-[10px] text-slate-500">Different goals, one profile</p></div><div className="rounded-xl bg-blue-500 p-4 text-white"><FolderKanban size={19}/><p className="mt-3 text-sm font-semibold">Portfolio website</p><p className="mt-1 text-[10px] text-blue-100">Showcase your best work</p></div></div>
        </div>
      </section>

      <section id="demo" className="border-t border-slate-100 bg-[#F8FAFD] py-16">
        <div className="mx-auto max-w-3xl px-6 text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">Built to explore</p><h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#142D52]">Try the Nexfolio workspace.</h2><p className="mt-4 leading-7 text-slate-600">Nexfolio is an open portfolio project. Explore the interactive workspace, edit sample content, compare resume layouts, and try the job-description analyzer — no account, payment, or sign-up required.</p><Link href="/dashboard" className="mt-7 inline-flex items-center rounded-full bg-[#142D52] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800">Try the live demo <ArrowRight className="ml-2 h-4 w-4" /></Link></div>
      </section>
      <footer className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-10"><a href="#" className="text-base font-bold tracking-tight text-[#142D52]">nexfolio<span className="text-blue-600">.</span></a><span>Your Career. Your Next.</span><span>© 2026 Nexfolio. All rights reserved.</span></footer>
    </main>
  );
}
