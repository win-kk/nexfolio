import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Check, FileText, FolderKanban, Globe2,
  Layers3, Sparkles, WandSparkles, Target, Star, BriefcaseBusiness,
} from "lucide-react";

const features = [
  { icon: Layers3, number: "01", title: "One profile. Every version.", body: "Keep your experience, education, skills, and projects in one living career profile.", tone: "nx-card-pink" },
  { icon: FileText, number: "02", title: "Resumes with a purpose.", body: "Shape focused versions for internships, roles, and academic applications.", tone: "nx-card-blue" },
  { icon: Globe2, number: "03", title: "A portfolio that moves.", body: "Turn your best work into a personal website you can share anywhere.", tone: "nx-card-yellow" },
];

const resumeRows = [
  { title: "Software Engineer", detail: "Role-ready · 1 page", tag: "01", tone: "bg-[#F47BB5]" },
  { title: "Product Design Intern", detail: "Internship · 1 page", tag: "02", tone: "bg-[#8CC9F5]" },
  { title: "Academic CV", detail: "Research · 2 pages", tag: "03", tone: "bg-[#A9D7A2]" },
];

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#FBF7EE] text-[#171717]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="nx-display text-[1.65rem] tracking-[-.08em]" aria-label="Nexfolio home">NEXFOLIO<span className="text-[#ef6fae]">.</span></Link>
        <div className="nx-pill-nav hidden items-center gap-1 px-2 py-1.5 text-xs font-bold md:flex">
          <a className="rounded-full px-4 py-2 transition hover:bg-[#f4eede]" href="#product">Product</a>
          <a className="rounded-full px-4 py-2 transition hover:bg-[#f4eede]" href="#how-it-works">How it works</a>
          <a className="rounded-full px-4 py-2 transition hover:bg-[#f4eede]" href="#demo">Live demo</a>
        </div>
        <Link href="/dashboard" className="nx-button !px-4 !py-2.5 text-xs">Explore workspace <ArrowUpRight size={15}/></Link>
      </nav>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-12 sm:px-8 lg:pb-28 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[.95fr_1.05fr]">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#f7d96b] px-4 py-2 text-[11px] font-black shadow-[3px_3px_0_#171717]"><Sparkles size={14}/> OPEN DEMO · NO SIGN-IN NEEDED</div>
            <h1 className="nx-display text-[3.5rem] leading-[.98] sm:text-7xl lg:text-[5.6rem]">YOUR CAREER.<br/>YOUR <span className="relative inline-block text-[#e85e9e]">NEXT.<span className="absolute -bottom-1 left-0 h-2 w-full -rotate-2 bg-[#f7d96b] -z-10"/></span></h1>
            <p className="mt-7 max-w-lg text-lg font-medium leading-8 text-[#625d55] sm:text-xl">One career profile. Tailored resumes. A portfolio that grows with you.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/dashboard" className="nx-button">Build your next <ArrowRight size={17}/></Link>
              <a href="#product" className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-black underline decoration-2 underline-offset-4 transition hover:bg-white">See how it works <ArrowUpRight size={15}/></a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-[#625d55]"><span className="flex items-center gap-1.5"><Check size={14}/> Free interactive demo</span><span className="flex items-center gap-1.5"><Check size={14}/> No account required</span></div>
            <div className="absolute -bottom-20 -left-2 hidden rotate-[-8deg] rounded-xl border-2 border-[#171717] bg-[#a9d7a2] px-4 py-2 text-xs font-black shadow-[3px_3px_0_#171717] xl:block">MAKE YOUR NEXT MOVE ↗</div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px]">
            <div className="absolute -right-5 -top-8 z-20 hidden rotate-12 rounded-full border-2 border-[#171717] bg-[#c7b2ef] px-4 py-3 text-xs font-black shadow-[3px_3px_0_#171717] sm:block">YOUR STORY, CONNECTED ✳</div>
            <div className="nx-card relative rotate-[1deg] p-3 sm:p-5">
              <div className="flex items-center justify-between border-b-2 border-[#171717] pb-3"><span className="nx-display text-sm">NEXFOLIO / CAREER KIT</span><span className="nx-chip !bg-[#a9d7a2]">LIVE PREVIEW <span className="ml-1.5 h-2 w-2 rounded-full bg-[#171717]"/></span></div>
              <div className="grid gap-3 pt-4 sm:grid-cols-[.82fr_1.18fr]">
                <div className="nx-card nx-card-pink flex min-h-[205px] flex-col justify-between p-4">
                  <div className="flex items-start justify-between"><span className="text-[10px] font-black uppercase tracking-wider">Your profile</span><div className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#171717] bg-[#fffdf8] text-sm font-black">AK</div></div>
                  <div><p className="nx-display text-3xl leading-none">Alex<br/>Kim.</p><p className="mt-2 text-[11px] font-bold">Product-minded developer</p><div className="mt-4 flex flex-wrap gap-1.5"><span className="nx-chip !bg-white">React</span><span className="nx-chip !bg-white">Design</span><span className="nx-chip !bg-white">Build</span></div></div>
                </div>
                <div className="nx-card nx-card-blue p-4">
                  <div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-wider">Your career assets</span><Layers3 size={17}/></div>
                  <div className="mt-4 space-y-2">
                    {resumeRows.map((row)=><div key={row.title} className="flex items-center gap-3 rounded-xl border-2 border-[#171717] bg-[#fffdf8] p-2.5 shadow-[2px_2px_0_#171717]"><span className={`grid h-8 w-8 place-items-center rounded-lg border-2 border-[#171717] text-[10px] font-black ${row.tone}`}>{row.tag}</span><span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-black">{row.title}</span><span className="block text-[9px] font-semibold text-[#625d55]">{row.detail}</span></span><ArrowUpRight size={14}/></div>)}
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-xl border-2 border-[#171717] bg-[#f7d96b] px-3 py-2"><span className="text-[10px] font-black">PORTFOLIO WEBSITE</span><Globe2 size={16}/></div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="nx-card nx-card-yellow p-3"><FileText size={18}/><p className="mt-3 text-[10px] font-black">Tailored CVs</p></div>
                <div className="nx-card nx-card-green p-3"><FolderKanban size={18}/><p className="mt-3 text-[10px] font-black">Project stories</p></div>
                <div className="nx-card nx-card-purple p-3"><WandSparkles size={18}/><p className="mt-3 text-[10px] font-black">Career insights</p></div>
              </div>
            </div>
            <div className="nx-float absolute -bottom-8 -left-5 hidden rounded-xl border-2 border-[#171717] bg-[#fffdf8] px-4 py-3 shadow-[4px_4px_0_#171717] sm:block"><div className="flex items-center gap-2"><Star size={15} fill="#f7d96b"/><span className="text-xs font-black">One source of truth.</span></div></div>
          </div>
        </div>
      </section>

      <section id="product" className="border-y-2 border-[#171717] bg-[#fffdf8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-black uppercase tracking-[.2em] text-[#8a5d8f]">THE CONNECTED CAREER WORKSPACE</p><h2 className="nx-display mt-3 max-w-2xl text-4xl leading-[1.02] sm:text-5xl">Everything starts<br/>with <span className="text-[#e85e9e]">your profile.</span></h2></div><p className="max-w-sm text-sm font-medium leading-6 text-[#625d55]">One home for the details behind your career. Reuse them wherever your next opportunity takes you.</p></div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map(({icon:Icon,number,title,body,tone})=><article key={title} className={`nx-card nx-hover ${tone} flex min-h-[250px] flex-col p-6 sm:p-7`}><div className="flex items-center justify-between"><span className="nx-chip">{number} / 03</span><Icon size={25}/></div><div className="mt-auto pt-10"><h3 className="nx-display text-2xl leading-tight">{title}</h3><p className="mt-3 max-w-xs text-sm font-medium leading-6 text-[#3f3b36]">{body}</p></div></article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
        <div><p className="text-xs font-black uppercase tracking-[.2em] text-[#8a5d8f]">HOW NEXFOLIO WORKS</p><h2 className="nx-display mt-4 text-4xl leading-[1.02] sm:text-5xl">Write your story<br/>once. <span className="text-[#e85e9e]">Take it anywhere.</span></h2><p className="mt-5 max-w-lg text-base font-medium leading-7 text-[#625d55]">Keep your career details in one place. Choose what each resume highlights. Show your best work in a portfolio that feels like you.</p><div className="mt-8 space-y-4">{["Build your career profile","Create resumes for different goals","Publish your work when you’re ready"].map((item,i)=><div key={item} className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#171717] bg-[#f7d96b] text-xs font-black shadow-[2px_2px_0_#171717]">{i+1}</span><span className="text-sm font-black">{item}</span></div>)}</div></div>
        <div className="nx-card bg-[#171717] p-5 text-white sm:p-7">
          <div className="flex items-center justify-between"><span className="text-sm font-black">YOUR MASTER PROFILE</span><span className="nx-chip !bg-[#a9d7a2]">SOURCE OF TRUTH</span></div>
          <div className="mt-5 rounded-2xl border-2 border-white/30 bg-white/10 p-5"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[#171717] bg-[#f47bb5] text-sm font-black text-[#171717]">AK</div><div><p className="font-black">Alex Kim</p><p className="mt-0.5 text-xs text-white/65">Product-minded software engineer</p></div></div><div className="mt-5 flex flex-wrap gap-2">{["Experience","Education","Skills","Projects","Achievements"].map(x=><span key={x} className="rounded-full border border-white/30 px-3 py-1.5 text-[10px] font-bold">{x}</span>)}</div></div>
          <div className="my-4 flex justify-center"><ArrowRight className="rotate-90 text-[#f7d96b]" size={22}/></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border-2 border-[#171717] bg-[#8cc9f5] p-4 text-[#171717]"><FileText size={20}/><p className="mt-3 text-sm font-black">Tailored resumes</p><p className="mt-1 text-[10px] font-semibold">Different goals, one profile</p></div><div className="rounded-xl border-2 border-[#171717] bg-[#a9d7a2] p-4 text-[#171717]"><Globe2 size={20}/><p className="mt-3 text-sm font-black">Portfolio website</p><p className="mt-1 text-[10px] font-semibold">Showcase your best work</p></div></div>
        </div>
      </section>

      <section id="demo" className="border-y-2 border-[#171717] bg-[#f7d96b] py-16">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-[#171717] bg-[#fffdf8] shadow-[3px_3px_0_#171717]"><BriefcaseBusiness size={21}/></div><p className="mt-5 text-xs font-black uppercase tracking-[.2em]">YOUR NEXT CHAPTER STARTS HERE</p><h2 className="nx-display mt-3 text-4xl leading-none sm:text-6xl">Make your next move.</h2><p className="mx-auto mt-4 max-w-lg text-sm font-semibold leading-6 text-[#514a3b]">Try the Nexfolio workspace. Explore the tools with sample data, no account or payment required.</p><Link href="/dashboard" className="nx-button mt-7 !bg-[#f47bb5]">Explore the free demo <ArrowRight size={16}/></Link></div>
      </section>
      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs font-semibold text-[#625d55] sm:flex-row sm:items-center sm:justify-between sm:px-8"><Link href="/" className="nx-display text-xl text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></Link><span>Your Career. Your Next.</span><span>© 2026 Nexfolio. All rights reserved.</span></footer>
    </main>
  );
}
