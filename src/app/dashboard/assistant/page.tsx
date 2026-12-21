"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, CheckCircle2, ClipboardList, Lightbulb, Sparkles, Target } from "lucide-react";

const skillLibrary = ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Java", "Python", "SQL", "Git", "REST APIs", "Testing", "Accessibility", "Communication", "Problem solving", "Teamwork"];

function mentionsSkill(text: string, skill: string) {
  const textTokens = text.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [];
  const skillTokens = skill.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [];
  return skillTokens.length > 0 && textTokens.some((_, index) =>
    skillTokens.every((token, offset) => textTokens[index + offset] === token),
  );
}

const initialSkills = ["JavaScript", "TypeScript", "React", "Next.js", "Java", "SQL", "Git", "Problem solving"];

export default function AssistantPage() {
  const [role, setRole] = useState("Frontend Developer Intern");
  const [description, setDescription] = useState("We are looking for a curious developer with experience in React, TypeScript, JavaScript, REST APIs, Git, responsive design, accessibility, and testing. Strong communication and problem-solving skills are important.");
  const [skills, setSkills] = useState<string[]>(initialSkills);
  const [analyzed, setAnalyzed] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    let active = true;
    async function loadProfileSkills() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await supabase.from("profiles").select("skills").eq("id", user.id).maybeSingle();
        if (error) throw error;
        if (!active || !data || !Array.isArray(data.skills)) return;
        const savedSkills = new Set(data.skills.map((skill: string) => skill.trim().toLowerCase()));
        setSkills(skillLibrary.filter((skill) => savedSkills.has(skill.toLowerCase())));
      } catch {
        // Keep the clearly labelled demo defaults if the account profile cannot be read.
      }
    }
    loadProfileSkills();
    return () => { active = false; };
  }, []);

  const result = useMemo(() => {
    const text = description.toLowerCase();
    const requested = skillLibrary.filter((skill) => mentionsSkill(text, skill));
    const matched = requested.filter((skill) => skills.includes(skill));
    const gaps = requested.filter((skill) => !skills.includes(skill));
    const score = requested.length ? Math.round((matched.length / requested.length) * 100) : 0;
    return { requested, matched, gaps, score };
  }, [description, skills]);

  function toggleSkill(skill: string) {
    setSkills((current) => current.includes(skill) ? current.filter((item) => item !== skill) : [...current, skill]);
    setAnalyzed(false);
  }

  return <div className="space-y-7">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Career intelligence lab</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">Make your next move with clarity.</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Explore how a career assistant can help you understand a job opportunity and identify which skills to highlight.</p>
    </div>

    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
      <Sparkles size={17} className="mt-0.5 shrink-0 text-amber-700" />
      <div><p className="text-xs font-bold text-amber-900">Interactive prototype · No AI API calls</p><p className="mt-1 text-[11px] leading-5 text-amber-800">This demo uses transparent keyword matching in your browser. It does not send your text to an AI provider or claim to understand qualifications beyond the listed skills.</p></div>
    </div>

    <div className="grid items-start gap-6 xl:grid-cols-[1.1fr_.9fr]">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><ClipboardList size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Analyze a job description</h2><p className="mt-0.5 text-[10px] text-slate-500">Paste a role description to compare its skills with your profile.</p></div></div>
        <label className="mt-5 block text-[11px] font-semibold text-slate-600">Target role<input value={role} onChange={(event)=>{setRole(event.target.value);setAnalyzed(false);}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label>
        <label className="mt-4 block text-[11px] font-semibold text-slate-600">Job description<textarea value={description} onChange={(event)=>{setDescription(event.target.value);setAnalyzed(false);}} rows={8} className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-6 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label>
        <div className="mt-5"><p className="text-[11px] font-semibold text-slate-600">Your current skills</p><p className="mt-1 text-[10px] text-slate-400">Select the skills that genuinely describe your experience.</p><div className="mt-3 flex flex-wrap gap-2">{skillLibrary.map((skill)=><button type="button" key={skill} onClick={()=>toggleSkill(skill)} className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${skills.includes(skill)?"border-blue-200 bg-blue-50 text-blue-700":"border-slate-200 bg-white text-slate-500 hover:border-blue-200"}`}>{skills.includes(skill)?"✓ ":"+ "}{skill}</button>)}</div></div>
        <button onClick={()=>setAnalyzed(true)} disabled={!role.trim()||!description.trim()} className="mt-6 inline-flex items-center rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"><Target size={14} className="mr-2"/> Analyze match <ArrowRight size={13} className="ml-2"/></button>
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold text-[#142D52]">Skills comparison</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-500">Local analysis</span></div>
          {!analyzed ? <div className="py-12 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Lightbulb size={21}/></div><p className="mt-4 text-xs font-bold text-slate-700">Your analysis will appear here</p><p className="mx-auto mt-2 max-w-xs text-[10px] leading-5 text-slate-500">Choose your current skills, then analyze the job description to see matching keywords and potential gaps.</p></div> : <>
            <div className="mt-5 rounded-xl bg-[#F5F7FB] p-4"><p className="text-[10px] font-semibold text-slate-500">Keyword overlap for</p><p className="mt-1 text-sm font-bold text-[#142D52]">{role}</p><div className="mt-4 flex items-end gap-2"><span className="text-4xl font-semibold tracking-tight text-[#142D52]">{result.score}%</span><span className="pb-1 text-[10px] text-slate-500">of detected skills matched</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-blue-600 transition-all" style={{width:result.score+"%"}}/></div></div>
            <div className="mt-5"><p className="text-[11px] font-bold text-emerald-700">Matching skills · {result.matched.length}</p><div className="mt-2 flex flex-wrap gap-2">{result.matched.length?result.matched.map((skill)=><span key={skill} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700"><CheckCircle2 size={11}/>{skill}</span>):<p className="text-[10px] text-slate-400">No matching skills detected.</p>}</div></div>
            <div className="mt-5"><p className="text-[11px] font-bold text-amber-700">Potential gaps · {result.gaps.length}</p><div className="mt-2 flex flex-wrap gap-2">{result.gaps.length?result.gaps.map((skill)=><span key={skill} className="rounded-full bg-amber-50 px-2.5 py-1.5 text-[10px] font-semibold text-amber-800">{skill}</span>):<p className="text-[10px] text-slate-400">No gaps among the known demo keywords.</p>}</div></div>
            <p className="mt-5 rounded-xl border border-slate-100 p-3 text-[10px] leading-5 text-slate-500">A keyword match is not a hiring score. Review the job requirements and only add skills you can honestly demonstrate.</p>
          </>}
        </div>
        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5"><div className="flex items-center gap-2 text-blue-700"><Lightbulb size={15}/><p className="text-xs font-bold text-[#142D52]">A useful next step</p></div><p className="mt-2 text-[10px] leading-5 text-slate-600">Use the matching skills to decide what to highlight. Build a separate resume for this opportunity rather than changing your master profile.</p><Link href="/dashboard/resumes" className="mt-3 inline-flex items-center text-[10px] font-bold text-blue-700">Open resume builder <ArrowRight size={12} className="ml-1"/></Link></div>
      </aside>
    </div>
  </div>;
}
