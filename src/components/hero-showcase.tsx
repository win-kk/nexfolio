"use client";

import Link from "next/link";
import { ArrowUpRight, ArrowRight, FileText, Globe2, Sparkles, Code2, ExternalLink, Menu } from "lucide-react";

export default function HeroShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[620px] px-2 pb-8 pt-8 sm:px-4 sm:pt-10">
      <div className="absolute right-1 top-0 z-30 rotate-6 rounded-full border-2 border-[#171717] bg-[#c7b2ef] px-4 py-2.5 text-[10px] font-black shadow-[3px_3px_0_#171717] sm:right-5">YOUR STORY, TWO WAYS ✳</div>

      <div className="relative mx-auto h-[500px] w-full max-w-[570px] sm:h-[590px]">
        {/* Back layer: a real-looking A4 resume cover, partially tucked behind the website. */}
        <div aria-label="Resume document preview" className="absolute left-[3%] top-[4%] z-10 h-[420px] w-[66%] -rotate-[7deg] rounded-[3px] border-2 border-[#171717] bg-[#8cc9f5] p-3 shadow-[7px_7px_0_#171717] sm:h-[500px] sm:p-4">
          <div className="flex h-full flex-col border border-[#171717] bg-[#fffdf8] p-3 sm:p-5">
            <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
              <span className="text-[8px] font-black tracking-[.18em] sm:text-[10px]">CURRICULUM VITAE</span><FileText size={15}/>
            </div>
            <div className="mt-5 flex items-start justify-between gap-2 sm:mt-8">
              <div><p className="text-[8px] font-bold uppercase tracking-widest text-[#756d63]">Software Engineer</p><p className="nx-display mt-1 text-2xl leading-none sm:text-4xl">Alex Kim.</p><p className="mt-2 max-w-[160px] text-[8px] leading-3 text-[#625d55] sm:text-[10px] sm:leading-4">Building thoughtful digital products through code and creativity.</p></div>
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#171717] bg-[#f47bb5] text-[10px] font-black sm:h-12 sm:w-12 sm:text-xs">AK</div>
            </div>
            <div className="mt-5 space-y-4 sm:mt-7 sm:space-y-5">
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-widest">EXPERIENCE</p><p className="mt-2 text-[8px] font-bold">Frontend Developer</p><div className="mt-1 h-1 w-[92%] rounded-full bg-[#d9d2c7]"/><div className="mt-1 h-1 w-[75%] rounded-full bg-[#d9d2c7]"/></div>
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-widest">EDUCATION</p><p className="mt-2 text-[8px] font-bold">B.Sc. Computer Science</p><div className="mt-1 h-1 w-[80%] rounded-full bg-[#d9d2c7]"/></div>
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-widest">SELECTED PROJECTS</p><p className="mt-2 text-[8px] font-bold">Product dashboard</p><div className="mt-1 h-1 w-[88%] rounded-full bg-[#d9d2c7]"/><p className="mt-2 text-[8px] font-bold">Developer tools</p><div className="mt-1 h-1 w-[68%] rounded-full bg-[#d9d2c7]"/></div>
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-widest">SKILLS</p><div className="mt-2 flex flex-wrap gap-1"><span className="rounded-full border border-[#171717] px-2 py-1 text-[7px] font-bold">React</span><span className="rounded-full border border-[#171717] px-2 py-1 text-[7px] font-bold">TypeScript</span><span className="rounded-full border border-[#171717] px-2 py-1 text-[7px] font-bold">Python</span></div></div>
            </div>
            <div className="mt-auto border-t border-[#171717] pt-2 text-[7px] font-black tracking-widest">ALEX KIM · RESUME 2026</div>
          </div>
        </div>

        {/* Front layer: browser chrome and a miniature, believable personal portfolio website. */}
        <div className="absolute right-[1%] top-[19%] z-20 h-[420px] w-[83%] overflow-hidden rounded-[18px] border-[2.5px] border-[#171717] bg-[#edf2f4] shadow-[8px_8px_0_#171717] transition-transform duration-300 hover:-translate-y-1 sm:h-[500px] sm:rounded-[22px] sm:border-[3px] sm:shadow-[11px_11px_0_#171717]">
          <div className="flex h-10 items-center justify-between border-b-[2.5px] border-[#171717] bg-[#45afe0] px-3 sm:h-12 sm:px-4">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[#171717] bg-[#f47b72]"/><span className="h-2.5 w-2.5 rounded-full border border-[#171717] bg-[#f7d96b]"/><span className="h-2.5 w-2.5 rounded-full border border-[#171717] bg-[#a9d7a2]"/></div>
            <div className="mx-3 flex h-5 min-w-0 flex-1 items-center justify-center rounded-full border border-[#171717]/50 bg-white/75 px-3 text-[7px] font-bold text-[#353535] sm:h-6 sm:text-[9px]">alexkim.dev</div>
            <ExternalLink size={13}/>
          </div>
          <div className="flex h-[calc(100%-40px)] flex-col bg-[#fffdf8] p-3 sm:h-[calc(100%-48px)] sm:p-5">
            <div className="flex items-center justify-between border-b border-[#171717]/25 pb-2.5">
              <span className="nx-display text-[11px] sm:text-sm">ALEX KIM<span className="text-[#e85e9e]">.</span></span>
              <div className="hidden items-center gap-3 text-[8px] font-bold sm:flex"><span>WORK</span><span>ABOUT</span><span>CONTACT</span></div>
              <Menu className="sm:hidden" size={15}/>
            </div>
            <div className="grid flex-1 grid-cols-[1.15fr_.85fr] items-center gap-2 py-4 sm:gap-4 sm:py-5">
              <div className="min-w-0">
                <span className="inline-flex rounded-full border border-[#171717] bg-[#a9d7a2] px-2 py-1 text-[7px] font-black sm:text-[8px]">AVAILABLE FOR OPPORTUNITIES</span>
                <p className="nx-display mt-3 text-[1.65rem] leading-[.9] sm:mt-4 sm:text-[2.7rem]">I make<br/>ideas <span className="text-[#e85e9e]">work.</span></p>
                <p className="mt-2 max-w-[190px] text-[8px] font-medium leading-3 text-[#625d55] sm:mt-3 sm:text-[10px] sm:leading-4">Developer crafting thoughtful digital experiences from bold ideas.</p>
                <span className="mt-3 inline-flex items-center gap-1 rounded-full border-2 border-[#171717] bg-[#f7d96b] px-2.5 py-1.5 text-[7px] font-black sm:mt-4 sm:px-3 sm:text-[8px]">EXPLORE MY WORK <ArrowUpRight size={10}/></span>
              </div>
              <div className="relative flex h-[145px] items-center justify-center sm:h-[205px]">
                <div className="absolute inset-2 rotate-[-8deg] rounded-[45%] border-2 border-[#171717] bg-[#8cc9f5]"/>
                <div className="relative grid h-[112px] w-[88px] place-items-center rounded-[42%] border-2 border-[#171717] bg-[#f47bb5] shadow-[4px_4px_0_#171717] sm:h-[155px] sm:w-[122px]"><span className="nx-display text-3xl sm:text-5xl">AK</span></div>
                <span className="absolute bottom-2 right-0 rotate-6 rounded-lg border-2 border-[#171717] bg-[#f7d96b] px-2 py-1 text-[7px] font-black shadow-[2px_2px_0_#171717] sm:text-[8px]">DESIGN × CODE</span>
              </div>
            </div>
            <div className="border-t-2 border-[#171717] pt-2.5">
              <div className="mb-2 flex items-center justify-between"><span className="nx-display text-[11px] sm:text-sm">Selected work<span className="text-[#e85e9e]">.</span></span><span className="text-[7px] font-bold sm:text-[8px]">VIEW ALL ↗</span></div>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <div className="flex h-[58px] flex-col justify-between rounded-md border-2 border-[#171717] bg-[#8cc9f5] p-1.5 sm:h-[76px] sm:p-2"><Code2 size={13}/><span className="text-[7px] font-black sm:text-[8px]">DEV TOOLS</span></div>
                <div className="flex h-[58px] flex-col justify-between rounded-md border-2 border-[#171717] bg-[#f7d96b] p-1.5 sm:h-[76px] sm:p-2"><Sparkles size={13}/><span className="text-[7px] font-black sm:text-[8px]">PRODUCT UI</span></div>
                <div className="flex h-[58px] flex-col justify-between rounded-md border-2 border-[#171717] bg-[#a9d7a2] p-1.5 sm:h-[76px] sm:p-2"><Globe2 size={13}/><span className="text-[7px] font-black sm:text-[8px]">WEB APPS</span></div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[7px] font-bold text-[#625d55]"><span>BASED IN CHIANG MAI</span><span>© 2026 ALEX KIM</span></div>
          </div>
        </div>
      </div>

      <div className="relative z-30 mx-auto mt-2 flex max-w-[430px] items-center justify-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#8cc9f5] px-4 py-2.5 text-xs font-black shadow-[3px_3px_0_#171717]"><FileText size={14}/> Resume <span className="text-[9px] opacity-60">BACK</span></span>
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#f47bb5] px-4 py-2.5 text-xs font-black shadow-[3px_3px_0_#171717]"><Globe2 size={14}/> Portfolio <span className="text-[9px] opacity-60">FRONT</span></span>
      </div>
      <div className="relative z-30 mt-4 flex justify-center">
        <Link href="/dashboard/website" className="nx-button !px-5 !py-3 text-xs">Explore portfolio builder <ArrowRight size={15}/></Link>
      </div>
      <p className="relative z-30 mt-3 text-center text-[10px] font-bold text-[#625d55]">One career profile. A resume and a portfolio, ready to share.</p>
    </div>
  );
}
