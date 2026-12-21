/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { ArrowUpRight, Check, Copy, Eye, FileText, Plus, Trash2, X, LockKeyhole } from "lucide-react";

type Resume = { id: string | number; slug?: string | null; isPublic?: boolean; name: string; role: string; purpose: string; template: string; sections: string[]; updated: string; profileSnapshot?: { name: string; headline: string; summary: string; skills: string }; document?: any };
const resumeSectionOptions = [
  { label: "Professional summary", keys: ["Professional summary", "Profile"] },
  { label: "Experience", keys: ["Experience", "Work experience"] },
  { label: "Education", keys: ["Education"] },
  { label: "Skills", keys: ["Skills"] },
  { label: "Projects", keys: ["Projects"] },
];
const templates = [
  { name: "Professional", desc: "A trusted, structured format for any career stage.", accent: "#243b53", style: "classic" },
  { name: "Modern", desc: "A contemporary layout with clear visual hierarchy.", accent: "#527b9b", style: "modern" },
  { name: "Minimal", desc: "Quiet typography and generous whitespace.", accent: "#777777", style: "minimal" },
  { name: "Executive", desc: "A refined two-column design for experienced roles.", accent: "#8b6b45", style: "executive" },
];
function makePublicResumeDocument(document: Record<string, any> = {}) {
  const sections: string[] = Array.isArray(document.sections) ? document.sections : [];
  const includes = (...names: string[]) => names.some((name) => sections.includes(name));
  const profile = document.profile ?? {};
  const snapshot = document.profileSnapshot ?? {};
  return {
    sections,
    profile: {
      first_name: profile.first_name ?? "",
      last_name: profile.last_name ?? "",
      headline: profile.headline ?? snapshot.headline ?? "",
      email: profile.email ?? "",
      location: profile.location ?? "",
      website_url: profile.website_url ?? "",
      summary: includes("Professional summary", "Profile") ? profile.summary ?? snapshot.summary ?? "" : "",
      skills: includes("Skills") ? Array.isArray(profile.skills) ? profile.skills : [] : [],
    },
    profileSnapshot: {
      name: snapshot.name ?? "",
      headline: snapshot.headline ?? "",
      summary: includes("Professional summary", "Profile") ? snapshot.summary ?? "" : "",
      skills: includes("Skills") ? snapshot.skills ?? "" : "",
    },
    experiences: includes("Experience", "Work experience") ? (document.experiences ?? []).map((item: any) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
    education: includes("Education") ? (document.education ?? []).map((item: any) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "" })) : [],
    projects: includes("Projects") ? (document.projects ?? []).map((item: any) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "" })) : [],
  };
}

function makeResumeDocument(profile: any, work: any[] = [], study: any[] = [], projects: any[] = [], sections: string[] = []) {
  return {
    sections,
    profile: {
      first_name: profile?.first_name ?? "",
      last_name: profile?.last_name ?? "",
      headline: profile?.headline ?? "",
      email: profile?.email ?? "",
      location: profile?.location ?? "",
      website_url: profile?.website_url ?? "",
      summary: profile?.summary ?? "",
      skills: Array.isArray(profile?.skills) ? profile.skills : [],
    },
    experiences: work.map((item) => ({
      role: item.role ?? "", company: item.company ?? "", location: item.location ?? "",
      start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "",
    })),
    education: study.map((item) => ({
      school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "",
      start_date: item.start_date ?? "", end_date: item.end_date ?? "",
    })),
    projects: projects.map((item) => ({
      title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "",
    })),
  };
}

function ResumeSheet({ template = "Professional", large = false }: { template?: string; large?: boolean }) {
  const t = templates.find((item) => item.name === template) ?? templates[0];
  const two = t.style === "executive";
  return <div className={`mx-auto aspect-[.707] w-full overflow-hidden border border-[#d7d7d7] bg-white p-[8%] text-left text-[#252525] shadow-sm ${large ? "max-w-[340px]" : "max-w-[190px]"}`}>
    <div className={two ? "grid h-full grid-cols-[32%_1fr] gap-[7%]" : "h-full"}>
      {two && <div className="bg-[#f1f0ed] p-2"><div className="h-2 w-2 rounded-full" style={{background:t.accent}}/><div className="mt-5 h-1 w-full bg-[#aaa]"/><div className="mt-2 h-1 w-4/5 bg-[#ccc]"/><div className="mt-7 h-1 w-full bg-[#aaa]"/></div>}
      <div><div className="h-3 w-24" style={{background:t.accent}}/><div className="mt-2 h-1 w-16 bg-[#aaa]"/><div className="mt-5 h-px w-full" style={{background:t.accent}}/>{["PROFILE","EXPERIENCE","EDUCATION","SKILLS","PROJECTS"].map((section)=><div key={section} className="mt-4"><div className="text-[5px] font-bold tracking-[.16em]" style={{color:t.accent}}>{section}</div><div className="mt-1.5 h-1 w-full bg-[#dedede]"/><div className="mt-1 h-1 w-11/12 bg-[#e7e7e7]"/><div className="mt-1 h-1 w-3/4 bg-[#e7e7e7]"/></div>)}</div>
    </div>
  </div>;
}


function ResumeContentPreview({ resume }: { resume?: Resume }) {
  if (!resume) return <div className="bg-white p-6 text-sm text-slate-500">Resume not found.</div>;
  const document: Record<string, any> = resume.document ?? {};
  const profile: Record<string, any> = document.profile ?? {};
  const snapshot: Record<string, any> = resume.profileSnapshot ?? {};
  const experiences = Array.isArray(document.experiences) ? document.experiences : [];
  const education = Array.isArray(document.education) ? document.education : [];
  const projects = Array.isArray(document.projects) ? document.projects : [];
  const selectedSections: string[] = Array.isArray(resume.sections) ? resume.sections : [];
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || snapshot.name || resume.name;
  return <article className={`resume-document resume-template-${(resume.template || "Professional").toLowerCase()} mx-auto min-h-[520px] max-w-[420px] bg-white p-7 text-slate-800 shadow-sm`}>
    <header className="border-b-2 border-slate-800 pb-4"><h3 className="text-2xl font-bold">{fullName}</h3><p className="mt-1 text-xs font-semibold text-slate-600">{profile.headline || snapshot.headline || resume.role}</p><p className="mt-2 text-[9px] text-slate-500">{profile.email} {profile.location ? " · "+profile.location : ""}</p></header>
    {(selectedSections.includes("Professional summary") || selectedSections.includes("Profile")) && (profile.summary || snapshot.summary) && <section className="mt-5"><h4 className="text-[9px] font-black uppercase tracking-widest">Profile</h4><p className="mt-2 whitespace-pre-line text-[10px] leading-5">{profile.summary || snapshot.summary}</p></section>}
    {selectedSections.some((section) => ["Experience","Work experience"].includes(section)) && experiences.length>0 && <section className="mt-5"><h4 className="text-[9px] font-black uppercase tracking-widest">Experience</h4>{experiences.map((item:any,index:number)=><div key={item.id??index} className="mt-3"><p className="text-[10px] font-bold">{item.role}</p><p className="text-[9px] text-slate-500">{item.company} · {item.start_date} – {item.end_date}</p><p className="mt-1 whitespace-pre-line text-[9px] leading-4">{item.description}</p></div>)}</section>}
    {selectedSections.includes("Education") && education.length>0 && <section className="mt-5"><h4 className="text-[9px] font-black uppercase tracking-widest">Education</h4>{education.map((item:any,index:number)=><div key={item.id??index} className="mt-2"><p className="text-[10px] font-bold">{item.school}</p><p className="text-[9px] text-slate-500">{item.degree} · {item.field}</p></div>)}</section>}
    {selectedSections.includes("Skills") && Array.isArray(profile.skills)&&profile.skills.length>0 && <section className="mt-5"><h4 className="text-[9px] font-black uppercase tracking-widest">Skills</h4><p className="mt-2 text-[9px] leading-4">{profile.skills.join(" · ")}</p></section>}
    {selectedSections.includes("Projects") && projects.length>0 && <section className="mt-5"><h4 className="text-[9px] font-black uppercase tracking-widest">Projects</h4>{projects.map((item:any,index:number)=><div key={item.id??index} className="mt-2"><p className="text-[10px] font-bold">{item.title}</p><p className="text-[9px] leading-4">{item.description}</p></div>)}</section>}
  </article>;
}

export default function ResumeManager() {
  const [accountMode, setAccountMode] = useState(false);
  const [profileCreated] = useProfileStatus();
  const [firstName] = useDemoState("nexfolio-demo-first-name", "Alex", !accountMode);
  const [lastName] = useDemoState("nexfolio-demo-last-name", "Morgan", !accountMode);
  const [headline] = useDemoState("nexfolio-demo-headline", "Software Engineering Student | Full-stack Developer", !accountMode);
  const [summary] = useDemoState("nexfolio-demo-summary", "", !accountMode);
  const [skills] = useDemoState("nexfolio-demo-skills", "", !accountMode);
  const [resumes, setResumes] = useDemoState<Resume[]>("nexfolio-demo-resumes", [
    { id: 101, name: "Software Engineer", role: "Junior Software Engineer", purpose: "Job application", template: "Professional", sections: ["Professional summary","Work experience","Education","Skills","Projects"], updated: "Sample" },
    { id: 102, name: "Internship Resume", role: "Software Engineering Intern", purpose: "Internship", template: "Modern", sections: ["Professional summary","Education","Skills","Projects"], updated: "Sample" },
  ]);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState("");
  const [creating, setCreating] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string | number | null>(null);
  const [editingContent, setEditingContent] = useState(false);
  const [draftSections, setDraftSections] = useState<string[]>([]);
  const [draftSummary, setDraftSummary] = useState("");
  const [draftSkills, setDraftSkills] = useState("");
  const [draftExperiences, setDraftExperiences] = useState<any[]>([]);
  const [draftEducation, setDraftEducation] = useState<any[]>([]);
  const [draftProjects, setDraftProjects] = useState<any[]>([]);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const requestedTemplate = new URLSearchParams(window.location.search).get("template");
    const requested = templates.find((item) => item.name.toLowerCase() === requestedTemplate?.toLowerCase());
    if (requested) {
      setCreating(true);
      setPreview(requested.name);
      window.history.replaceState({}, "", window.location.pathname);
    }
    let active = true;
    async function loadSavedResumes() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { setAccountLoading(false); return; }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) { setAccountLoading(false); return; }
        setAccountMode(true);
        setResumes([]);
        const { data, error } = await supabase.from("resumes").select("*").eq("user_id", user.id).order("updated_at", { ascending: false });
        if (error) throw error;
        if (!active) return;
        setResumes((data ?? []).map((row: any) => ({
          id: row.id, slug: row.slug, isPublic: Boolean(row.is_public), name: row.name, role: row.target_role ?? "", purpose: row.purpose ?? "",
          template: row.template ?? "Professional", sections: row.content?.sections ?? [],
          updated: row.updated_at ? new Date(row.updated_at).toLocaleDateString() : "Saved",
          profileSnapshot: row.content?.profileSnapshot, document: row.content,
        })));
      } catch (cause) {
        if (active) setAccountError(cause instanceof Error ? cause.message : "Could not load your saved resumes.");
      } finally { if (active) setAccountLoading(false); }
    }
    loadSavedResumes();
    return () => { active = false; };
  }, [setResumes]);



  async function createResume(template: string) {
    let role = headline || "New role";
    let snapshot = { name: (firstName + " " + lastName).trim(), headline, summary, skills };
    const resume: Resume = { id: Date.now(), name: (firstName + " " + lastName + " — " + template).trim(), role, purpose: "Tailored application", template, sections: ["Professional summary","Experience","Education","Skills","Projects"], updated: "Just now", profileSnapshot: snapshot };
    if (accountMode) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const [{ data: profile, error: profileError }, { data: work, error: workError }, { data: study, error: studyError }, { data: projects, error: projectsError }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
        ]);
        if (profileError) throw profileError;
        if (workError) throw workError;
        if (studyError) throw studyError;
        if (projectsError) throw projectsError;
        snapshot = { name: [profile?.first_name, profile?.last_name].filter(Boolean).join(" "), headline: profile?.headline ?? "", summary: profile?.summary ?? "", skills: Array.isArray(profile?.skills) ? profile.skills.join(", ") : "" };
        role = snapshot.headline || "New role";
        resume.name = (snapshot.name + " — " + template).trim(); resume.role = role; resume.profileSnapshot = snapshot;
        const content = { ...makeResumeDocument(profile, work ?? [], study ?? [], projects ?? [], resume.sections), profileSnapshot: snapshot };
        const { data, error } = await supabase.from("resumes").insert({
          user_id: user.id, name: resume.name, target_role: role, purpose: resume.purpose,
          template, content, is_public: false,
        }).select("*").single();
        if (error) throw error;
        resume.id = data.id;
        resume.document = content;
        resume.updated = new Date(data.updated_at).toLocaleDateString();
      } catch (cause) {
        setAccountError(cause instanceof Error ? cause.message : "Could not save this resume.");
        return;
      }
    }
    setResumes((items) => [resume, ...items]);
    setCreating(false); setPreview(null); setSelectedResumeId(null);
    setNotice(accountMode ? "Resume saved to your account as an independent profile snapshot." : "Your demo resume has been created in this browser.");
  }

  function beginResumeContentEdit(resume: Resume) {
    const document = resume.document ?? {};
    const profile = document.profile ?? {};
    setSelectedResumeId(resume.id);
    setDraftSections(Array.isArray(resume.sections) ? resume.sections : []);
    setPreview(resume.template);
    setDraftSummary(profile.summary ?? resume.profileSnapshot?.summary ?? "");
    setDraftSkills(Array.isArray(profile.skills) ? profile.skills.join(", ") : resume.profileSnapshot?.skills ?? "");
    setDraftExperiences(Array.isArray(document.experiences) ? document.experiences.map((item: any) => ({ ...item })) : []);
    setDraftEducation(Array.isArray(document.education) ? document.education.map((item: any) => ({ ...item })) : []);
    setDraftProjects(Array.isArray(document.projects) ? document.projects.map((item: any) => ({ ...item })) : []);
    setEditingContent(true);
  }

  async function saveResumeContent() {
    const selected = resumes.find((item) => item.id === selectedResumeId);
    if (!selected) return;
    const currentDocument = selected.document ?? {};
    const currentProfile = currentDocument.profile ?? {};
    const nextSkills = draftSkills.split(",").map((skill) => skill.trim()).filter(Boolean);
    const nextSnapshot = { ...(selected.profileSnapshot ?? { name: selected.name, headline: selected.role, summary: "", skills: "" }), summary: draftSummary, skills: draftSkills };
    const nextDocument = {
      ...currentDocument,
      sections: draftSections,
      profile: {
        first_name: currentProfile.first_name ?? "",
        last_name: currentProfile.last_name ?? "",
        headline: currentProfile.headline ?? "",
        email: currentProfile.email ?? "",
        location: currentProfile.location ?? "",
        website_url: currentProfile.website_url ?? "",
        summary: draftSummary,
        skills: nextSkills,
      },
      experiences: draftExperiences.map((item) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })),
      education: draftEducation.map((item) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "" })),
      projects: draftProjects.map((item) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "" })),
      profileSnapshot: nextSnapshot,
    };
    if (accountMode) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const { error } = await supabase.from("resumes").update({ content: nextDocument, ...(selected.isPublic ? { public_content: makePublicResumeDocument(nextDocument) } : {}) }).eq("id", selected.id).eq("user_id", user.id);
        if (error) throw error;
      } catch (cause) {
        setAccountError(cause instanceof Error ? cause.message : "Could not save resume content.");
        return;
      }
    }
    setResumes((items) => items.map((item) => item.id === selected.id ? { ...item, sections: draftSections, profileSnapshot: nextSnapshot, document: nextDocument, updated: "Just now" } : item));
    setEditingContent(false);
    setNotice("Your tailored content and section choices have been saved to this resume only.");
  }

  async function duplicateResume(resume: Resume) {
    const duplicate: Resume = {
      ...resume,
      id: Date.now(),
      slug: null,
      isPublic: false,
      name: (resume.name.trim() || "Untitled resume") + " (Copy)",
      sections: [...resume.sections],
      document: resume.document ? JSON.parse(JSON.stringify(resume.document)) : undefined,
      updated: "Just now",
    };
    if (accountMode) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const { data, error } = await supabase.from("resumes").insert({
          user_id: user.id,
          name: duplicate.name,
          target_role: duplicate.role,
          purpose: duplicate.purpose,
          template: duplicate.template,
          content: duplicate.document ?? { sections: duplicate.sections },
          is_public: false,
        }).select("*").single();
        if (error) throw error;
        duplicate.id = data.id;
        duplicate.updated = data.updated_at ? new Date(data.updated_at).toLocaleDateString() : "Saved";
      } catch (cause) {
        setAccountError(cause instanceof Error ? cause.message : "Could not duplicate this resume.");
        return;
      }
    }
    setResumes((items) => [duplicate, ...items]);
    setNotice("A private copy was created. Your original resume was not changed.");
  }

  async function updateFromProfile(id: string | number) {
    let snapshot = { name: (firstName + " " + lastName).trim(), headline, summary, skills };
    let refreshedDocument: any = undefined;
    if (accountMode) {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const [
          { data: profile, error: profileError },
          { data: work, error: workError },
          { data: study, error: studyError },
          { data: projects, error: projectsError },
        ] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
        ]);
        if (profileError) throw profileError;
        if (workError) throw workError;
        if (studyError) throw studyError;
        if (projectsError) throw projectsError;
        if (!profile) throw new Error("Create your master profile before refreshing this resume.");
        snapshot = { name: [profile.first_name, profile.last_name].filter(Boolean).join(" "), headline: profile.headline ?? "", summary: profile.summary ?? "", skills: Array.isArray(profile.skills) ? profile.skills.join(", ") : "" };
        const current = resumes.find((item) => item.id === id);
        const content = { ...makeResumeDocument(profile, work ?? [], study ?? [], projects ?? [], current?.sections ?? []), profileSnapshot: snapshot };
        refreshedDocument = content;
        const selectedResume = resumes.find((item) => item.id === id);
        const { error } = await supabase.from("resumes").update({ content, ...(selectedResume?.isPublic ? { public_content: makePublicResumeDocument(content) } : {}) }).eq("id", id).eq("user_id", user.id);
        if (error) throw error;
      } catch (cause) {
        setAccountError(cause instanceof Error ? cause.message : "Could not update this resume.");
        return;
      }
    }
    setResumes((items) => items.map((item) => item.id === id ? { ...item, profileSnapshot: snapshot, document: refreshedDocument ?? { ...(item.document ?? {}), profileSnapshot: snapshot }, updated: "Profile updated just now" } : item));
    setNotice("Selected resume refreshed from your master profile. Its template and independent settings were preserved.");
  }

  async function updateResume(id: string | number, changes: Partial<Resume>) {
    const original = resumes.find((item) => item.id === id);
    setResumes((items) => items.map((item) => item.id === id ? { ...item, ...changes, updated: "Just now" } : item));
    if (!accountMode) return;
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const update: Record<string, unknown> = {};
      if (changes.name !== undefined) update.name = changes.name;
      if (changes.role !== undefined) update.target_role = changes.role;
      if (changes.template !== undefined) update.template = changes.template;
      if (changes.document !== undefined) {
        update.content = changes.document;
        if (original?.isPublic) update.public_content = makePublicResumeDocument(changes.document);
      }
      const { error } = await supabase.from("resumes").update(update).eq("id", id).eq("user_id", user.id);
      if (error) throw error;
    } catch (cause) {
      if (original) setResumes((items) => items.map((item) => item.id === id ? original : item));
      setAccountError(cause instanceof Error ? cause.message : "Could not save this change.");
    }
  }


  async function toggleResumePublication(resume: Resume) {
    if (!accountMode) { setAccountError("Public sharing is available after connecting your account."); return; }
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const slug = resume.slug || (resume.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "-" + crypto.randomUUID().slice(0, 8));
      const nextPublic = !resume.isPublic;
      const publicContent = nextPublic ? makePublicResumeDocument(resume.document ?? {}) : null;
      const { error } = await supabase.from("resumes").update({ slug, is_public: nextPublic, public_content: publicContent }).eq("id", resume.id).eq("user_id", user.id);
      if (error) throw error;
      setResumes((items) => items.map((item) => item.id === resume.id ? { ...item, slug, isPublic: nextPublic } : item));
      setNotice(nextPublic ? "Resume published. Anyone with its link can view this snapshot." : "Resume unpublished. Its public link no longer displays the resume.");
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : "Could not update sharing settings.");
    }
  }

  async function deleteResume(id: string | number) {
    const original = resumes.find((item) => item.id === id);
    setResumes((items) => items.filter((item) => item.id !== id));
    if (!accountMode) return;
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const { error, count } = await supabase.from("resumes").delete({ count: "exact" }).eq("id", id).eq("user_id", user.id);
      if (error) throw error;
      if (count === 0) throw new Error("This resume could not be found or is no longer available to your account.");
    } catch (cause) {
      if (original) setResumes((items) => items.some((item) => item.id === id) ? items : [original, ...items]);
      setAccountError(cause instanceof Error ? cause.message : "Could not delete this resume.");
    }
  }

  if (accountLoading) return <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs text-blue-800">Loading your saved resumes…</div>;
  if (!profileCreated) return <div className="mx-auto max-w-2xl rounded-2xl border-2 border-[#171717] bg-white p-7 text-center shadow-[4px_4px_0_#171717]"><span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border-2 border-[#171717] bg-[#F7D96B]"><LockKeyhole size={21}/></span><h1 className="nx-display mt-4 text-3xl">Your resumes are next.</h1><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Complete the essential details in your master profile first. Then you can create multiple tailored resumes from it.</p><Link href="/dashboard/profile" className="nx-button mt-5">Complete your profile <ArrowUpRight size={14}/></Link></div>;

  return <div className="space-y-7">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-black uppercase tracking-[.16em] text-[#8a5d8f]">Resume studio</p><h1 className="nx-display mt-2 text-4xl">Your resumes<span className="text-[#e85e9e]">.</span></h1><p className="mt-2 text-sm text-slate-600">Keep a tailored resume for every opportunity. Each one stays independent from your master profile.</p></div><div className="flex flex-wrap gap-2"><Link href="/dashboard/assistant?from=resumes" className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2.5 text-xs font-black"><Eye size={14}/> AI career assistant</Link><button onClick={()=>{setCreating(true);setNotice("");}} className="nx-button shrink-0"><Plus size={15}/> Create a resume</button></div></header>
    {accountError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">{accountError}</p>}
    {notice && <p role="status" className="rounded-xl border-2 border-[#171717] bg-[#E7F3E4] px-4 py-3 text-xs font-semibold">{notice}</p>}
    <section><div className="mb-4 flex items-center justify-between"><h2 className="nx-display text-2xl">Saved resumes</h2><span className="text-xs font-semibold text-slate-500">{resumes.length} saved</span></div>{resumes.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{resumes.map((resume)=><article key={resume.id} className="overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[3px_3px_0_#171717]"><button onClick={()=>{setSelectedResumeId(resume.id);setPreview(resume.template);}} className="block w-full bg-[#f2ecdf] p-5"><ResumeSheet template={resume.template}/><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-black"><Eye size={12}/> Preview {resume.template}</span></button><div className="space-y-2 p-4"><label className="block text-[10px] font-bold text-slate-500">Resume name<input key={`${resume.id}-${resume.name}`} aria-label="Resume name" defaultValue={resume.name} onBlur={(event)=>{if(event.currentTarget.value.trim()!==resume.name) updateResume(resume.id,{name:event.currentTarget.value.trim()});}} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold"/></label><label className="block text-[10px] font-bold text-slate-500">Target role<input key={`${resume.id}-${resume.role}`} aria-label="Target role" defaultValue={resume.role} onBlur={(event)=>{if(event.currentTarget.value.trim()!==resume.role) updateResume(resume.id,{role:event.currentTarget.value.trim()});}} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"/></label><label className="block text-[10px] font-bold text-slate-500">Template<select aria-label={`Template for ${resume.name}`} value={resume.template} onChange={(event)=>updateResume(resume.id,{template:event.target.value})} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs">{templates.map((template)=><option key={template.name} value={template.name}>{template.name}</option>)}</select></label><p className="text-[10px] text-slate-400">Updated {resume.updated || "recently"}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3"><div className="flex gap-3"><button onClick={()=>{setSelectedResumeId(resume.id);setPreview(resume.template);}} className="inline-flex items-center gap-1 text-xs font-black"><Eye size={13}/> Preview</button>{accountMode && <Link href={`/dashboard/resumes/${resume.id}/print`} target="_blank" className="text-[10px] font-black text-slate-700">Export PDF</Link>}<button onClick={()=>beginResumeContentEdit(resume)} className="text-[10px] font-black text-violet-700">Edit content</button><button onClick={()=>duplicateResume(resume)} className="inline-flex items-center gap-1 text-[10px] font-black text-slate-700"><Copy size={11}/> Duplicate</button><button onClick={()=>updateFromProfile(resume.id)} className="text-[10px] font-black text-blue-700">Update from Profile</button><button onClick={()=>toggleResumePublication(resume)} className="text-[10px] font-black text-emerald-700">{resume.isPublic ? "Unpublish" : "Publish"}</button>{resume.isPublic && resume.slug && <Link href={`/r/${resume.slug}`} target="_blank" className="text-[10px] font-black text-blue-700">Open public link</Link>}</div><button onClick={()=>deleteResume(resume.id)} aria-label={`Delete ${resume.name}`} className="text-slate-400 hover:text-red-600"><Trash2 size={14}/></button></div></div></article>)}</div> : <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-10 text-center"><FileText size={26} className="mx-auto text-slate-400"/><p className="mt-3 text-sm font-bold">No resumes yet</p><p className="mt-1 text-xs text-slate-500">Create your first tailored resume from a template.</p></div>}</section>
    {creating && <section className="rounded-2xl border-2 border-[#171717] bg-[#fffdf8] p-5 shadow-[4px_4px_0_#171717] sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.14em] text-[#8a5d8f]">New resume</p><h2 className="nx-display mt-1 text-2xl">Choose a template first.</h2><p className="mt-1 text-xs text-slate-600">Preview a design, then create a resume seeded with your master profile.</p></div><button onClick={()=>{setCreating(false);setPreview(null);setSelectedResumeId(null);}} aria-label="Close template selection" className="rounded-full p-2 hover:bg-slate-100"><X size={18}/></button></div><div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{templates.map((template)=><button key={template.name} onClick={()=>{setSelectedResumeId(null);setPreview(template.name);}} className="rounded-xl border-2 border-[#171717] bg-white p-3 text-left transition hover:-translate-y-1 hover:shadow-[3px_3px_0_#171717]"><div className="rounded-lg bg-[#f2ecdf] p-3"><ResumeSheet template={template.name}/></div><p className="mt-3 text-xs font-black">{template.name}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{template.desc}</p><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold"><Eye size={11}/> Preview</span></button>)}</div></section>}
    <section className="flex items-start gap-3 rounded-2xl border-2 border-[#171717] bg-[#E5F2FB] p-4"><FileText size={17} className="mt-0.5 shrink-0"/><div><p className="text-xs font-black">Your master profile stays separate</p><p className="mt-1 text-[11px] leading-5 text-slate-600">Profile edits never silently overwrite saved resumes. Use the profile as a starting point when creating a new resume; existing versions remain yours to tailor.</p></div></section>
    {preview && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4" role="dialog" aria-modal="true" aria-label={preview+" resume template preview"}><div className="my-auto w-full max-w-lg rounded-2xl border-2 border-[#171717] bg-white p-5 shadow-[5px_5px_0_#171717]"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-black">{preview} template</h2><p className="text-xs text-slate-500">A4 resume preview</p></div><button onClick={()=>{setPreview(null);setSelectedResumeId(null);setEditingContent(false);}} aria-label="Close preview"><X size={20}/></button></div><div className="max-h-[65vh] overflow-y-auto rounded-xl bg-[#f2ecdf] p-4">{editingContent ? <div className="space-y-4 rounded-xl bg-white p-4"><section className="border-b border-slate-200 pb-4"><h3 className="text-xs font-black text-slate-800">Sections in this resume</h3><p className="mt-1 text-[10px] text-slate-500">Choose what appears in the preview and exported document.</p><div className="mt-3 flex flex-wrap gap-2">{resumeSectionOptions.map(({label,keys})=><label key={label} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-700"><input type="checkbox" checked={keys.some((key)=>draftSections.includes(key))} onChange={(event)=>{const checked=event.target.checked;setDraftSections((current)=>checked?[...current.filter((key)=>!keys.includes(key)),keys[0]]:current.filter((key)=>!keys.includes(key)));}} className="h-3.5 w-3.5 rounded border-slate-300"/>{label}</label>)}</div></section><label className="block text-xs font-bold text-slate-700">Tailored professional summary<textarea value={draftSummary} onChange={(event)=>setDraftSummary(event.target.value)} rows={5} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal"/></label><label className="block text-xs font-bold text-slate-700">Skills (comma-separated)<input value={draftSkills} onChange={(event)=>setDraftSkills(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal"/></label>
          <section className="space-y-3 border-t border-slate-200 pt-4"><div className="flex items-center justify-between"><h3 className="text-sm font-black">Experience</h3><button type="button" onClick={()=>setDraftExperiences(items=>[...items,{role:"",company:"",location:"",start_date:"",end_date:"",description:""}])} className="text-xs font-bold text-blue-700">+ Add</button></div>{draftExperiences.map((item,index)=><div key={item.id??index} className="space-y-2 rounded-lg border border-slate-200 p-3"><div className="grid gap-2 sm:grid-cols-2"><input aria-label="Job title" placeholder="Job title" value={item.role??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,role:e.target.value}:x))} className="rounded-lg p-2 text-sm"/><input aria-label="Company" placeholder="Company" value={item.company??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,company:e.target.value}:x))} className="rounded-lg p-2 text-sm"/></div><div className="grid gap-2 sm:grid-cols-2"><input aria-label="Start date" placeholder="Start date" value={item.start_date??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,start_date:e.target.value}:x))} className="rounded-lg p-2 text-sm"/><input aria-label="End date" placeholder="End date" value={item.end_date??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,end_date:e.target.value}:x))} className="rounded-lg p-2 text-sm"/></div><textarea aria-label="Experience description" placeholder="What did you do?" rows={3} value={item.description??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,description:e.target.value}:x))} className="w-full rounded-lg p-2 text-sm"/><button type="button" onClick={()=>setDraftExperiences(items=>items.filter((_,i)=>i!==index))} className="text-xs font-bold text-red-600">Remove experience</button></div>)}</section>
          <section className="space-y-3 border-t border-slate-200 pt-4"><div className="flex items-center justify-between"><h3 className="text-sm font-black">Education</h3><button type="button" onClick={()=>setDraftEducation(items=>[...items,{school:"",degree:"",field:"",start_date:"",end_date:"",description:""}])} className="text-xs font-bold text-blue-700">+ Add</button></div>{draftEducation.map((item,index)=><div key={item.id??index} className="space-y-2 rounded-lg border border-slate-200 p-3"><input aria-label="School" placeholder="School / university" value={item.school??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,school:e.target.value}:x))} className="w-full rounded-lg p-2 text-sm"/><div className="grid gap-2 sm:grid-cols-2"><input aria-label="Degree" placeholder="Degree" value={item.degree??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,degree:e.target.value}:x))} className="rounded-lg p-2 text-sm"/><input aria-label="Field of study" placeholder="Field of study" value={item.field??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,field:e.target.value}:x))} className="rounded-lg p-2 text-sm"/></div><div className="grid gap-2 sm:grid-cols-2"><input aria-label="Education start date" placeholder="Start date" value={item.start_date??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,start_date:e.target.value}:x))} className="rounded-lg p-2 text-sm"/><input aria-label="Education end date" placeholder="End date" value={item.end_date??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,end_date:e.target.value}:x))} className="rounded-lg p-2 text-sm"/></div><button type="button" onClick={()=>setDraftEducation(items=>items.filter((_,i)=>i!==index))} className="text-xs font-bold text-red-600">Remove education</button></div>)}</section>
          <section className="space-y-3 border-t border-slate-200 pt-4"><div className="flex items-center justify-between"><h3 className="text-sm font-black">Projects</h3><button type="button" onClick={()=>setDraftProjects(items=>[...items,{title:"",description:"",project_url:""}])} className="text-xs font-bold text-blue-700">+ Add</button></div>{draftProjects.map((item,index)=><div key={item.id??index} className="space-y-2 rounded-lg border border-slate-200 p-3"><input aria-label="Project title" placeholder="Project title" value={item.title??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,title:e.target.value}:x))} className="w-full rounded-lg p-2 text-sm"/><textarea aria-label="Project description" placeholder="Project description" rows={3} value={item.description??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,description:e.target.value}:x))} className="w-full rounded-lg p-2 text-sm"/><input aria-label="Project URL" placeholder="Project URL" value={item.project_url??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,project_url:e.target.value}:x))} className="w-full rounded-lg p-2 text-sm"/><button type="button" onClick={()=>setDraftProjects(items=>items.filter((_,i)=>i!==index))} className="text-xs font-bold text-red-600">Remove project</button></div>)}</section>
          <p className="text-[10px] leading-5 text-slate-500">These edits apply only to this resume. Your master profile and other resumes will not change.</p></div> : selectedResumeId !== null && resumes.find((item)=>item.id===selectedResumeId)?.document ? <ResumeContentPreview resume={resumes.find((item)=>item.id===selectedResumeId)} /> : <ResumeSheet template={preview} large/>}</div><div className="mt-4 flex justify-end gap-2"><button onClick={()=>{setPreview(null);setSelectedResumeId(null);setEditingContent(false);}} className="rounded-full border-2 border-[#171717] px-4 py-2 text-xs font-bold">Close</button>{editingContent && <button onClick={saveResumeContent} className="nx-button !px-4 !py-2 text-xs">Save content</button>}{creating && <button onClick={()=>createResume(preview)} className="nx-button !px-4 !py-2 text-xs">Use this template <Check size={13}/></button>}</div></div></div>}
  </div>;
}
