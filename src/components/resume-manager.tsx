"use client";

import { useState } from "react";
import { useDemoState } from "@/hooks/use-demo-state";
import Link from "next/link";
import {
  ArrowRight, Copy, FileText, FolderPlus, Pencil,
  Plus, Sparkles, Trash2, X,
} from "lucide-react";

type Resume = {
  id: number;
  name: string;
  role: string;
  purpose: string;
  template: string;
  sections: string[];
  updated: string;
};

const availableSections = ["Professional summary", "Work experience", "Education", "Skills", "Projects", "Certifications"];
const inputClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50";
const labelClass = "text-[11px] font-semibold text-slate-600";

export default function ResumeManager() {
  const [resumes, setResumes] = useDemoState<Resume[]>("nexfolio-demo-resumes", [
    { id: 101, name: "Software Engineer", role: "Junior Software Engineer", purpose: "Job application", template: "Professional", sections: ["Professional summary", "Work experience", "Education", "Skills", "Projects"], updated: "Sample" },
    { id: 102, name: "Internship Resume", role: "Software Engineering Intern", purpose: "Internship", template: "Modern", sections: ["Professional summary", "Education", "Skills", "Projects"], updated: "Sample" },
  ]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Resume | null>(null);
  const [notice, setNotice] = useState("");

  const canCreate = resumes.length < 3;

  function createResume() {
    if (!canCreate) return;
    const next: Resume = {
      id: Date.now(),
      name: "Untitled resume",
      role: "",
      purpose: "General",
      template: "Professional",
      sections: ["Professional summary", "Work experience", "Education", "Skills", "Projects"],
      updated: "Just now",
    };
    setResumes((items) => [...items, next]);
    setDraft(next);
    setEditingId(next.id);
    setNotice("");
  }

  function editResume(resume: Resume) {
    setDraft({ ...resume, sections: [...resume.sections] });
    setEditingId(resume.id);
    setNotice("");
  }

  function saveDraft() {
    if (!draft) return;
    setResumes((items) => items.map((item) => item.id === draft.id ? { ...draft, updated: "Just now" } : item));
    setEditingId(null);
    setDraft(null);
    setNotice("Your resume changes are saved in this browser.");
  }

  function duplicateResume(resume: Resume) {
    if (!canCreate) {
      setNotice("The Free plan preview is limited to 3 resumes.");
      return;
    }
    const copy = { ...resume, id: Date.now(), name: resume.name + " copy", updated: "Just now", sections: [...resume.sections] };
    setResumes((items) => [...items, copy]);
    setNotice("Resume duplicated in this browser.");
  }

  function deleteResume(id: number) {
    setResumes((items) => items.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setDraft(null);
    }
    setNotice("Resume removed from this browser.");
  }

  function toggleSection(section: string) {
    if (!draft) return;
    const exists = draft.sections.includes(section);
    setDraft({ ...draft, sections: exists ? draft.sections.filter((item) => item !== section) : [...draft.sections, section] });
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Resume builder</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">One profile. Different possibilities.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Create focused resume versions for different roles without rebuilding your career story each time.</p></div>
        <button onClick={createResume} disabled={!canCreate} className="inline-flex w-fit items-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"><Plus size={15} className="mr-2"/> Create resume</button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3"><Sparkles size={17} className="mt-0.5 shrink-0 text-amber-700"/><div><p className="text-xs font-bold text-amber-900">Preview builder</p><p className="mt-1 text-[11px] leading-5 text-amber-800">Try editing, duplicating, and deleting sample resumes. Changes are saved in this browser only; account sync, live profile data, template rendering, and PDF export are still in development.</p></div></div>
        <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-amber-800">Free plan · {resumes.length}/3</span>
      </div>

      {notice && <div role="status" className="flex items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[11px] font-medium text-emerald-800">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss message"><X size={14}/></button></div>}

      <section className="rounded-2xl border border-slate-200/80 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="text-sm font-bold text-[#142D52]">Your resume versions</h2><p className="mt-1 text-[10px] text-slate-500">Each version can highlight different parts of your profile.</p></div><span className="text-[10px] font-semibold text-slate-400">{resumes.length} of 3 used</span></div>
        {resumes.length === 0 ? <div className="px-6 py-14 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700"><FolderPlus size={24}/></div><h3 className="mt-4 text-sm font-bold text-[#142D52]">Your first resume starts here</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">Create a version for a specific role, internship, or academic opportunity. Your master profile will become the source for its content.</p><button onClick={createResume} className="mt-5 inline-flex items-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"><Plus size={14} className="mr-2"/> Create your first resume</button></div> : <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">{resumes.map((resume)=><article key={resume.id} className="overflow-hidden rounded-2xl border border-slate-200 transition hover:border-blue-200 hover:shadow-soft"><div className="flex h-36 items-center justify-center bg-[#F5F7FB] p-5"><div className="h-full w-[112px] rounded-t-md border border-slate-200 bg-white p-3 shadow-sm"><div className="h-2 w-12 rounded bg-[#142D52]"/><div className="mt-2 h-1 w-16 rounded bg-slate-200"/><div className="mt-4 h-1 w-full rounded bg-blue-100"/><div className="mt-2 space-y-1.5"><div className="h-1 w-full rounded bg-slate-100"/><div className="h-1 w-4/5 rounded bg-slate-100"/><div className="h-1 w-full rounded bg-slate-100"/></div><div className="mt-4 h-1 w-10 rounded bg-blue-100"/><div className="mt-2 space-y-1.5"><div className="h-1 w-full rounded bg-slate-100"/><div className="h-1 w-3/4 rounded bg-slate-100"/></div></div></div><div className="p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{resume.name}</p><p className="mt-1 truncate text-[10px] text-slate-500">{resume.role || resume.purpose + " resume"}</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-semibold text-slate-500">Draft</span></div><div className="mt-3 flex items-center justify-between text-[10px] text-slate-400"><span>{resume.template} template</span><span>{resume.sections.length} sections</span></div><div className="mt-4 flex gap-2"><button onClick={()=>editResume(resume)} className="inline-flex flex-1 items-center justify-center rounded-lg bg-blue-50 px-3 py-2 text-[10px] font-bold text-blue-700 hover:bg-blue-100"><Pencil size={12} className="mr-1.5"/> Configure</button><button onClick={()=>duplicateResume(resume)} aria-label="Duplicate resume" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 hover:border-blue-200 hover:text-blue-700"><Copy size={13}/></button><button onClick={()=>deleteResume(resume.id)} aria-label="Delete resume" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-400 hover:border-rose-200 hover:text-rose-600"><Trash2 size={13}/></button></div></div></article>)}</div>}
      </section>

      {draft && editingId === draft.id && <section className="rounded-2xl border border-blue-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6"><div><h2 className="text-sm font-bold text-[#142D52]">Configure your resume</h2><p className="mt-1 text-[10px] text-slate-500">Choose what this version should emphasize.</p></div><button onClick={()=>{setEditingId(null);setDraft(null);}} aria-label="Close editor" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={16}/></button></div><div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-2"><div className="space-y-4"><label className={labelClass}>Resume name<input className={inputClass} value={draft.name} onChange={(e)=>setDraft({...draft,name:e.target.value})} placeholder="e.g. Frontend Developer"/></label><label className={labelClass}>Target role or opportunity<input className={inputClass} value={draft.role} onChange={(e)=>setDraft({...draft,role:e.target.value})} placeholder="e.g. Frontend Developer Intern"/></label><label className={labelClass}>Purpose<select className={inputClass} value={draft.purpose} onChange={(e)=>setDraft({...draft,purpose:e.target.value})}><option>General</option><option>Job application</option><option>Internship</option><option>Academic</option><option>Freelance</option></select></label><label className={labelClass}>Template<select className={inputClass} value={draft.template} onChange={(e)=>setDraft({...draft,template:e.target.value})}><option>Professional</option><option>Minimalist</option><option>Modern</option><option>Academic</option><option>Technical</option></select></label></div><div><p className={labelClass}>Sections to include</p><p className="mt-1 text-[10px] text-slate-500">Select the information this resume should use from your master profile.</p><div className="mt-3 space-y-2">{availableSections.map((section)=><label key={section} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-3 text-xs font-semibold text-slate-700 hover:border-blue-100"><input type="checkbox" checked={draft.sections.includes(section)} onChange={()=>toggleSection(section)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"/>{section}</label>)}</div><div className="mt-5 rounded-xl bg-blue-50/70 p-3 text-[10px] leading-5 text-blue-800">Your selected sections will later be populated from your career profile. Resume-specific wording can be customized without changing your master profile.</div></div></div><div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:px-6"><button onClick={()=>{setEditingId(null);setDraft(null);}} className="rounded-lg px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50">Cancel</button><button onClick={saveDraft} disabled={!draft.name.trim()} className="inline-flex items-center justify-center rounded-lg bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">Save preview setup <ArrowRight size={13} className="ml-2"/></button></div></section>}

      <section className="grid gap-4 md:grid-cols-2"><div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center gap-2"><FileText size={16} className="text-blue-700"/><h3 className="text-xs font-bold text-[#142D52]">Keep content separate from design</h3></div><p className="mt-2 text-[11px] leading-5 text-slate-500">Your resume content and template settings will be stored separately. You can switch layouts without losing your information.</p><Link href="/dashboard/templates" className="mt-3 inline-flex items-center text-[10px] font-bold text-blue-700">Browse templates <ArrowRight size={12} className="ml-1"/></Link></div><div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center gap-2"><Sparkles size={16} className="text-indigo-600"/><h3 className="text-xs font-bold text-[#142D52]">Tailor without making things up</h3></div><p className="mt-2 text-[11px] leading-5 text-slate-500">Future AI tools will help adapt your real experience to a job description. You review every suggestion before it becomes part of a resume.</p><Link href="/dashboard/assistant" className="mt-3 inline-flex items-center text-[10px] font-bold text-blue-700">Explore AI assistant <ArrowRight size={12} className="ml-1"/></Link></div></section>
    </div>
  );
}
