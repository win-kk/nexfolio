"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, FileText, Globe2, Sparkles, BriefcaseBusiness, Code2 } from "lucide-react";

type View = "resume" | "portfolio";

export default function HeroShowcase() {
  const [active, setActive] = useState<View>("portfolio");
  const resumeActive = active === "resume";

  return (
    <div className="relative mx-auto w-full max-w-[590px] pb-10 pt-7 sm:pt-10">
      <div className="absolute -right-1 top-0 z-30 rotate-6 rounded-full border-2 border-[#171717] bg-[#c7b2ef] px-4 py-2.5 text-[10px] font-black shadow-[3px_3px_0_#171717] sm:right-2">TWO SIDES OF YOUR STORY ✳</div>

      <div className="relative mx-auto h-[570px] w-full max-w-[540px] sm:h-[620px]">
        {/* Resume sheet: deliberately shown as a restrained A4 cover, like a book. */}
        <button
          type="button"
          onClick={() => setActive("resume")}
          aria-pressed={resumeActive}
          className={`absolute left-[2%] top-[3%] ${resumeActive ? "z-20" : "z-10"} block h-[490px] w-[72%] origin-bottom-left rounded-[5px] border-2 border-[#171717] bg-[#8cc9f5] p-4 text-left shadow-[8px_8px_0_#171717] transition-all duration-300 sm:h-[535px] sm:p-6 ${resumeActive ? "-translate-x-2 -translate-y-3 -rotate-2 shadow-[12px_12px_0_#171717]" : "rotate-[-7deg]"} hover:-translate-y-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#171717]`}
        >
          <div className="flex h-full flex-col border-2 border-[#171717] bg-[#fffdf8] p-4 sm:p-5">
            <div className="flex items-center justify-between border-b-2 border-[#171717] pb-3">
              <span className="text-[9px] font-black tracking-[.16em]">CURRICULUM VITAE</span>
              <FileText size={17}/>
            </div>
            <div className="mt-8">
              <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[#171717] bg-[#f47bb5] text-xs font-black">AK</div>
              <p className="mt-5 text-[9px] font-black uppercase tracking-[.16em] text-[#756d63]">Software Engineer</p>
              <p className="nx-display mt-2 text-[2rem] leading-[.92] sm:text-[2.65rem]">Alex<br/>Kim.</p>
              <p className="mt-3 max-w-[190px] text-[10px] font-medium leading-4 text-[#625d55]">Building thoughtful digital products through code and creativity.</p>
            </div>
            <div className="mt-8 space-y-4">
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-[.16em]">EXPERIENCE</p><div className="mt-2 h-1.5 w-[92%] rounded-full bg-[#d9d2c7]"/><div className="mt-1.5 h-1.5 w-[72%] rounded-full bg-[#d9d2c7]"/></div>
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-[.16em]">EDUCATION</p><div className="mt-2 h-1.5 w-[84%] rounded-full bg-[#d9d2c7]"/></div>
              <div><p className="border-b border-[#171717] pb-1 text-[8px] font-black tracking-[.16em]">SELECTED SKILLS</p><div className="mt-2 flex flex-wrap gap-1"><span className="rounded-full border border-[#171717] px-2 py-1 text-[8px] font-bold">React</span><span className="rounded-full border border-[#171717] px-2 py-1 text-[8px] font-bold">TypeScript</span><span className="rounded-full border border-[#171717] px-2 py-1 text-[8px] font-bold">Python</span></div></div>
            </div>
            <div className="mt-auto flex items-center justify-between border-t-2 border-[#171717] pt-3 text-[8px] font-black tracking-wider"><span>NEXFOLIO / 01</span><span>2026</span></div>
          </div>
        </button>

        {/* Portfolio sheet: second A4-like page, with a mini website cover. */}
        <button
          type="button"
          onClick={() => setActive("portfolio")}
          aria-pressed={!resumeActive}
          className={`absolute right-[1%] top-[17%] ${resumeActive ? "z-10" : "z-20"} block h-[490px] w-[72%] origin-bottom-right rounded-[5px] border-2 border-[#171717] bg-[#f47bb5] p-3 text-left shadow-[8px_8px_0_#171717] transition-all duration-300 sm:h-[535px] sm:p-4 ${resumeActive ? "rotate-[7deg]" : "translate-x-1 -translate-y-2 rotate-[2deg] shadow-[12px_12px_0_#171717]"} hover:-translate-y-2 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#171717]`}
        >
          <div className="flex h-full flex-col border-2 border-[#171717] bg-[#fffdf8] p-3 sm:p-4">
            <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2.5">
              <span className="nx-display text-[11px] tracking-[-.04em]">ALEX KIM<span className="text-[#e85e9e]">.</span></span>
              <span className="flex items-center gap-1 text-[8px] font-black"><span className="h-1.5 w-1.5 rounded-full bg-[#a9d7a2]"/> AVAILABLE</span>
            </div>
            <div className="mt-5">
              <p className="text-[8px] font-black uppercase tracking-[.17em] text-[#8a5d8f]">PORTFOLIO / 2026</p>
              <p className="nx-display mt-2 text-[2rem] leading-[.92] sm:text-[2.65rem]">I make<br/>ideas <span className="text-[#e85e9e]">work.</span></p>
              <p className="mt-3 max-w-[190px] text-[9px] font-semibold leading-4 text-[#625d55]">Developer turning complex problems into simple digital experiences.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="col-span-2 flex h-[105px] flex-col justify-between rounded-lg border-2 border-[#171717] bg-[#8cc9f5] p-2.5">
                <Code2 size={17}/><span className="text-[9px] font-black">01 / PRODUCT BUILDS</span>
              </div>
              <div className="flex h-[82px] flex-col justify-between rounded-lg border-2 border-[#171717] bg-[#f7d96b] p-2"><BriefcaseBusiness size={15}/><span className="text-[8px] font-black">02 / CASE STUDIES</span></div>
              <div className="flex h-[82px] flex-col justify-between rounded-lg border-2 border-[#171717] bg-[#a9d7a2] p-2"><Sparkles size={15}/><span className="text-[8px] font-black">03 / EXPERIMENTS</span></div>
            </div>
            <div className="mt-auto flex items-center justify-between border-t-2 border-[#171717] pt-2.5 text-[8px] font-black"><span>LET'S BUILD SOMETHING</span><ArrowUpRight size={13}/></div>
          </div>
        </button>
      </div>

      <div className="relative z-30 mx-auto mt-1 flex max-w-[430px] items-center justify-center gap-2">
        <button type="button" onClick={() => setActive("resume")} aria-pressed={resumeActive} className={`inline-flex items-center gap-2 rounded-full border-2 border-[#171717] px-4 py-2.5 text-xs font-black shadow-[3px_3px_0_#171717] transition-all ${resumeActive ? "translate-y-0 bg-[#8cc9f5]" : "bg-[#fffdf8] hover:-translate-y-0.5"}`}><FileText size={14}/> Resume <span className="text-[9px] opacity-60">↗</span></button>
        <button type="button" onClick={() => setActive("portfolio")} aria-pressed={!resumeActive} className={`inline-flex items-center gap-2 rounded-full border-2 border-[#171717] px-4 py-2.5 text-xs font-black shadow-[3px_3px_0_#171717] transition-all ${!resumeActive ? "translate-y-0 bg-[#f47bb5]" : "bg-[#fffdf8] hover:-translate-y-0.5"}`}><Globe2 size={14}/> Portfolio <span className="text-[9px] opacity-60">↗</span></button>
      </div>
      <div className="relative z-30 mt-4 flex justify-center">
        <Link href={resumeActive ? "/dashboard/resumes" : "/dashboard/website"} className="nx-button !px-5 !py-3 text-xs">
          {resumeActive ? "Explore resume builder" : "Explore portfolio builder"} <ArrowRight size={15}/>
        </Link>
      </div>
      <p className="relative z-30 mt-3 text-center text-[10px] font-bold text-[#625d55]">Tap either page to bring it to the front.</p>
    </div>
  );
}
