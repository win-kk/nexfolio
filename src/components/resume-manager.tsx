/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { makePublicResumeDocument, type ResumeDocument as ResumeSnapshot } from "@/lib/resume-snapshot";
import { ArrowUpRight, Check, Copy, Eye, FileText, MoreHorizontal, Plus, Trash2, LockKeyhole } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ResumeDocument } from "@/components/resume-document";
import { demoResumeDocument } from "@/lib/demo-content";

type Resume = {
  id: string | number;
  slug?: string | null;
  isPublic?: boolean;
  name: string;
  role: string;
  purpose: string;
  template: string;
  sections: string[];
  updated: string;
  profileSnapshot?: { name: string; headline: string; summary: string; skills: string };
  document?: any;
};

const resumeSectionOptions = [
  { label: "Professional summary", keys: ["Professional summary", "Profile"] },
  { label: "Experience", keys: ["Experience", "Work experience"] },
  { label: "Education", keys: ["Education"] },
  { label: "Skills", keys: ["Skills"] },
  { label: "Projects", keys: ["Projects"] },
];
const templates = [
  { name: "Professional", desc: "A trusted, structured format for any career stage." },
  { name: "Modern", desc: "A contemporary layout with clear visual hierarchy." },
  { name: "Minimal", desc: "Quiet typography and generous whitespace." },
  { name: "Executive", desc: "A refined two-column design for experienced roles." },
];
function makeResumeDocument(profile: any, work: any[] = [], study: any[] = [], projects: any[] = [], sections: string[] = []) {
  return {
    sections,
    includeContact: false,
    profile: {
      first_name: profile?.first_name ?? "",
      last_name: profile?.last_name ?? "",
      headline: profile?.headline ?? "",
      email: profile?.email ?? "",
      location: profile?.location ?? "",
      website_url: profile?.website_url ?? "",
      summary: profile?.summary ?? "",
      skills: Array.isArray(profile?.skills) ? profile.skills : [],
      avatar_path: profile?.avatar_path ?? "",
    },
    experiences: work.map((item) => ({
      role: item.role ?? "", company: item.company ?? "", location: item.location ?? "",
      start_date: item.start_date ?? item.start ?? "", end_date: item.end_date ?? item.end ?? "", description: item.description ?? "",
    })),
    education: study.map((item) => ({
      school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "",
      start_date: item.start_date ?? item.start ?? "", end_date: item.end_date ?? item.end ?? "",
    })),
    projects: projects.map((item) => ({
      title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? item.projectUrl ?? "", image_path: item.image_path ?? "",
    })),
  };
}

function readDemoDocument(sections: string[]) {
  if (typeof window === "undefined") return { ...demoResumeDocument, sections };
  const read = (key: string, fallback: string) => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? JSON.parse(stored) as string : fallback;
    } catch {
      return fallback;
    }
  };
  const readJson = <T,>(key: string, fallback: T): T => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? JSON.parse(stored) as T : fallback;
    } catch {
      return fallback;
    }
  };
  const firstName = read("nexfolio-demo-first-name", "Alex");
  const lastName = read("nexfolio-demo-last-name", "Morgan");
  const headline = read("nexfolio-demo-headline", demoResumeDocument.profile.headline);
  const summary = read("nexfolio-demo-summary", demoResumeDocument.profile.summary);
  const skills = read("nexfolio-demo-skills", demoResumeDocument.profile.skills.join(", "));
  const email = read("nexfolio-demo-email", demoResumeDocument.profile.email);
  const location = read("nexfolio-demo-location", demoResumeDocument.profile.location);
  const website = read("nexfolio-demo-website", demoResumeDocument.profile.website_url);
  const experiences = readJson("nexfolio-demo-experiences", demoResumeDocument.experiences);
  const education = readJson("nexfolio-demo-education", demoResumeDocument.education);
  const projects = readJson<any[]>("nexfolio-demo-profile-projects", demoResumeDocument.projects);
  return {
    ...makeResumeDocument(
      { first_name: firstName, last_name: lastName, headline, email, location, website_url: website, summary, skills: skills.split(",").map((item) => item.trim()).filter(Boolean) },
      experiences,
      education,
      projects.length ? projects : demoResumeDocument.projects,
      sections,
    ),
    profileSnapshot: { name: `${firstName} ${lastName}`.trim(), headline, summary, skills },
  };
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
    { id: 101, name: "Software Engineer", role: "Junior Software Engineer", purpose: "Job application", template: "Professional", sections: ["Professional summary","Work experience","Education","Skills","Projects"], updated: "Sample", profileSnapshot: demoResumeDocument.profileSnapshot, document: { ...demoResumeDocument, sections: ["Professional summary","Work experience","Education","Skills","Projects"] } },
    { id: 102, name: "Internship Resume", role: "Software Engineering Intern", purpose: "Internship", template: "Modern", sections: ["Professional summary","Education","Skills","Projects"], updated: "Sample", profileSnapshot: demoResumeDocument.profileSnapshot, document: { ...demoResumeDocument, sections: ["Professional summary","Education","Skills","Projects"] } },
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
  const [draftIncludeContact, setDraftIncludeContact] = useState(false);
  const [menuId, setMenuId] = useState<string | number | null>(null);
  const [notice, setNotice] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!creating) return;
    pickerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [creating]);

  useEffect(() => {
    if (menuId == null) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuId(null);
    }
    function onPointer(event: MouseEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-resume-menu]")) return;
      setMenuId(null);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [menuId]);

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
    const sections = ["Professional summary","Experience","Education","Skills","Projects"];
    const resume: Resume = { id: Date.now(), name: (firstName + " " + lastName + " — " + template).trim(), role, purpose: "Tailored application", template, sections, updated: "Just now", profileSnapshot: snapshot, document: readDemoDocument(sections) };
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
    const document = resume.document ?? readDemoDocument(resume.sections);
    const profile = document.profile ?? {};
    setSelectedResumeId(resume.id);
    setDraftSections(Array.isArray(resume.sections) ? resume.sections : []);
    setPreview(resume.template);
    setDraftSummary(profile.summary ?? resume.profileSnapshot?.summary ?? "");
    setDraftSkills(Array.isArray(profile.skills) ? profile.skills.join(", ") : resume.profileSnapshot?.skills ?? "");
    setDraftExperiences(Array.isArray(document.experiences) ? document.experiences.map((item: any) => ({ ...item })) : []);
    setDraftEducation(Array.isArray(document.education) ? document.education.map((item: any) => ({ ...item })) : []);
    setDraftProjects(Array.isArray(document.projects) ? document.projects.map((item: any) => ({ ...item })) : []);
    setDraftIncludeContact(document.includeContact === true);
    setEditingContent(true);
    setMenuId(null);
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
      includeContact: draftIncludeContact,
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
        const { error } = await supabase.from("resumes").update({ content: nextDocument, ...(selected.isPublic ? { public_content: makePublicResumeDocument(nextDocument as ResumeSnapshot) } : {}) }).eq("id", selected.id).eq("user_id", user.id);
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
      document: resume.document ? JSON.parse(JSON.stringify(resume.document)) : readDemoDocument(resume.sections),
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
    setMenuId(null);
  }

  async function updateFromProfile(id: string | number) {
    let snapshot = { name: (firstName + " " + lastName).trim(), headline, summary, skills };
    let refreshedDocument: any = readDemoDocument(resumes.find((item) => item.id === id)?.sections ?? []);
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
        const content = { ...makeResumeDocument(profile, work ?? [], study ?? [], projects ?? [], current?.sections ?? []), includeContact: current?.document?.includeContact === true, profileSnapshot: snapshot };
        refreshedDocument = content;
        const selectedResume = resumes.find((item) => item.id === id);
        const { error } = await supabase.from("resumes").update({ content, ...(selectedResume?.isPublic ? { public_content: makePublicResumeDocument(content as ResumeSnapshot) } : {}) }).eq("id", id).eq("user_id", user.id);
        if (error) throw error;
      } catch (cause) {
        setAccountError(cause instanceof Error ? cause.message : "Could not update this resume.");
        return;
      }
    }
    setResumes((items) => items.map((item) => item.id === id ? { ...item, profileSnapshot: snapshot, document: refreshedDocument, updated: "Profile updated just now" } : item));
    setNotice("Selected resume refreshed from your master profile. Its template and independent settings were preserved.");
    setMenuId(null);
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
        if (original?.isPublic) update.public_content = makePublicResumeDocument(changes.document as ResumeSnapshot);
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
      const document = { ...(resume.document ?? {}), includeContact: resume.document?.includeContact === true };
      const publicContent = nextPublic ? makePublicResumeDocument(document as ResumeSnapshot) : null;
      const { error } = await supabase.from("resumes").update({ slug, is_public: nextPublic, public_content: publicContent, content: document }).eq("id", resume.id).eq("user_id", user.id);
      if (error) throw error;
      setResumes((items) => items.map((item) => item.id === resume.id ? { ...item, slug, isPublic: nextPublic, document } : item));
      setNotice(nextPublic ? "Resume published. Contact details stay private unless you opted in." : "Resume unpublished. Its public link no longer displays the resume.");
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : "Could not update sharing settings.");
    }
    setMenuId(null);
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
    setMenuId(null);
  }

  function closeDialog() {
    setPreview(null);
    setSelectedResumeId(null);
    setEditingContent(false);
  }

  if (accountLoading) return <Alert>Loading your saved resumes…</Alert>;
  if (!profileCreated) return <Card className="mx-auto max-w-2xl p-7 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-[16px] border border-hairline bg-canvas"><LockKeyhole size={21}/></span><h1 className="mt-4 font-display text-3xl font-semibold">Your resumes are next.</h1><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Complete the essential details in your master profile first. Then you can create multiple tailored resumes from it.</p><ButtonLink href="/dashboard/profile" className="mt-5">Complete your profile <ArrowUpRight size={14}/></ButtonLink></Card>;

  const selectedResume = resumes.find((item) => item.id === selectedResumeId);
  const dialogOpen = Boolean(preview);

  return <div className="space-y-7">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-label font-bold uppercase tracking-[.16em] text-muted">Resume studio</p><h1 className="mt-2 font-display text-4xl font-semibold">Your resumes</h1><p className="mt-2 text-sm text-muted">Keep a tailored resume for every opportunity. Each one stays independent from your master profile.</p></div><div className="flex flex-wrap gap-2"><ButtonLink href="/dashboard/assistant?from=resumes" variant="secondary"><Eye size={14}/> Career assistant</ButtonLink><Button data-testid="resume-create" onClick={()=>{setCreating(true);setNotice("");}}><Plus size={15}/> Create a resume</Button></div></header>
    {accountError ? <Alert tone="danger">{accountError}</Alert> : null}
    {notice ? <Alert tone="success">{notice}</Alert> : null}
    <section>
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Saved resumes</h2><span className="text-sm font-bold text-muted">{resumes.length} saved</span></div>
      {resumes.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{resumes.map((resume)=><Card key={resume.id} className="overflow-visible">
        <button onClick={()=>{setSelectedResumeId(resume.id);setPreview(resume.template);}} className="block w-full bg-canvas p-4 text-left">
          <div className="max-h-56 overflow-hidden rounded-[16px] border border-hairline bg-white">
            <ResumeDocument document={resume.document ?? { ...demoResumeDocument, sections: resume.sections, profileSnapshot: resume.profileSnapshot }} template={resume.template} fallbackName={resume.name} fallbackRole={resume.role} compact showContact={false} />
          </div>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold"><Eye size={14}/> Preview {resume.template}</span>
        </button>
        <div className="space-y-3 p-4">
          <Input label="Resume name" defaultValue={resume.name} onBlur={(event)=>{if(event.currentTarget.value.trim()!==resume.name) updateResume(resume.id,{name:event.currentTarget.value.trim()});}} />
          <Input label="Target role" defaultValue={resume.role} onBlur={(event)=>{if(event.currentTarget.value.trim()!==resume.role) updateResume(resume.id,{role:event.currentTarget.value.trim()});}} />
          <Select label="Template" value={resume.template} onChange={(event)=>updateResume(resume.id,{template:event.target.value})}>{templates.map((template)=><option key={template.name} value={template.name}>{template.name}</option>)}</Select>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={resume.document?.includeContact === true} onChange={(event)=>updateResume(resume.id,{document:{...(resume.document ?? {}), includeContact: event.target.checked}})} /> Include contact on public resume</label>
          <p className="text-sm text-muted">Updated {resume.updated || "recently"}{resume.isPublic ? " · Public" : ""}</p>
          <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3">
            <Button variant="secondary" size="sm" onClick={()=>{setSelectedResumeId(resume.id);setPreview(resume.template);}}>Preview</Button>
            <div className="relative" data-resume-menu>
              <Button variant="secondary" size="sm" aria-expanded={menuId===resume.id} aria-haspopup="menu" onClick={()=>setMenuId(menuId===resume.id?null:resume.id)}><MoreHorizontal size={16}/> Actions</Button>
              {menuId===resume.id ? <div role="menu" className="absolute bottom-full right-0 z-30 mb-2 w-52 rounded-[12px] border border-hairline bg-white p-2 shadow-overlay">
                <button role="menuitem" className="block w-full rounded-[10px] px-3 py-2 text-left text-sm font-bold hover:bg-canvas" onClick={()=>beginResumeContentEdit(resume)}>Edit content</button>
                <button role="menuitem" className="block w-full rounded-[10px] px-3 py-2 text-left text-sm font-bold hover:bg-canvas" onClick={()=>duplicateResume(resume)}><Copy size={12} className="mr-1 inline"/> Duplicate</button>
                <button role="menuitem" className="block w-full rounded-[10px] px-3 py-2 text-left text-sm font-bold hover:bg-canvas" onClick={()=>updateFromProfile(resume.id)}>Update from profile</button>
                {accountMode ? <Link role="menuitem" href={`/dashboard/resumes/${resume.id}/print`} target="_blank" className="block rounded-[10px] px-3 py-2 text-sm font-bold hover:bg-canvas">Export PDF</Link> : null}
                <button role="menuitem" className="block w-full rounded-[10px] px-3 py-2 text-left text-sm font-bold hover:bg-canvas" onClick={()=>toggleResumePublication(resume)}>{resume.isPublic ? "Unpublish" : "Publish"}</button>
                {resume.isPublic && resume.slug ? <Link role="menuitem" href={`/r/${resume.slug}`} target="_blank" className="block rounded-[10px] px-3 py-2 text-sm font-bold hover:bg-canvas">Open public link</Link> : null}
                <button role="menuitem" className="block w-full rounded-[10px] px-3 py-2 text-left text-sm font-bold text-danger hover:bg-canvas" onClick={()=>deleteResume(resume.id)}><Trash2 size={12} className="mr-1 inline"/> Delete</button>
              </div> : null}
            </div>
          </div>
        </div>
      </Card>)}</div> : <Card className="p-10 text-center"><FileText size={26} className="mx-auto text-muted"/><p className="mt-3 text-sm font-bold">No resumes yet</p><p className="mt-1 text-sm text-muted">Create your first tailored resume from a template.</p></Card>}
    </section>
    {creating ? <div ref={pickerRef}><Card className="p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-label font-bold uppercase tracking-[.14em] text-muted">New resume</p><h2 className="mt-1 text-lg font-semibold">Choose a template first.</h2><p className="mt-1 text-sm text-muted">Preview a design, then create a resume seeded with your master profile.</p></div><Button variant="ghost" size="sm" onClick={()=>{setCreating(false);setPreview(null);setSelectedResumeId(null);}}>Close</Button></div><div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{templates.map((template)=><button key={template.name} onClick={()=>{setSelectedResumeId(null);setPreview(template.name);}} className="rounded-[16px] border border-hairline bg-white p-3 text-left "><p className="text-sm font-bold">{template.name}</p><p className="mt-1 text-sm leading-5 text-muted">{template.desc}</p><span className="mt-2 inline-flex items-center gap-1 text-sm font-bold"><Eye size={12}/> Preview</span></button>)}</div></Card></div> : null}
    <Alert>Profile edits never silently overwrite saved resumes. Use the profile as a starting point when creating a new resume.</Alert>
    <Dialog open={dialogOpen} onClose={closeDialog} title={editingContent ? "Edit resume content" : `${preview ?? "Resume"} preview`} className="max-w-3xl">
      <div className="max-h-[65vh] overflow-y-auto rounded-[16px] bg-canvas p-4">
        {editingContent ? <div className="space-y-4">
          <section>
            <h3 className="text-sm font-bold">Sections in this resume</h3>
            <div className="mt-3 flex flex-wrap gap-2">{resumeSectionOptions.map(({label,keys})=><label key={label} className="inline-flex items-center gap-2 rounded-[10px] border border-hairline px-3 py-2 text-sm font-bold"><input type="checkbox" checked={keys.some((key)=>draftSections.includes(key))} onChange={(event)=>{const checked=event.target.checked;setDraftSections((current)=>checked?[...current.filter((key)=>!keys.includes(key)),keys[0]]:current.filter((key)=>!keys.includes(key)));}} />{label}</label>)}</div>
          </section>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={draftIncludeContact} onChange={(event)=>setDraftIncludeContact(event.target.checked)} /> Include email, location, and website on the public resume</label>
          <Textarea label="Tailored professional summary" value={draftSummary} onChange={(event)=>setDraftSummary(event.target.value)} />
          <Input label="Skills" value={draftSkills} onChange={(event)=>setDraftSkills(event.target.value)} />
          <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Experience</h3><Button type="button" variant="secondary" size="sm" onClick={()=>setDraftExperiences(items=>[...items,{role:"",company:"",location:"",start_date:"",end_date:"",description:""}])}>Add</Button></div>{draftExperiences.map((item,index)=><Card key={item.id??index} className="space-y-2 p-3"><div className="grid gap-2 sm:grid-cols-2"><Input label="Job title" value={item.role??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,role:e.target.value}:x))} /><Input label="Company" value={item.company??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,company:e.target.value}:x))} /></div><div className="grid gap-2 sm:grid-cols-2"><Input label="Start date" value={item.start_date??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,start_date:e.target.value}:x))} /><Input label="End date" value={item.end_date??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,end_date:e.target.value}:x))} /></div><Textarea label="Description" value={item.description??""} onChange={e=>setDraftExperiences(items=>items.map((x,i)=>i===index?{...x,description:e.target.value}:x))} /><Button type="button" variant="danger" size="sm" onClick={()=>setDraftExperiences(items=>items.filter((_,i)=>i!==index))}>Remove experience</Button></Card>)}</section>
          <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Education</h3><Button type="button" variant="secondary" size="sm" onClick={()=>setDraftEducation(items=>[...items,{school:"",degree:"",field:"",start_date:"",end_date:""}])}>Add</Button></div>{draftEducation.map((item,index)=><Card key={item.id??index} className="space-y-2 p-3"><Input label="School" value={item.school??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,school:e.target.value}:x))} /><div className="grid gap-2 sm:grid-cols-2"><Input label="Degree" value={item.degree??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,degree:e.target.value}:x))} /><Input label="Field of study" value={item.field??""} onChange={e=>setDraftEducation(items=>items.map((x,i)=>i===index?{...x,field:e.target.value}:x))} /></div><Button type="button" variant="danger" size="sm" onClick={()=>setDraftEducation(items=>items.filter((_,i)=>i!==index))}>Remove education</Button></Card>)}</section>
          <section className="space-y-3"><div className="flex items-center justify-between"><h3 className="text-sm font-bold">Projects</h3><Button type="button" variant="secondary" size="sm" onClick={()=>setDraftProjects(items=>[...items,{title:"",description:"",project_url:""}])}>Add</Button></div>{draftProjects.map((item,index)=><Card key={item.id??index} className="space-y-2 p-3"><Input label="Project title" value={item.title??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,title:e.target.value}:x))} /><Textarea label="Project description" value={item.description??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,description:e.target.value}:x))} /><Input label="Project URL" value={item.project_url??""} onChange={e=>setDraftProjects(items=>items.map((x,i)=>i===index?{...x,project_url:e.target.value}:x))} /><Button type="button" variant="danger" size="sm" onClick={()=>setDraftProjects(items=>items.filter((_,i)=>i!==index))}>Remove project</Button></Card>)}</section>
        </div> : <ResumeDocument document={selectedResume?.document ?? (creating ? readDemoDocument(["Professional summary","Experience","Education","Skills","Projects"]) : { ...demoResumeDocument, sections: selectedResume?.sections ?? [] })} template={preview ?? "Professional"} fallbackName={selectedResume?.name} fallbackRole={selectedResume?.role} showContact={selectedResume?.document?.includeContact === true} />}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={closeDialog}>Close</Button>
        {editingContent ? <Button onClick={saveResumeContent}>Save content</Button> : null}
        {creating && preview ? <Button onClick={()=>createResume(preview)}>Use this template <Check size={13}/></Button> : null}
      </div>
    </Dialog>
  </div>;
}
