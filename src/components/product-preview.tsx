"use client";

import { useState } from "react";

type View = "profile" | "resume" | "site";

const tabs: Array<[View, string]> = [
  ["profile", "Master profile"],
  ["resume", "Tailored resume"],
  ["site", "Portfolio site"],
];

export default function ProductPreview() {
  const [view, setView] = useState<View>("profile");

  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="mb-3 flex flex-wrap justify-start gap-4 sm:justify-end">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`folio pb-1 ${view === id ? "border-b border-accent text-ink" : "text-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="nx-plate px-6 py-7 sm:px-9 sm:py-8">
        {view === "profile" ? (
          <>
            <div className="flex items-baseline justify-between border-b border-ink pb-3">
              <span className="folio text-muted">Curriculum vitae</span>
              <span className="folio text-muted">Chiang Mai</span>
            </div>
            <h2 className="mt-5 font-display text-[36px] leading-none tracking-tight sm:text-[44px]">Alex Morgan</h2>
            <p className="mt-1.5 text-sm text-ink-2">Software Engineering Student · Full-stack Developer</p>
            <section className="border-b border-hairline py-4">
              <h3 className="folio mb-2.5 text-accent-ink">Experience</h3>
              <div className="flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium">Web Development Intern</p>
                  <p className="text-[13px] text-muted">Northstar Digital</p>
                </div>
                <small className="font-mono text-[11.5px] text-muted">Jun – Aug 2025</small>
              </div>
              <div className="mt-2.5 flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium">Undergraduate Teaching Assistant</p>
                  <p className="text-[13px] text-muted">Chiang Mai University</p>
                </div>
                <small className="font-mono text-[11.5px] text-muted">2026 – Present</small>
              </div>
            </section>
            <section className="border-b border-hairline py-4">
              <h3 className="folio mb-2.5 text-accent-ink">Education</h3>
              <div className="flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium">B.Sc. Software Engineering</p>
                  <p className="text-[13px] text-muted">Chiang Mai University</p>
                </div>
                <small className="font-mono text-[11.5px] text-muted">2022 – 2026</small>
              </div>
            </section>
            <section className="pt-4">
              <h3 className="folio mb-2.5 text-accent-ink">Skills</h3>
              <p className="font-display text-[21px] text-ink">
                TypeScript<span className="px-1.5 text-muted">·</span>React<span className="px-1.5 text-muted">·</span>Next.js<span className="px-1.5 text-muted">·</span>PostgreSQL
              </p>
            </section>
          </>
        ) : null}

        {view === "resume" ? (
          <>
            <div className="flex items-baseline justify-between border-b border-ink pb-3">
              <span className="folio text-muted">Tailored resume</span>
              <span className="folio text-muted">Internship 2027</span>
            </div>
            <h2 className="mt-5 font-display text-[36px] leading-none tracking-tight sm:text-[44px]">Alex Morgan</h2>
            <p className="mt-1.5 text-sm text-ink-2">Frontend Engineer Intern · Northstar Digital</p>
            <section className="border-b border-hairline py-4">
              <h3 className="folio mb-2.5 text-accent-ink">Profile</h3>
              <p className="text-sm leading-6 text-ink-2">Builds accessible product interfaces and keeps one career history ready for internships, roles, and a public portfolio.</p>
            </section>
            <section className="pt-4">
              <h3 className="folio mb-2.5 text-accent-ink">Selected work</h3>
              <p className="text-sm font-medium">Campus Connect</p>
              <p className="mt-1 text-sm leading-6 text-ink-2">A student community platform for events, clubs, and study spaces.</p>
            </section>
          </>
        ) : null}

        {view === "site" ? (
          <>
            <div className="flex items-baseline justify-between border-b border-ink pb-3">
              <span className="folio text-muted">Portfolio site</span>
              <span className="folio text-muted">nexfolio.app/p/alex</span>
            </div>
            <h2 className="mt-5 font-display text-[36px] leading-none tracking-tight sm:text-[44px]">Alex Morgan</h2>
            <p className="mt-2 font-display text-xl italic text-accent">Software Engineering Student & Full-stack Developer</p>
            <p className="mt-4 max-w-md text-sm leading-6 text-ink-2">A one-page site generated from the same profile that powers each resume.</p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {["Campus Connect", "Study Planner", "Lab Queue"].map((item) => (
                <div key={item} className="border border-hairline bg-paper p-2">
                  <div className="h-14 bg-paper-2" />
                  <p className="mt-2 font-display text-sm">{item}</p>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
      <p className="mt-5 flex justify-between font-display text-base italic text-muted">
        <span>Fig. 1 — One profile, read by every resume and site.</span>
        <span>01</span>
      </p>
    </div>
  );
}
