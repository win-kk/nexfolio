"use client";

import { useState } from "react";
import { ArrowUpRight, FileText, Globe2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type View = "profile" | "resume" | "site";

export default function ProductPreview() {
  const [view, setView] = useState<View>("resume");

  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="mb-4 flex flex-wrap gap-2">
        {([
          ["profile", "Master profile", UserRound],
          ["resume", "Tailored resume", FileText],
          ["site", "Portfolio site", Globe2],
        ] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`inline-flex min-h-10 items-center gap-2 rounded-pill border-2 border-ink px-3 py-2 text-xs font-bold shadow-hard ${view === id ? "bg-highlight" : "bg-surface"}`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[22px] border-2 border-ink bg-surface shadow-hard-lg">
        <div className="flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            <span className="h-2.5 w-2.5 rounded-full bg-highlight" />
            <span className="h-2.5 w-2.5 rounded-full bg-green" />
          </div>
          <p className="text-label font-bold text-muted">nexfolio.app / workspace</p>
        </div>

        {view === "profile" ? (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-accent text-sm font-bold">AM</div>
              <div>
                <p className="font-display text-2xl font-semibold">Alex Morgan</p>
                <p className="text-sm text-muted">Software engineering student · Full-stack developer</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Experience", "Education", "Skills", "Projects"].map((item) => (
                <Badge key={item}>{item}</Badge>
              ))}
            </div>
            <div className="rounded-[16px] border-2 border-ink bg-paper p-4">
              <p className="text-label font-bold uppercase tracking-[0.14em] text-muted">Summary</p>
              <p className="mt-2 text-sm leading-6 text-ink">Builds accessible product interfaces and keeps one career history ready for internships, roles, and a public portfolio.</p>
            </div>
          </div>
        ) : null}

        {view === "resume" ? (
          <article className="bg-white p-4 font-resume text-[#243044] sm:p-6">
            <header className="border-b border-[#d7d1c6] pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Professional resume</p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-ink">Alex Morgan</h2>
              <p className="mt-1 text-sm">Software Engineering Student · Full-stack Developer</p>
            </header>
            <section className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em]">Experience</h3>
              <p className="mt-2 text-sm font-semibold">Frontend Developer · Studio North</p>
              <p className="text-sm leading-6 text-[#4b5563]">Shipped responsive product UI, improved page performance, and partnered with design on accessible flows.</p>
            </section>
            <section className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em]">Education</h3>
              <p className="mt-2 text-sm">B.Sc. Computer Science · 2022—2026</p>
            </section>
            <section className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.14em]">Skills</h3>
              <p className="mt-2 text-sm">React · TypeScript · Next.js · SQL · UI engineering</p>
            </section>
          </article>
        ) : null}

        {view === "site" ? (
          <div className="bg-white p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#ece7dc] pb-3">
              <p className="font-display text-lg font-semibold">alexmorgan<span className="text-accent">.</span></p>
              <span className="text-xs font-bold text-muted">Work · About · Contact</span>
            </div>
            <p className="mt-5 text-label font-bold uppercase tracking-[0.16em] text-muted">Portfolio</p>
            <h2 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">Hello, I’m Alex Morgan.</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">A one-page site generated from the same profile that powers each resume.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">
              Selected work <ArrowUpRight size={14} />
            </span>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["Campus app", "Design system", "Portfolio"].map((item, index) => (
                <div key={item} className="rounded-[16px] border-2 border-ink bg-paper p-2">
                  <div className={`h-14 rounded-sm ${index === 0 ? "bg-accent-2" : index === 1 ? "bg-highlight" : "bg-green"}`} />
                  <p className="mt-2 text-[11px] font-bold">{item}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <p className="mt-3 text-center text-sm font-medium text-muted">Switch views to see the same profile become a resume and a site.</p>
    </div>
  );
}
