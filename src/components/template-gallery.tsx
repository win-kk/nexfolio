"use client";

import { useMemo, useState } from "react";
import { Check, Eye, LayoutTemplate } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResumeDocument } from "@/components/resume-document";
import { demoResumeDocument } from "@/lib/demo-content";

type Template = { id: string; name: string; category: string; description: string };

const templates: Template[] = [
  { id: "professional", name: "Professional", category: "Professional", description: "A trusted, structured format for any career stage." },
  { id: "modern", name: "Modern", category: "Professional", description: "A contemporary layout with clear visual hierarchy." },
  { id: "minimal", name: "Minimal", category: "Professional", description: "Quiet typography and generous whitespace." },
  { id: "executive", name: "Executive", category: "Professional", description: "A refined two-column design for experienced professionals." },
];

const categories = ["All", "Professional"];

export default function TemplateGallery() {
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState("executive");
  const filtered = useMemo(() => templates.filter((item) => category === "All" || item.category === category), [category]);
  const current = templates.find((item) => item.id === selected) ?? templates[0];

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-label font-bold uppercase tracking-[0.16em] text-muted">Template gallery</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">Choose a resume layout.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Preview one of the four supported layouts, then open the resume studio to create a saved resume with that exact template.</p>
      </div>
      <div className="flex items-center gap-2 rounded-pill border border-hairline bg-white px-3.5 py-2.5 text-sm font-bold"><LayoutTemplate size={14} /> 4 free templates included</div>
    </div>

    <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex flex-wrap gap-1.5">{categories.map((item)=><button key={item} onClick={()=>setCategory(item)} className={`rounded-[10px] border px-3 py-2 text-sm font-medium ${category===item?"border-hairline bg-[#EFEBE3]":"border-transparent"}`}>{item}</button>)}</div>
      <p className="text-sm font-bold text-muted">All four layouts are included free.</p>
    </Card>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold">{category === "All" ? "All templates" : category + " templates"}</h2><span className="text-sm text-muted">{filtered.length} designs</span></div>
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">{filtered.map((item)=><article key={item.id} className={`relative overflow-hidden rounded-[12px] border bg-white text-left ${selected===item.id?"border-ink/30":"border-hairline"}`}><div inert aria-hidden="true" className="pointer-events-none relative h-56 overflow-hidden bg-canvas p-3"><ResumeDocument document={demoResumeDocument} template={item.name} compact showContact={false} />{selected===item.id&&<span className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-pill border border-hairline bg-canvas"><Check size={14}/></span>}</div><div className="p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">{item.name}</h3><span className="text-sm text-muted">{item.category}</span></div><p className="mt-2 min-h-10 text-sm leading-5 text-muted">{item.description}</p><div className="mt-3 flex items-center justify-between border-t border-hairline pt-3"><button type="button" aria-pressed={selected===item.id} onClick={()=>setSelected(item.id)} className="inline-flex items-center text-sm font-bold after:absolute after:inset-0 after:content-['']"><Eye size={12} className="mr-1.5"/> Preview {item.name}</button><span className="relative z-10 text-sm font-bold text-success">Included free</span></div></div></article>)}</div>
      </div>

      <aside aria-label="Selected template" className="space-y-4 xl:sticky xl:top-28 xl:self-start">
        <Card className="p-5">
          <div className="flex items-center justify-between"><p className="text-sm font-bold">Selected template</p><span className="text-sm font-bold">PREVIEW</span></div>
          <div className="mt-4 max-h-[28rem] overflow-auto rounded-[16px] bg-canvas p-3"><ResumeDocument document={demoResumeDocument} template={current.name} compact showContact={false} /></div>
          <h3 className="mt-4 text-lg font-semibold">{current.name}</h3>
          <p className="mt-1 text-sm text-muted">{current.category} · Free</p>
          <p className="mt-3 text-sm leading-6 text-muted">{current.description}</p>
          <ButtonLink href={`/dashboard/resumes?template=${encodeURIComponent(current.name)}`} className="mt-4 w-full">Use this template</ButtonLink>
        </Card>
        <Card tone="blue" className="p-5">
          <p className="text-sm font-bold">Your content is safe</p>
          <p className="mt-2 text-sm leading-6">Changing a saved resume’s template updates only its layout. Your tailored content and master profile stay untouched.</p>
          <ButtonLink href="/dashboard/resumes" variant="secondary" className="mt-3">Go to my resumes</ButtonLink>
        </Card>
      </aside>
    </div>
  </div>;
}
