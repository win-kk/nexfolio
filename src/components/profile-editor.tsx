/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { formatEducationEnd, formatExperienceEnd, formatMonthYear, formatYear } from "@/lib/dates";
import {
  ArrowUpRight, BriefcaseBusiness, CheckCircle2, CirclePlus, GraduationCap,
  Info, Save, Sparkles, Trash2, UserRound,
} from "lucide-react";

type Experience = { id: string | number; role: string; company: string; location: string; start: string; end: string; description: string };
type Education = { id: string | number; school: string; degree: string; field: string; start: string; end: string };
type ProfileProject = { id: string | number; title: string; description: string; projectUrl: string; technologies: string };

const fieldClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50";
const labelClass = "text-[11px] font-semibold text-slate-600";

export default function ProfileEditor() {
  const [accountMode, setAccountMode] = useState(false);
  const [firstName, setFirstName] = useDemoState("nexfolio-demo-first-name", "Alex", !accountMode);
  const [lastName, setLastName] = useDemoState("nexfolio-demo-last-name", "Morgan", !accountMode);
  const [headline, setHeadline] = useDemoState("nexfolio-demo-headline", "Software Engineering Student | Full-stack Developer", !accountMode);
  const [email, setEmail] = useDemoState("nexfolio-demo-email", "alex.morgan@example.com", !accountMode);
  const [location, setLocation] = useDemoState("nexfolio-demo-location", "Chiang Mai, Thailand", !accountMode);
  const [website, setWebsite] = useDemoState("nexfolio-demo-website", "https://github.com", !accountMode);
  const [summary, setSummary] = useDemoState("nexfolio-demo-summary", "Software engineering student focused on building practical web applications. Interested in thoughtful product design, clean code, and using technology to solve real problems.", !accountMode);
  const [skills, setSkills] = useDemoState("nexfolio-demo-skills", "TypeScript, JavaScript, React, Next.js, Java, SQL, Git, Problem Solving", !accountMode);
  const [projects, setProjects] = useDemoState("nexfolio-demo-projects", "", !accountMode);
  const [profileProjects, setProfileProjects] = useDemoState<ProfileProject[]>("nexfolio-demo-profile-projects", [], !accountMode);
  const [certifications, setCertifications] = useDemoState("nexfolio-demo-certifications", "", !accountMode);
  const [languages, setLanguages] = useDemoState("nexfolio-demo-languages", "", !accountMode);
  const [socialLinks, setSocialLinks] = useDemoState("nexfolio-demo-social-links", "", !accountMode);
  const [experiences, setExperiences] = useDemoState<Experience[]>("nexfolio-demo-experiences", [{ id: 1, role: "Web Development Intern", company: "Northstar Digital", location: "Remote", start: "06/2025", end: "08/2025", description: "Built responsive interface components and collaborated with a small product team to improve usability across key pages." }], !accountMode);
  const [education, setEducation] = useDemoState<Education[]>("nexfolio-demo-education", [{ id: 1, school: "Chiang Mai University", degree: "Bachelor of Software Engineering", field: "Software Engineering", start: "2025", end: "2029" }], !accountMode);
  const [saved, setSaved] = useState(false);
  const [accountLoading, setAccountLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [profileCreated, setProfileCreated] = useProfileStatus();
  const [validationMessage, setValidationMessage] = useState("");
  useEffect(() => {
    let active = true;
    async function loadAccountProfile() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { setAccountLoading(false); return; }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) { setAccountLoading(false); return; }
        setAccountMode(true);
        setProfileCreated(false);
        setFirstName(""); setLastName(""); setHeadline(""); setEmail(user.email ?? "");
        setLocation(""); setWebsite(""); setSummary(""); setSkills(""); setProjects("");
        setCertifications(""); setLanguages(""); setSocialLinks("");
        setExperiences([]); setEducation([]); setProfileProjects([]);
        const [{ data: profile, error: profileError }, { data: work, error: workError }, { data: study, error: studyError }, { data: projectRows, error: projectError }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
        ]);
        if (profileError) throw profileError;
        if (workError) throw workError;
        if (studyError) throw studyError;
        if (projectError) throw projectError;
        if (!active) return;
        if (profile) {
          setFirstName(profile.first_name ?? ""); setLastName(profile.last_name ?? "");
          setHeadline(profile.headline ?? ""); setEmail(profile.email ?? user.email ?? "");
          setLocation(profile.location ?? ""); setWebsite(profile.website_url ?? ""); setProjects((projectRows ?? []).map((item: any) => item.title).filter(Boolean).join("\n") || profile.projects_text || "");
          setProfileProjects((projectRows ?? []).map((item: any) => ({ id: item.id, title: item.title ?? "", description: item.description ?? "", projectUrl: item.project_url ?? "", technologies: Array.isArray(item.technologies) ? item.technologies.join(", ") : "" })));
          setSummary(profile.summary ?? ""); setSkills(Array.isArray(profile.skills) ? profile.skills.join(", ") : "");
          setCertifications(Array.isArray(profile.certifications) ? profile.certifications.join(", ") : "");
          setLanguages(Array.isArray(profile.languages) ? profile.languages.join(", ") : "");
          setSocialLinks(Array.isArray(profile.social_links) ? profile.social_links.join(", ") : "");
          setProfileCreated(Boolean(profile.first_name && profile.last_name && profile.headline && Array.isArray(profile.skills) && profile.skills.length && ((work ?? []).length || (study ?? []).length)));
        }
        setExperiences((work ?? []).map((item: any) => ({ id: item.id, role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start: formatMonthYear(item.start_date), end: formatExperienceEnd(item.end_date, Boolean(item.is_current)), description: item.description ?? "" })));
        setEducation((study ?? []).map((item: any) => ({ id: item.id, school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start: formatYear(item.start_date), end: formatEducationEnd(item.end_date) })));
      } catch (cause) {
        if (active) setAccountError(cause instanceof Error ? cause.message : "Could not load your saved profile.");
      } finally { if (active) setAccountLoading(false); }
    }
    loadAccountProfile();
    return () => { active = false; };
  }, [setCertifications, setEducation, setEmail, setExperiences, setFirstName, setHeadline, setLanguages, setLastName, setLocation, setProfileCreated, setProfileProjects, setProjects, setSkills, setSocialLinks, setSummary, setWebsite]);


  const completion = useMemo(() => {
    const checks = [firstName, lastName, headline, email, location, summary, skills, experiences.length ? "yes" : "", education.length ? "yes" : ""];
    return Math.round((checks.filter((value) => value.trim().length > 0).length / checks.length) * 100);
  }, [firstName, lastName, headline, email, location, summary, skills, experiences, education]);

  function changed<T>(setter: (value: T) => void, value: T) {
    setter(value);
    setSaved(false);
    setValidationMessage("");
  }

  function updateExperience(id: string | number, key: Exclude<keyof Experience, "id">, value: string) {
    setExperiences((items) => items.map((item) => item.id === id ? { ...item, [key]: value } : item));
    setSaved(false);
  }

  function updateEducation(id: string | number, key: Exclude<keyof Education, "id">, value: string) {
    setEducation((items) => items.map((item) => item.id === id ? { ...item, [key]: value } : item));
    setSaved(false);
  }

  function addExperience() {
    setExperiences((items) => [...items, { id: Date.now(), role: "", company: "", location: "", start: "", end: "", description: "" }]);
    setSaved(false);
  }

  function addEducation() {
    setEducation((items) => [...items, { id: Date.now(), school: "", degree: "", field: "", start: "", end: "" }]);
    setSaved(false);
  }

  function addProfileProject() {
    setProfileProjects((items) => [...items, { id: Date.now(), title: "", description: "", projectUrl: "", technologies: "" }]);
    setSaved(false);
  }

  function updateProfileProject(id: string | number, key: Exclude<keyof ProfileProject, "id">, value: string) {
    setProfileProjects((items) => items.map((item) => item.id === id ? { ...item, [key]: value } : item));
    setSaved(false);
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Master career profile</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">Your story, all in one place.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Add your career information once. You’ll be able to reuse selected details across resumes and your website.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><span className="h-2 w-2 rounded-full bg-amber-400" /> Private by default</div>
      </div>

      {accountLoading && <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Checking your account profile…</div>}
      {accountError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{accountError}</div>}
      {!accountMode && <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-amber-700" />
        <div><p className="text-xs font-bold text-amber-900">Preview editor</p><p className="mt-1 text-[11px] leading-5 text-amber-800">This is a sample profile for the public demo. Your edits are saved only in this browser using local storage; no account or shared database is involved.</p></div>
      </div>}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        <form onSubmit={async (event) => {
          event.preventDefault();
          const hasName = Boolean(firstName.trim() && lastName.trim());
          const hasCareerEntry = experiences.some((item) => item.role.trim() || item.company.trim()) || education.some((item) => item.school.trim() || item.degree.trim());
          const hasSkills = Boolean(skills.trim());
          if (!hasName || !headline.trim() || !hasCareerEntry || !hasSkills) {
            setValidationMessage("Add your name, professional headline, at least one education or experience entry, and skills.");
            setSaved(false); return;
          }
          setValidationMessage(""); setAccountError("");
          if (accountMode) {
            setSaving(true);
            try {
              const supabase = createClient();
              const { data: { user } } = await supabase.auth.getUser();
              if (!user) throw new Error("Your session has expired. Sign in again to save your profile.");
              const { error: saveError } = await supabase.rpc("save_master_profile", {
                p_profile: {
                  first_name: firstName.trim(), last_name: lastName.trim(), headline: headline.trim(),
                  email: email.trim(), location: location.trim(), website_url: website.trim(),
                  projects_text: profileProjects.map((item) => item.title.trim()).filter(Boolean).join("\n") || projects.trim(), summary: summary.trim(),
                  skills: skills.split(",").map((v) => v.trim()).filter(Boolean),
                  certifications: certifications.split(",").map((v) => v.trim()).filter(Boolean),
                  languages: languages.split(",").map((v) => v.trim()).filter(Boolean),
                  social_links: socialLinks.split(",").map((v) => v.trim()).filter(Boolean),
                },
                p_experiences: experiences.filter((item) => item.role.trim() || item.company.trim()).map((item, index) => ({
                  role: item.role, company: item.company, location: item.location,
                  start_date: item.start, end_date: item.end, description: item.description, sort_order: index,
                })),
                p_educations: education.filter((item) => item.school.trim() || item.degree.trim()).map((item, index) => ({
                  school: item.school, degree: item.degree, field: item.field,
                  start_date: item.start, end_date: item.end, sort_order: index,
                })),
                p_projects: profileProjects.filter((item) => item.title.trim()).map((item, index) => ({
                  title: item.title.trim(),
                  description: item.description.trim(),
                  project_url: item.projectUrl.trim(),
                  technologies: item.technologies.split(",").map((value) => value.trim()).filter(Boolean),
                  sort_order: index,
                })),
              });
              if (saveError) throw saveError;
              setExperiences((items) => items.map((item) => ({ ...item, start: formatMonthYear(item.start), end: formatExperienceEnd(item.end) })));
              setEducation((items) => items.map((item) => ({ ...item, start: formatYear(item.start), end: formatEducationEnd(item.end) })));
            } catch (cause) {
              setAccountError(cause instanceof Error ? cause.message : "Could not save your profile.");
              setSaving(false); return;
            }
            setSaving(false);
          }
          setProfileCreated(true); setSaved(true);
        }} className="space-y-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4"><span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700"><UserRound size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Personal information</h2><p className="mt-0.5 text-[10px] text-slate-500">How people can identify and contact you.</p></div></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={labelClass}>First name<input className={fieldClass} value={firstName} onChange={(e) => changed(setFirstName,e.target.value)} placeholder="e.g. Jordan" /></label>
              <label className={labelClass}>Last name<input className={fieldClass} value={lastName} onChange={(e) => changed(setLastName,e.target.value)} placeholder="e.g. Lee" /></label>
              <label className={labelClass + " sm:col-span-2"}>Professional headline<input className={fieldClass} value={headline} onChange={(e) => changed(setHeadline,e.target.value)} placeholder="e.g. Software Engineering Student | Frontend Developer" /></label>
              <label className={labelClass}>Email address<input type="email" className={fieldClass} value={email} onChange={(e) => changed(setEmail,e.target.value)} placeholder="you@example.com" /></label>
              <label className={labelClass}>Location<input className={fieldClass} value={location} onChange={(e) => changed(setLocation,e.target.value)} placeholder="City, Country" /></label>
              <label className={labelClass + " sm:col-span-2"}>Website or LinkedIn URL <span className="font-normal text-slate-400">(optional)</span><input type="url" className={fieldClass} value={website} onChange={(e) => changed(setWebsite,e.target.value)} placeholder="https://..." /></label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-700"><Sparkles size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Professional summary</h2><p className="mt-0.5 text-[10px] text-slate-500">A short introduction to your experience and direction.</p></div></div>
            <textarea className={fieldClass + " mt-5 min-h-32 resize-y leading-6"} value={summary} maxLength={600} onChange={(e) => changed(setSummary,e.target.value)} placeholder="Write a concise introduction about your background, strengths, and the work you want to do..." />
            <div className="mt-2 flex justify-between text-[10px] text-slate-400"><span>Tip: focus on what you do, what you know, and what you want to contribute.</span><span>{summary.length}/600</span></div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><BriefcaseBusiness size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Work experience</h2><p className="mt-0.5 text-[10px] text-slate-500">Your roles, responsibilities, and achievements.</p></div></div><button type="button" onClick={addExperience} className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700"><CirclePlus size={13} className="mr-1.5"/> Add role</button></div>
            {experiences.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-7 text-center"><p className="text-xs font-semibold text-slate-600">No experience added yet</p><p className="mt-1 text-[10px] text-slate-400">Include internships, part-time work, freelance projects, or relevant roles.</p></div> : <div className="mt-5 space-y-5">{experiences.map((item,index)=><div key={item.id} className="rounded-xl border border-slate-100 p-4"><div className="mb-4 flex items-center justify-between"><p className="text-[11px] font-bold text-slate-700">Position {index+1}</p><button type="button" aria-label="Remove experience" onClick={()=>{setExperiences((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14}/></button></div><div className="grid gap-3 sm:grid-cols-2"><label className={labelClass}>Job title<input className={fieldClass} value={item.role} onChange={(e)=>updateExperience(item.id,"role",e.target.value)} placeholder="Job title"/></label><label className={labelClass}>Company<input className={fieldClass} value={item.company} onChange={(e)=>updateExperience(item.id,"company",e.target.value)} placeholder="Company name"/></label><label className={labelClass}>Location<input className={fieldClass} value={item.location} onChange={(e)=>updateExperience(item.id,"location",e.target.value)} placeholder="City or Remote"/></label><div className="grid grid-cols-2 gap-2"><label className={labelClass}>Start date<input className={fieldClass} value={item.start} onChange={(e)=>updateExperience(item.id,"start",e.target.value)} placeholder="MM/YYYY"/></label><label className={labelClass}>End date<input className={fieldClass} value={item.end} onChange={(e)=>updateExperience(item.id,"end",e.target.value)} placeholder="Present"/></label></div><label className={labelClass + " sm:col-span-2"}>Description and achievements<textarea className={fieldClass+" min-h-24 resize-y"} value={item.description} onChange={(e)=>updateExperience(item.id,"description",e.target.value)} placeholder="Describe your responsibilities and measurable impact..."/></label></div></div>)}</div>}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-700"><GraduationCap size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Education</h2><p className="mt-0.5 text-[10px] text-slate-500">Degrees, institutions, and academic achievements.</p></div></div><button type="button" onClick={addEducation} className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700"><CirclePlus size={13} className="mr-1.5"/> Add education</button></div>
            {education.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-7 text-center"><p className="text-xs font-semibold text-slate-600">No education added yet</p><p className="mt-1 text-[10px] text-slate-400">Add your university, college, training, or relevant education.</p></div> : <div className="mt-5 space-y-4">{education.map((item,index)=><div key={item.id} className="rounded-xl border border-slate-100 p-4"><div className="mb-4 flex items-center justify-between"><p className="text-[11px] font-bold text-slate-700">Education {index+1}</p><button type="button" aria-label="Remove education" onClick={()=>{setEducation((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14}/></button></div><div className="grid gap-3 sm:grid-cols-2"><label className={labelClass}>Institution<input className={fieldClass} value={item.school} onChange={(e)=>updateEducation(item.id,"school",e.target.value)} placeholder="University or school"/></label><label className={labelClass}>Degree or qualification<input className={fieldClass} value={item.degree} onChange={(e)=>updateEducation(item.id,"degree",e.target.value)} placeholder="Bachelor's degree"/></label><label className={labelClass}>Field of study<input className={fieldClass} value={item.field} onChange={(e)=>updateEducation(item.id,"field",e.target.value)} placeholder="Software Engineering"/></label><div className="grid grid-cols-2 gap-2"><label className={labelClass}>Start year<input className={fieldClass} value={item.start} onChange={(e)=>updateEducation(item.id,"start",e.target.value)} placeholder="2023"/></label><label className={labelClass}>End year<input className={fieldClass} value={item.end} onChange={(e)=>updateEducation(item.id,"end",e.target.value)} placeholder="2027"/></label></div></div></div>)}</div>}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-700"><Sparkles size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">Skills</h2><p className="mt-0.5 text-[10px] text-slate-500">Add technical and professional skills, separated by commas.</p></div></div>
            <textarea className={fieldClass+" mt-5 min-h-24 resize-y"} value={skills} onChange={(e)=>changed(setSkills,e.target.value)} placeholder="JavaScript, React, communication, project management..." />
            <p className="mt-2 text-[10px] text-slate-400">You’ll be able to organize skills into groups and select which ones appear on each resume.</p>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-sm font-bold text-[#142D52]">Projects</h2><p className="mt-1 text-[10px] text-slate-500">Add project details once and reuse them in resumes and your portfolio.</p></div>
              <button type="button" onClick={addProfileProject} className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700"><CirclePlus size={13} className="mr-1.5"/> Add project</button>
            </div>
            {profileProjects.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-[11px] text-slate-400">No projects added yet.</p> : <div className="mt-4 space-y-4">
              {profileProjects.map((item,index)=><div key={item.id} className="rounded-xl border border-slate-100 p-4">
                <div className="mb-3 flex items-center justify-between"><p className="text-[11px] font-bold text-slate-700">Project {index+1}</p><button type="button" aria-label="Remove project" onClick={()=>{setProfileProjects((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14}/></button></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={labelClass}>Project name<input className={fieldClass} value={item.title} onChange={(e)=>updateProfileProject(item.id,"title",e.target.value)} placeholder="Project name"/></label>
                  <label className={labelClass}>Project URL<input type="url" className={fieldClass} value={item.projectUrl} onChange={(e)=>updateProfileProject(item.id,"projectUrl",e.target.value)} placeholder="https://..."/></label>
                  <label className={labelClass+" sm:col-span-2"}>Description<textarea className={fieldClass+" min-h-20 resize-y"} value={item.description} onChange={(e)=>updateProfileProject(item.id,"description",e.target.value)} placeholder="What did you build? What was your contribution?"/></label>
                  <label className={labelClass+" sm:col-span-2"}>Technologies<input className={fieldClass} value={item.technologies} onChange={(e)=>updateProfileProject(item.id,"technologies",e.target.value)} placeholder="React, TypeScript, Supabase"/></label>
                </div>
              </div>)}
            </div>}
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-pink-50 text-pink-700"><BriefcaseBusiness size={17}/></span><div><h2 className="text-sm font-bold text-[#142D52]">More about you</h2><p className="mt-0.5 text-[10px] text-slate-500">Optional details you can complete whenever you are ready.</p></div></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              
              <label className={labelClass}>Certifications<input className={fieldClass} value={certifications} onChange={(e)=>changed(setCertifications,e.target.value)} placeholder="Certificates and credentials"/></label>
              <label className={labelClass}>Languages<input className={fieldClass} value={languages} onChange={(e)=>changed(setLanguages,e.target.value)} placeholder="English, Burmese, Thai..."/></label>
              <label className={labelClass}>Social links<input className={fieldClass} value={socialLinks} onChange={(e)=>changed(setSocialLinks,e.target.value)} placeholder="LinkedIn, GitHub, personal site"/></label>
            </div>
          </section>

          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="text-[11px] text-slate-500">{saved ? <span className="inline-flex items-center font-semibold text-emerald-700"><CheckCircle2 size={14} className="mr-1.5"/> {accountMode ? "Profile saved to your account." : "Profile saved in this browser."} Resumes and Website are now unlocked.</span> : "Your profile is private until you choose to publish it."}</div>
            <div className="flex flex-col items-start gap-2 sm:items-end">{validationMessage && <p role="alert" className="max-w-md text-[10px] font-semibold text-rose-700">{validationMessage}</p>}<button type="submit" disabled={saving || accountLoading} className="inline-flex items-center disabled:opacity-60 rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"><Save size={14} className="mr-2"/> {saving ? "Saving…" : profileCreated ? "Save profile" : "Save and unlock workspace"}</button></div>
          </div>
        </form>

        <aside className="space-y-4 xl:sticky xl:top-28">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between"><h2 className="text-xs font-bold text-[#142D52]">Profile completeness</h2><span className="text-sm font-bold text-blue-700">{completion}%</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{width: completion+"%"}}/></div>
            <p className="mt-3 text-[10px] leading-5 text-slate-500">A complete profile gives you more useful content to choose from when creating resumes.</p>
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              {[["Personal details",Boolean(firstName&&lastName&&headline)],["Contact information",Boolean(email&&location)],["Professional summary",Boolean(summary)],["Work experience",experiences.length>0],["Education",education.length>0],["Skills",Boolean(skills)]].map(([label,done])=><div key={String(label)} className="flex items-center gap-2 text-[10px]"><CheckCircle2 size={14} className={done?"text-emerald-500":"text-slate-300"}/><span className={done?"font-semibold text-slate-700":"text-slate-500"}>{String(label)}</span></div>)}
            </div>
          </div>
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
            <div className="flex items-center gap-2 text-blue-700"><Sparkles size={15}/><p className="text-xs font-bold">Make every detail count</p></div>
            <p className="mt-3 text-[11px] leading-5 text-slate-600">Use clear role titles and describe outcomes, not only responsibilities. Add numbers only when they reflect your real results.</p>
            <LinkHint />
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <p className="text-xs font-bold text-[#142D52]">Your information stays yours</p>
            <p className="mt-2 text-[10px] leading-5 text-slate-500">When privacy controls are connected, you’ll choose what stays private and what appears on each resume or public page.</p>
            <span className="mt-3 inline-flex items-center text-[10px] font-bold text-slate-400">Privacy controls · Planned</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function LinkHint() {
  return <Link href="/dashboard/assistant?from=profile" className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-blue-700">Open AI career assistant <ArrowUpRight size={12}/></Link>;
}
