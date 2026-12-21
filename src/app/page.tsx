import Link from "next/link";
import HeroShowcase from "@/components/hero-showcase";
import {
  ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, Globe2, Layers3,
} from "lucide-react";

const features = [
  { icon: Layers3, number: "01", title: "One profile. Every version.", body: "Keep your experience, education, skills, and projects in one living career profile.", tone: "nx-card-pink" },
  { icon: FileText, number: "02", title: "Resumes with a purpose.", body: "Shape focused versions for internships, roles, and academic applications.", tone: "nx-card-blue" },
  { icon: Globe2, number: "03", title: "A portfolio that moves.", body: "Turn your best work into a personal website you can share anywhere.", tone: "nx-card-yellow" },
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

      <section className="mx-auto max-w-7xl px-5 pb-14 pt-8 sm:px-8 lg:pb-20 lg:pt-12">
        <div className="grid items-center gap-8 xl:gap-12 lg:grid-cols-2">
          <div className="relative z-10 max-w-2xl">
            
            <h1 className="nx-display text-[clamp(2rem,7vw,4.65rem)] leading-[1.02]"> <span className="block whitespace-nowrap">YOUR CAREER.</span><span className="block whitespace-nowrap">YOUR <span className="relative inline-block text-[#e85e9e]">NEXT.<span className="absolute -bottom-1 left-0 h-2 w-full -rotate-2 bg-[#f7d96b] -z-10"/></span></span></h1>
            <p className="mt-7 max-w-lg text-lg font-medium leading-8 text-[#625d55] sm:text-xl">One career profile. Tailored resumes. A portfolio that grows with you.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/dashboard" className="nx-button">Build your next <ArrowRight size={17}/></Link>
              <a href="#product" className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-black underline decoration-2 underline-offset-4 transition hover:bg-white">See how it works <ArrowUpRight size={15}/></a>
            </div>
            
            </div>

          <HeroShowcase/>
        </div>
      </section>

      <section id="product" className="border-y-2 border-[#171717] bg-[#fffdf8] py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8"><div className="min-w-0"><p className="text-xs font-black uppercase tracking-[.2em] text-[#8a5d8f]">THE CONNECTED CAREER WORKSPACE</p><h2 className="nx-display mt-1 whitespace-nowrap text-[clamp(1.05rem,3.5vw,2.8rem)] leading-tight">Everything starts with <span className="text-[#e85e9e]">your profile.</span></h2></div><p className="max-w-md text-sm font-medium leading-6 text-[#625d55] lg:shrink-0">One home for the details behind your career. Reuse them wherever your next opportunity takes you.</p></div>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {features.map(({icon:Icon,number,title,body,tone})=><article key={title} className={`nx-card nx-hover ${tone} flex min-h-[220px] flex-col p-6 sm:p-7`}><div className="flex items-center justify-between"><span className="nx-chip">{number} / 03</span><Icon size={25}/></div><div className="mt-auto pt-10"><h3 className="nx-display text-2xl leading-tight">{title}</h3><p className="mt-3 max-w-xs text-sm font-medium leading-6 text-[#3f3b36]">{body}</p></div></article>)}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-2 lg:py-16">
        <div><p className="text-xs font-black uppercase tracking-[.2em] text-[#8a5d8f]">HOW NEXFOLIO WORKS</p><h2 className="nx-display mt-4 text-[clamp(1.5rem,4.5vw,2.65rem)] leading-[1.05]"><span className="block whitespace-nowrap">Write your story once.</span><span className="block whitespace-nowrap text-[#e85e9e]">Take it anywhere.</span></h2><p className="mt-5 max-w-lg text-base font-medium leading-7 text-[#625d55]">Keep your career details in one place. Choose what each resume highlights. Show your best work in a portfolio that feels like you.</p><div className="mt-8 space-y-4">{["Build your career profile","Create resumes for different goals","Publish your work when you’re ready"].map((item,i)=><div key={item} className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#171717] bg-[#f7d96b] text-xs font-black shadow-[2px_2px_0_#171717]">{i+1}</span><span className="text-sm font-black">{item}</span></div>)}</div></div>
        <div className="nx-card bg-[#e9e2f4] p-5 text-[#171717] sm:p-7">
          <div className="flex items-center justify-between"><span className="text-sm font-black">YOUR MASTER PROFILE</span><span className="nx-chip !bg-[#a9d7a2]">SOURCE OF TRUTH</span></div>
          <div className="mt-5 rounded-2xl border-2 border-[#171717] bg-[#fffdf8] p-5"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[#171717] bg-[#f47bb5] text-sm font-black text-[#171717]">AK</div><div><p className="font-black">Alex Kim</p><p className="mt-0.5 text-xs text-[#625d55]">Product-minded software engineer</p></div></div><div className="mt-5 flex flex-wrap gap-2">{["Experience","Education","Skills","Projects","Achievements"].map(x=><span key={x} className="rounded-full border border-[#171717]/30 bg-[#f2ecdf] px-3 py-1.5 text-[10px] font-bold">{x}</span>)}</div></div>
          <div className="my-4 flex justify-center"><ArrowRight className="rotate-90 text-[#f7d96b]" size={22}/></div>
          <div className="grid grid-cols-2 gap-3"><div className="rounded-xl border-2 border-[#171717] bg-[#8cc9f5] p-4 text-[#171717]"><FileText size={20}/><p className="mt-3 text-sm font-black">Tailored resumes</p><p className="mt-1 text-[10px] font-semibold">Different goals, one profile</p></div><div className="rounded-xl border-2 border-[#171717] bg-[#a9d7a2] p-4 text-[#171717]"><Globe2 size={20}/><p className="mt-3 text-sm font-black">Portfolio website</p><p className="mt-1 text-[10px] font-semibold">Showcase your best work</p></div></div>
        </div>
      </section>

      <section id="demo" className="border-y-2 border-[#171717] bg-[#f7d96b] py-12">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8"><div className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-[#171717] bg-[#fffdf8] shadow-[3px_3px_0_#171717]"><BriefcaseBusiness size={21}/></div><p className="mt-5 text-xs font-black uppercase tracking-[.2em]">YOUR NEXT CHAPTER STARTS HERE</p><h2 className="nx-display mt-3 text-4xl leading-none sm:text-6xl">Make your next move.</h2><p className="mx-auto mt-4 max-w-lg text-sm font-semibold leading-6 text-[#514a3b]">Your next chapter starts with one profile.</p><Link href="/dashboard" className="nx-button mt-7 !bg-[#f47bb5]">Open your workspace <ArrowRight size={16}/></Link></div>
      </section>
      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs font-semibold text-[#625d55] sm:flex-row sm:items-center sm:justify-between sm:px-8"><Link href="/" className="nx-display text-xl text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></Link><span>Your Career. Your Next.</span><span>© 2026 Nexfolio. All rights reserved.</span></footer>
    </main>
  );
}
