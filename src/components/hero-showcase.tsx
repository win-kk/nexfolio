"use client";

import { useState } from "react";
import { ArrowUpRight, Menu, ExternalLink } from "lucide-react";

type Page = "resume" | "portfolio";

export default function HeroShowcase() {
  const [front, setFront] = useState<Page>("portfolio");

  return (
    <div className="relative mx-auto w-full max-w-[650px] -translate-y-7 px-1 pb-4 pt-0 sm:-translate-y-9 sm:px-3">
      <div className="relative mx-auto h-[455px] w-full max-w-[590px] sm:h-[520px]">
        {/* Resume: a clean, realistic A4 document cover behind the portfolio. */}
        <button
          type="button"
          onClick={() => setFront("resume")}
          aria-label="Bring resume preview to the front"
          aria-pressed={front === "resume"}
          className={`absolute left-[1%] top-[5%] z-10 h-[440px] w-[72%] cursor-pointer overflow-hidden border border-[#b9b9b9] bg-white p-0 text-left shadow-[0_5px_18px_rgba(0,0,0,.12)] transition-all duration-500 ease-out sm:h-[555px] sm:w-[70%] ${front === "resume" ? "z-30 translate-x-[10%] translate-y-[2%] rotate-0 shadow-[0_14px_34px_rgba(0,0,0,.18)]" : "-rotate-[6deg]"}`}
        >
          <div className="flex h-full flex-col px-4 py-4 text-[#252525] sm:px-7 sm:py-7">
            <div className="flex items-start justify-between border-b border-[#d9d9d9] pb-3 sm:pb-5">
              <div>
                <p className="text-[7px] font-semibold uppercase tracking-[.2em] text-[#777] sm:text-[9px]">Curriculum vitae</p>
                <h2 className="mt-2 text-[20px] font-bold leading-none tracking-[-.05em] sm:text-[32px]">Alex Kim</h2>
                <p className="mt-1 text-[8px] text-[#666] sm:text-[11px]">Software Engineer</p>
              </div>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#eceff2] text-[10px] font-semibold sm:h-12 sm:w-12 sm:text-sm">AK</div>
            </div>
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2 sm:mt-6">
              <div><p className="text-[8px] font-semibold text-[#444] sm:text-[10px]">Chiang Mai, Thailand</p><p className="mt-1 text-[7px] text-[#777] sm:text-[9px]">alex.kim@email.com · alexkim.dev</p></div>
              <p className="text-[7px] text-[#777] sm:text-[9px]">LinkedIn ↗</p>
            </div>
            <section className="mt-5 sm:mt-7">
              <h3 className="border-b border-[#d9d9d9] pb-1 text-[8px] font-bold uppercase tracking-[.14em] sm:text-[10px]">Profile</h3>
              <p className="mt-2 text-[7px] leading-[1.55] text-[#555] sm:text-[9px]">Product-minded software engineer focused on building accessible, reliable digital experiences. Enjoys turning complex problems into clear, useful products.</p>
            </section>
            <section className="mt-4 sm:mt-5">
              <h3 className="border-b border-[#d9d9d9] pb-1 text-[8px] font-bold uppercase tracking-[.14em] sm:text-[10px]">Experience</h3>
              <div className="mt-2 flex justify-between gap-2"><p className="text-[7px] font-semibold sm:text-[9px]">Frontend Developer · Studio North</p><p className="shrink-0 text-[6px] text-[#777] sm:text-[8px]">2024—2026</p></div>
              <p className="mt-1 text-[7px] leading-[1.5] text-[#555] sm:text-[9px]">Built responsive product interfaces, improved performance, and worked closely with design and engineering teams.</p>
              <div className="mt-3 flex justify-between gap-2"><p className="text-[7px] font-semibold sm:text-[9px]">Software Engineering Intern</p><p className="shrink-0 text-[6px] text-[#777] sm:text-[8px]">2023—2024</p></div>
              <p className="mt-1 text-[7px] leading-[1.5] text-[#555] sm:text-[9px]">Contributed to web applications and internal tools across the product lifecycle.</p>
            </section>
            <section className="mt-4 sm:mt-5">
              <h3 className="border-b border-[#d9d9d9] pb-1 text-[8px] font-bold uppercase tracking-[.14em] sm:text-[10px]">Education</h3>
              <p className="mt-2 text-[7px] font-semibold sm:text-[9px]">B.Sc. Computer Science</p><p className="mt-1 text-[7px] text-[#666] sm:text-[9px]">University of Technology · 2020—2024</p>
            </section>
            <section className="mt-4 sm:mt-5">
              <h3 className="border-b border-[#d9d9d9] pb-1 text-[8px] font-bold uppercase tracking-[.14em] sm:text-[10px]">Skills</h3>
              <p className="mt-2 text-[7px] leading-[1.6] text-[#555] sm:text-[9px]">React · TypeScript · JavaScript · Python · Node.js · SQL · UI Engineering</p>
            </section>
            <div className="mt-auto flex justify-between border-t border-[#e1e1e1] pt-2 text-[6px] text-[#999] sm:text-[8px]"><span>ALEX KIM</span><span>1 / 2</span></div>
          </div>
        </button>

        {/* Portfolio: a polished personal website shown inside a browser frame. */}
        <button
          type="button"
          onClick={() => setFront("portfolio")}
          aria-label="Bring portfolio website preview to the front"
          aria-pressed={front === "portfolio"}
          className={`absolute right-[1%] top-[16%] z-20 h-[440px] w-[82%] cursor-pointer overflow-hidden rounded-[10px] border border-[#b9b9b9] bg-white p-0 text-left shadow-[0_8px_24px_rgba(0,0,0,.14)] transition-all duration-500 ease-out sm:h-[555px] sm:w-[80%] sm:rounded-[12px] ${front === "portfolio" ? "z-30 translate-x-0 translate-y-0 rotate-0 shadow-[0_16px_38px_rgba(0,0,0,.2)]" : "z-10 translate-x-[-7%] translate-y-[3%] rotate-[5deg]"}`}
        >
          <div className="flex h-8 items-center gap-1.5 border-b border-[#dedede] bg-[#f5f5f5] px-3 sm:h-10 sm:px-4">
            <span className="h-2 w-2 rounded-full bg-[#e9a39b] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 rounded-full bg-[#e8d18a] sm:h-2.5 sm:w-2.5"/><span className="h-2 w-2 rounded-full bg-[#a9c9a9] sm:h-2.5 sm:w-2.5"/>
            <div className="mx-auto flex h-5 w-[62%] items-center justify-center rounded bg-white text-[7px] text-[#777] sm:h-6 sm:text-[9px]">alexkim.dev</div><ExternalLink size={11} className="text-[#777]"/>
          </div>
          <div className="flex h-[calc(100%-32px)] flex-col bg-white px-4 py-3 text-[#202124] sm:h-[calc(100%-40px)] sm:px-7 sm:py-5">
            <div className="flex items-center justify-between border-b border-[#ededed] pb-3 sm:pb-4">
              <span className="text-[11px] font-bold tracking-[-.04em] sm:text-[15px]">alexkim<span className="text-[#5c77a8]">.</span></span>
              <div className="hidden items-center gap-4 text-[8px] font-medium text-[#555] sm:flex"><span>Work</span><span>About</span><span>Writing</span><span>Contact</span></div>
              <Menu size={15} className="text-[#444] sm:hidden"/>
            </div>
            <div className="grid flex-1 grid-cols-[1.15fr_.85fr] items-center gap-2 sm:gap-4">
              <div>
                <p className="text-[7px] font-semibold uppercase tracking-[.16em] text-[#75829a] sm:text-[9px]">Software engineer · Product thinker</p>
                <h2 className="mt-3 text-[27px] font-semibold leading-[.98] tracking-[-.065em] sm:mt-4 sm:text-[43px]">Hello, I’m<br/>Alex Kim<span className="text-[#5c77a8]">.</span></h2>
                <p className="mt-3 max-w-[190px] text-[8px] leading-[1.6] text-[#686868] sm:mt-4 sm:text-[10px]">I design and build thoughtful digital products that make everyday work feel simpler.</p>
                <span className="mt-4 inline-flex items-center gap-1 border-b border-[#252525] pb-1 text-[7px] font-semibold sm:text-[9px]">Explore selected work <ArrowUpRight size={11}/></span>
              </div>
              <div className="relative mx-auto flex h-[132px] w-full max-w-[150px] items-center justify-center bg-[#e8edf2] sm:h-[190px] sm:max-w-[190px]">
                <div className="absolute inset-[12%] rounded-full bg-[#c5d2df]"/>
                <div className="relative flex h-[90px] w-[72px] items-center justify-center rounded-t-[48%] rounded-b-[8px] bg-[#d4a18c] text-[22px] font-medium text-white sm:h-[128px] sm:w-[100px] sm:text-[30px]">AK</div>
              </div>
            </div>
            <div className="border-t border-[#e5e5e5] pt-3 sm:pt-4">
              <div className="mb-2.5 flex items-end justify-between sm:mb-3"><div><p className="text-[7px] font-semibold uppercase tracking-[.14em] text-[#888] sm:text-[8px]">A selection of recent work</p><h3 className="mt-1 text-[14px] font-semibold tracking-[-.04em] sm:text-[18px]">Selected projects</h3></div><span className="text-[7px] text-[#777] sm:text-[8px]">2024 — 2026</span></div>
              <div className="grid grid-cols-3 gap-2">
                <div><div className="flex h-[58px] items-end bg-[#dce5ee] p-1.5 sm:h-[78px] sm:p-2"><span className="text-[7px] font-semibold text-[#526174] sm:text-[9px]">01 / DIGITAL</span></div><p className="mt-1 text-[7px] font-semibold sm:text-[9px]">Product platform</p></div>
                <div><div className="flex h-[58px] items-end bg-[#e9e5dc] p-1.5 sm:h-[78px] sm:p-2"><span className="text-[7px] font-semibold text-[#766d5e] sm:text-[9px]">02 / BRAND</span></div><p className="mt-1 text-[7px] font-semibold sm:text-[9px]">Design system</p></div>
                <div><div className="flex h-[58px] items-end bg-[#dfe9df] p-1.5 sm:h-[78px] sm:p-2"><span className="text-[7px] font-semibold text-[#607561] sm:text-[9px]">03 / WEB</span></div><p className="mt-1 text-[7px] font-semibold sm:text-[9px]">Web experience</p></div>
              </div>
            </div>
            <div className="mt-auto flex justify-between pt-3 text-[7px] text-[#888] sm:text-[8px]"><span>Based in Chiang Mai</span><span>© 2026 Alex Kim</span></div>
          </div>
        </button>
      </div>
      <p className="mt-1 text-center text-[10px] font-medium text-[#777]">Select either page to bring it forward.</p>
    </div>
  );
}
