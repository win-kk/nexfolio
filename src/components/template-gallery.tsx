"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, Check, Crown, Eye, LayoutTemplate, LockKeyhole,
} from "lucide-react";

type Template = { id: string; name: string; category: string; tier: "Free" | "Premium"; description: string; style: string };

const templates: Template[] = [
  { id: "professional", name: "Professional", category: "Professional", tier: "Free", description: "A trusted, structured format for any career stage.", style: "navy" },
  { id: "modern", name: "Modern", category: "Professional", tier: "Free", description: "A contemporary layout with clear visual hierarchy.", style: "modern" },
  { id: "minimal", name: "Minimal", category: "Professional", tier: "Free", description: "Quiet typography and generous whitespace.", style: "minimal" },
  { id: "executive", name: "Executive", category: "Professional", tier: "Free", description: "A refined two-column design for experienced professionals.", style: "executive" },
];

const categories = ["All", "Professional"];

function TemplatePreview({ style }: { style: string }) {
  return <div className={`relative h-[190px] w-[145px] overflow-hidden rounded-t-md border border-slate-200 bg-white p-3 shadow-sm template-${style}`}>
    <div className="flex items-start gap-2"><div className="h-7 w-7 rounded-full bg-slate-200"/><div className="flex-1 pt-1"><div className="h-1.5 w-16 rounded bg-slate-700"/><div className="mt-1 h-1 w-12 rounded bg-slate-200"/></div></div>
    <div className="mt-4 h-1 w-12 rounded bg-blue-200"/>
    <div className="mt-2 space-y-1.5"><div className="h-1 w-full rounded bg-slate-100"/><div className="h-1 w-11/12 rounded bg-slate-100"/><div className="h-1 w-4/5 rounded bg-slate-100"/></div>
    <div className="mt-4 h-1 w-10 rounded bg-blue-200"/>
    <div className="mt-2 space-y-1.5"><div className="h-1 w-full rounded bg-slate-100"/><div className="h-1 w-10/12 rounded bg-slate-100"/></div>
    <div className="mt-4 h-1 w-12 rounded bg-blue-200"/>
    <div className="mt-2 space-y-1.5"><div className="h-1 w-11/12 rounded bg-slate-100"/><div className="h-1 w-9/12 rounded bg-slate-100"/></div>
  </div>;
}

export default function TemplateGallery() {
  const [category, setCategory] = useState("All");
  const [tier, setTier] = useState("All templates");
  const [selected, setSelected] = useState("executive");
  const filtered = useMemo(() => templates.filter((item) => (category === "All" || item.category === category) && (tier === "All templates" || item.tier === tier)), [category, tier]);
  const current = templates.find((item) => item.id === selected) ?? templates[0];

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Template gallery</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">Choose a resume layout.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Preview one of the four supported layouts, then open the resume studio to create a saved resume with that exact template.</p></div><div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[10px] font-semibold text-slate-600"><LayoutTemplate size={14} className="text-blue-700"/> 4 free templates included</div></div>

    <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center"><Sparkles size={17} className="shrink-0 text-amber-700"/><p className="text-[11px] leading-5 text-amber-800"><strong className="text-amber-900">Gallery preview.</strong> Template browsing and selection are interactive, but applying a template to a saved resume and the advanced design editor are not connected yet.</p></div>

    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex flex-wrap gap-1.5">{categories.map((item)=><button key={item} onClick={()=>setCategory(item)} className={`rounded-lg px-3 py-2 text-[10px] font-bold transition ${category===item?"bg-[#142D52] text-white":"text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}>{item}</button>)}</div>
      <div className="flex items-center gap-2"><span className="text-[10px] font-semibold text-slate-400">Show</span><select value={tier} onChange={(e)=>setTier(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 outline-none focus:border-blue-400"><option>All templates</option><option>Free</option><option>Premium</option></select></div>
    </div>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div><div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold text-[#142D52]">{category === "All" ? "All templates" : category + " templates"}</h2><span className="text-[10px] text-slate-400">{filtered.length} designs</span></div><div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">{filtered.map((item)=><button key={item.id} onClick={()=>setSelected(item.id)} className={`group overflow-hidden rounded-2xl border bg-white text-left transition hover:-translate-y-0.5 hover:shadow-soft ${selected===item.id?"border-blue-400 ring-2 ring-blue-50":"border-slate-200"}`}><div className="relative flex h-52 items-center justify-center bg-[#F5F7FB] p-4"><TemplatePreview style={item.style}/><span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[9px] font-bold ${item.tier==="Premium"?"bg-[#142D52] text-white":"bg-white text-slate-600"}`}>{item.tier==="Premium"?"PREMIUM":"FREE"}</span>{selected===item.id&&<span className="absolute bottom-3 right-3 grid h-7 w-7 place-items-center rounded-full bg-blue-600 text-white shadow"><Check size={14}/></span>}</div><div className="p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-xs font-bold text-slate-800">{item.name}</h3><span className="text-[9px] font-semibold text-slate-400">{item.category}</span></div><p className="mt-2 min-h-10 text-[10px] leading-5 text-slate-500">{item.description}</p><div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3"><span className="inline-flex items-center text-[10px] font-bold text-blue-700"><Eye size={12} className="mr-1.5"/> Preview</span>{item.tier==="Premium"?<span className="inline-flex items-center text-[9px] font-bold text-slate-500"><LockKeyhole size={11} className="mr-1"/> Premium</span>:<span className="text-[9px] font-semibold text-emerald-700">Included free</span>}</div></div></button>)}</div></div>

      <aside className="space-y-4 xl:sticky xl:top-28 xl:self-start"><div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><p className="text-xs font-bold text-[#142D52]">Selected template</p><span className="text-[9px] font-bold text-blue-700">PREVIEW</span></div><div className="mt-4 flex justify-center rounded-xl bg-[#F5F7FB] p-5"><TemplatePreview style={current.style}/></div><h3 className="mt-4 text-sm font-bold text-[#142D52]">{current.name}</h3><p className="mt-1 text-[10px] text-slate-500">{current.category} · {current.tier}</p><p className="mt-3 text-[11px] leading-5 text-slate-600">{current.description}</p>{current.tier==="Premium"?<div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-[10px] font-semibold text-slate-600"><Crown size={14} className="text-amber-600"/> Included with Premium</div>:<div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-[10px] font-semibold text-emerald-700"><Check size={14}/> Available on Free</div>}<Link href={`/dashboard/resumes?template=${encodeURIComponent(current.name)}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Use this template <ArrowRight size={13} className="ml-2"/></Link></div><div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5"><p className="text-xs font-bold text-[#142D52]">Your content is safe</p><p className="mt-2 text-[10px] leading-5 text-slate-600">Changing a template will never remove your profile information or resume content. Layout and content are managed separately.</p><Link href="/dashboard/resumes" className="mt-3 inline-flex items-center text-[10px] font-bold text-blue-700">Go to my resumes <ArrowRight size={12} className="ml-1"/></Link></div></aside>
    </div>
  </div>;
}
