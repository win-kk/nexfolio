"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import {
  ArrowUpRight, Check, Eye, Globe2, ImagePlus, LockKeyhole, Plus,
  Settings2, Sparkles, Trash2,
} from "lucide-react";

type Project = { id: number; title: string; description: string; link: string };
type ExperienceRow = { role: string | null; company: string | null; location: string | null; start_date: string | null; end_date: string | null; description: string | null };
type EducationRow = { school: string | null; degree: string | null; field: string | null; start_date: string | null; end_date: string | null; description: string | null };
type ProfileProjectRow = { title: string | null; description: string | null; project_url: string | null; image_path?: string | null };
const sections = ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"];

function WebsiteEditor({ onThemeSaved }: { onThemeSaved: (theme: string) => void }) {
  const [accountMode, setAccountMode] = useState(false);
  const [tab, setTab] = useState<"editor" | "preview">("editor");
  const [accountLoading, setAccountLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [publicSlug, setPublicSlug] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [title, setTitle] = useDemoState("nexfolio-demo-site-title", "Alex Morgan", !accountMode);
  const [headline, setHeadline] = useDemoState("nexfolio-demo-site-headline", "Software Engineering Student & Full-stack Developer", !accountMode);
  const [about, setAbout] = useDemoState("nexfolio-demo-site-about", "I enjoy turning ideas into useful digital products. I work across frontend and backend development, with a focus on accessible interfaces, maintainable code, and thoughtful user experiences.", !accountMode);
  const [theme, setTheme] = useDemoState("nexfolio-demo-site-theme", "navy", !accountMode);
  const [visibility, setVisibility] = useDemoState("nexfolio-demo-site-visibility", "Private", !accountMode);
  const [enabled, setEnabled] = useDemoState<string[]>("nexfolio-demo-site-sections", ["About me", "Experience", "Education", "Skills", "Selected projects", "Contact"], !accountMode);
  const [projects, setProjects] = useDemoState<Project[]>("nexfolio-demo-site-projects", [{ id: 201, title: "Campus Connect", description: "A student community platform prototype designed to make campus resources and events easier to discover.", link: "https://github.com" }, { id: 202, title: "Study Planner", description: "A responsive study planning tool with task organization, progress tracking, and a clean dashboard.", link: "https://github.com" }], !accountMode);
  const [publishedPreview, setPublishedPreview] = useDemoState("nexfolio-demo-site-published", false, !accountMode);
  const [notice, setNotice] = useState("");
  const [profileFirst] = useDemoState("nexfolio-demo-first-name", "Alex", !accountMode);
  const [profileLast] = useDemoState("nexfolio-demo-last-name", "Morgan", !accountMode);
  const [profileHeadline] = useDemoState("nexfolio-demo-headline", "Software Engineering Student | Full-stack Developer", !accountMode);
  const [profileSummary] = useDemoState("nexfolio-demo-summary", "Add a short professional summary to your profile.", !accountMode);
  const [titleLinked, setTitleLinked] = useDemoState("nexfolio-demo-site-title-linked", true, !accountMode);
  const [headlineLinked, setHeadlineLinked] = useDemoState("nexfolio-demo-site-headline-linked", true, !accountMode);
  const [aboutLinked, setAboutLinked] = useDemoState("nexfolio-demo-site-about-linked", true, !accountMode);
  useEffect(() => {
    let active = true;
    async function loadWebsite() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { setAccountLoading(false); return; }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) { setAccountLoading(false); return; }
        setAccountMode(true);
        const [{ data, error }, { data: accountProfile, error: profileError }, { data: work, error: workError }, { data: study, error: studyError }, { data: profileProjects, error: projectsError }] = await Promise.all([
          supabase.from("website_publications").select("*").eq("user_id", user.id).maybeSingle(),
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
          supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
        ]);
        if (error) throw error;
        if (profileError) throw profileError;
        if (workError) throw workError;
        if (studyError) throw studyError;
        if (projectsError) throw projectsError;
        if (data?.draft_content) {
          setPublicSlug(data.slug ?? null); setIsPublic(data.visibility === "public");
          const saved = data.draft_content;
          if (typeof saved.title === "string") { const linked = Boolean(saved.titleLinked); setTitleLinked(linked); setTitle(linked ? [accountProfile?.first_name, accountProfile?.last_name].filter(Boolean).join(" ") : saved.title); }
          if (typeof saved.headline === "string") { const linked = Boolean(saved.headlineLinked); setHeadlineLinked(linked); setHeadline(linked ? accountProfile?.headline ?? saved.headline : saved.headline); }
          if (typeof saved.about === "string") { const linked = Boolean(saved.aboutLinked); setAboutLinked(linked); setAbout(linked ? accountProfile?.summary ?? saved.about : saved.about); }
          if (typeof saved.theme === "string") setTheme(saved.theme);
          if (typeof saved.visibility === "string") setVisibility(saved.visibility);
          if (Array.isArray(saved.enabled)) setEnabled(saved.enabled);
          if (Array.isArray(saved.projects)) setProjects(saved.projects);
          const visibleSections: string[] = Array.isArray(saved.enabled) ? saved.enabled : [];
          const refreshedContent = {
            ...saved,
            title: saved.titleLinked ? [accountProfile?.first_name, accountProfile?.last_name].filter(Boolean).join(" ") : saved.title,
            headline: saved.headlineLinked ? accountProfile?.headline ?? saved.headline : saved.headline,
            about: visibleSections.includes("About me") ? (saved.aboutLinked ? accountProfile?.summary ?? saved.about : saved.about) : "",
            profile: {
              first_name: "",
              last_name: "",
              headline: "",
              summary: visibleSections.includes("About me") && saved.aboutLinked ? accountProfile?.summary ?? "" : "",
              skills: visibleSections.includes("Skills") ? accountProfile?.skills ?? [] : [],
              certifications: visibleSections.includes("Certifications") ? accountProfile?.certifications ?? [] : [],
              email: visibleSections.includes("Contact") ? accountProfile?.email ?? "" : "",
              website_url: visibleSections.includes("Contact") ? accountProfile?.website_url ?? "" : "",
            },
            experiences: visibleSections.includes("Experience") ? (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
            education: visibleSections.includes("Education") ? (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
            profileProjects: visibleSections.includes("Selected projects") ? (profileProjects ?? []).map((item: ProfileProjectRow) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "" })) : [],
            projects: visibleSections.includes("Selected projects") ? saved.projects ?? [] : [],
          };
          const { error: syncError } = await supabase.from("website_publications").update({ title: refreshedContent.title, draft_content: refreshedContent, selected_sections: visibleSections }).eq("user_id", user.id);
          if (syncError) throw syncError;
          if (typeof saved.publishedPreview === "boolean") setPublishedPreview(saved.publishedPreview);
        }
      } catch (cause) {
        if (active) setAccountError(cause instanceof Error ? cause.message : "Could not load your portfolio.");
      } finally { if (active) setAccountLoading(false); }
    }
    loadWebsite();
    return () => { active = false; };
  }, [setAbout, setAboutLinked, setEnabled, setHeadline, setHeadlineLinked, setProjects, setPublishedPreview, setTheme, setTitle, setTitleLinked, setVisibility]);
  

  async function toggleWebsitePublication() {
    if (!accountMode) { setAccountError("Public publishing requires a connected account."); return; }
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const slug = publicSlug || (title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "-" + crypto.randomUUID().slice(0, 8));
      const nextPublic = !isPublic;
      // Publishing must persist the exact editor state being made public.
      if (nextPublic) {
        const saved = await saveWebsite();
        if (!saved) throw new Error("Your portfolio could not be saved, so it was not published. Fix the save error and try again.");
      }
      const { data: existingWebsite, error: lookupError } = await supabase.from("website_publications").select("id,draft_content").eq("user_id", user.id).maybeSingle();
      if (lookupError) throw lookupError;
      if (!existingWebsite) throw new Error("Save your portfolio before changing its publishing settings.");
      const { error } = await supabase.from("website_publications").update({ slug, visibility: nextPublic ? "public" : "private", published_snapshot: nextPublic ? existingWebsite.draft_content : null, published_at: nextPublic ? new Date().toISOString() : null }).eq("user_id", user.id);
      if (error) throw error;
      setPublicSlug(slug); setIsPublic(nextPublic);
      setNotice(nextPublic ? "Your portfolio is published. Anyone with the link can view it." : "Your portfolio is now private. The public link no longer displays it.");
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : "Could not update publishing settings.");
    }
  }

  async function saveWebsite(): Promise<boolean> {
    if (!accountMode) { setNotice("Demo changes are saved in this browser only."); onThemeSaved(theme); return true; }
    setSaving(true); setAccountError("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const [{ data: profile, error: profileError }, { data: work, error: workError }, { data: study, error: studyError }, { data: profileProjects, error: projectsError }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
        supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
        supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
      ]);
      if (profileError) throw profileError;
      if (workError) throw workError;
      if (studyError) throw studyError;
      if (projectsError) throw projectsError;
      const publicProfile = {
        first_name: "",
        last_name: "",
        headline: "",
        summary: enabled.includes("About me") && aboutLinked ? profile?.summary ?? "" : "",
        skills: enabled.includes("Skills") ? profile?.skills ?? [] : [],
        certifications: enabled.includes("Certifications") ? profile?.certifications ?? [] : [],
        email: enabled.includes("Contact") ? profile?.email ?? "" : "",
        website_url: enabled.includes("Contact") ? profile?.website_url ?? "" : "",
        avatar_path: profile?.avatar_path ?? "",
      };
      const content = {
        profile: publicProfile,
        experiences: enabled.includes("Experience") ? (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
        education: enabled.includes("Education") ? (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
        profileProjects: enabled.includes("Selected projects") ? (profileProjects ?? []).map((item: ProfileProjectRow) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "", image_path: item.image_path ?? "" })) : [],
        avatar_path: profile?.avatar_path ?? "",
        title, headline, about: enabled.includes("About me") ? about : "", theme, visibility, enabled,
        projects: enabled.includes("Selected projects") ? projects.map(({title,description,link})=>({title,description,link})) : [],
        publishedPreview, titleLinked, headlineLinked, aboutLinked,
      };
      const { error } = await supabase.from("website_publications").upsert({
        user_id: user.id, title, theme, theme_configuration: { theme }, draft_content: content,
        selected_sections: enabled, slug: publicSlug || (title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "-" + crypto.randomUUID().slice(0, 8)),
        visibility: isPublic ? "public" : "private", published_snapshot: isPublic ? content : null,
        published_at: isPublic ? new Date().toISOString() : null,
      }, { onConflict: "user_id" });
      if (error) throw error;
      setNotice(isPublic ? "Your portfolio changes are saved and the public page is updated." : "Your portfolio changes are saved to your account. It remains private.");
      onThemeSaved(theme);
      return true;
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : "Could not save your portfolio.");
      return false;
    } finally { setSaving(false); }
  }


  useEffect(() => {
    if (accountMode) return;
    if (titleLinked) setTitle(`${profileFirst} ${profileLast}`.trim());
    if (headlineLinked) setHeadline(profileHeadline);
    if (aboutLinked) setAbout(profileSummary);
  }, [accountMode, profileFirst, profileLast, profileHeadline, profileSummary, titleLinked, headlineLinked, aboutLinked, setTitle, setHeadline, setAbout]);

  const themeColors: Record<string,string> = { navy:"#142D52", blue:"#356AE6", forest:"#176B57", plum:"#6547A5" };

  function toggleSection(section: string) {
    setEnabled((items)=>items.includes(section)?items.filter((item)=>item!==section):[...items,section]);
  }

  function addProject() {
    setProjects((items)=>[...items,{id:Date.now(),title:"New project",description:"Add a short description of the project and your contribution.",link:""}]);
  }

  function updateProject(id:number,key:keyof Omit<Project,"id">,value:string) {
    setProjects((items)=>items.map((item)=>item.id===id?{...item,[key]:value}:item));
  }

  return <div className="space-y-7">
    {accountLoading && <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Loading your saved portfolio…</p>}{accountError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{accountError}</p>}
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Publishing studio</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">A home for your work.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Build a shareable digital resume and turn your projects into a portfolio as your career grows.</p></div><button onClick={()=>{setTitleLinked(true);setHeadlineLinked(true);setAboutLinked(true);setNotice("Profile-linked fields will use your latest master profile details.");}} className="rounded-full border-2 border-[#171717] bg-white px-3 py-2 text-[10px] font-black">Sync profile details</button><span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600"><Globe2 size={13} className="text-blue-700"/> Free · One-page digital resume</span></div>

    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4"><Sparkles size={17} className="mt-0.5 shrink-0 text-amber-700"/><div><p className="text-xs font-bold text-amber-900">Website builder preview</p><p className="mt-1 text-[11px] leading-5 text-amber-800">Edit your portfolio and preview your changes. Profile-linked details follow your master profile; custom sections stay independent. Publish your portfolio to create a shareable public URL. Media uploads and analytics are not connected yet.</p></div></div>
    {notice&&<div role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-[11px] font-semibold text-blue-800">{notice}</div>}

    <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-2"><div className="flex gap-1"><button onClick={()=>setTab("editor")} className={`rounded-xl px-4 py-2.5 text-xs font-bold ${tab==="editor"?"bg-[#142D52] text-white":"text-slate-500 hover:bg-slate-50"}`}><Settings2 size={13} className="mr-2 inline"/> Editor</button><button onClick={()=>setTab("preview")} className={`rounded-xl px-4 py-2.5 text-xs font-bold ${tab==="preview"?"bg-[#142D52] text-white":"text-slate-500 hover:bg-slate-50"}`}><Eye size={13} className="mr-2 inline"/> Preview</button></div><div className="flex items-center gap-2"><span className="mr-2 text-[10px] font-semibold text-slate-400">{accountMode ? "Account portfolio" : "Saved in this browser"}</span><button onClick={saveWebsite} disabled={saving || accountLoading} className="rounded-lg bg-[#356AE6] px-3 py-2 text-[10px] font-bold text-white disabled:opacity-50">{saving ? "Saving…" : "Save changes"}</button></div></div>

    {tab==="editor"?<div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><h2 className="text-sm font-bold text-[#142D52]">Homepage introduction</h2><p className="mt-1 text-[10px] text-slate-500">Set the first impression visitors see.</p><div className="mt-5 grid gap-4"><label className="text-[11px] font-semibold text-slate-600">Display name<input value={title} onChange={(e)=>{setTitle(e.target.value);setTitleLinked(false);}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><label className="text-[11px] font-semibold text-slate-600">Headline<input value={headline} onChange={(e)=>{setHeadline(e.target.value);setHeadlineLinked(false);}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><label className="text-[11px] font-semibold text-slate-600">About<textarea value={about} onChange={(e)=>{setAbout(e.target.value);setAboutLinked(false);}} rows={4} className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm leading-6 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label></div></section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-sm font-bold text-[#142D52]">Website sections</h2><p className="mt-1 text-[10px] text-slate-500">Choose which sections appear on your one-page website.</p></div><span className="text-[10px] font-semibold text-slate-400">{enabled.length} selected</span></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{sections.map((section)=><label key={section} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-3 text-xs font-semibold text-slate-700 hover:border-blue-100"><input type="checkbox" checked={enabled.includes(section)} onChange={()=>toggleSection(section)} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"/>{section}</label>)}</div></section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold text-[#142D52]">Selected projects</h2><p className="mt-1 text-[10px] text-slate-500">Give visitors a closer look at work you are proud of.</p></div><button onClick={addProject} className="inline-flex shrink-0 items-center rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-blue-200 hover:text-blue-700"><Plus size={13} className="mr-1.5"/> Add project</button></div>{projects.length===0?<div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center"><ImagePlus size={20} className="mx-auto text-slate-300"/><p className="mt-2 text-xs font-semibold text-slate-600">No projects added yet</p><p className="mt-1 text-[10px] text-slate-400">Add a project to see how your portfolio will look.</p></div>:<div className="mt-4 space-y-3">{projects.map((project,index)=><div key={project.id} className="rounded-xl border border-slate-100 p-4"><div className="mb-3 flex items-center justify-between"><p className="text-[11px] font-bold text-slate-700">Project {index+1}</p><button aria-label="Remove project" onClick={()=>setProjects((items)=>items.filter((item)=>item.id!==project.id))} className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={14}/></button></div><div className="grid gap-3 sm:grid-cols-2"><label className="text-[11px] font-semibold text-slate-600">Project name<input value={project.title} onChange={(e)=>updateProject(project.id,"title",e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400"/></label><label className="text-[11px] font-semibold text-slate-600">Project link<input value={project.link} onChange={(e)=>updateProject(project.id,"link",e.target.value)} placeholder="https://" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400"/></label><label className="text-[11px] font-semibold text-slate-600 sm:col-span-2">Description<textarea value={project.description} onChange={(e)=>updateProject(project.id,"description",e.target.value)} rows={3} className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-xs leading-5 outline-none focus:border-blue-400"/></label></div></div>)}</div>}</section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><h2 className="text-sm font-bold text-[#142D52]">Visual identity</h2><p className="mt-1 text-[10px] text-slate-500">Choose a simple accent color for your website.</p><div className="mt-4 flex flex-wrap gap-3">{Object.entries(themeColors).map(([name,color])=><button key={name} onClick={()=>setTheme(name)} aria-label={name+" theme"} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[10px] font-bold capitalize ${theme===name?"border-blue-400 bg-blue-50 text-blue-800":"border-slate-200 text-slate-500"}`}><span className="h-5 w-5 rounded-full" style={{backgroundColor:color}}/>{name}{theme===name&&<Check size={12}/>}</button>)}</div></section>
      </div>
      <aside className="space-y-4 xl:sticky xl:top-28"><div className="rounded-2xl border border-slate-200/80 bg-white p-5"><h2 className="text-xs font-bold text-[#142D52]">Publishing settings</h2><div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-600">Privacy</p><p className="mt-1 text-[10px] leading-5 text-slate-500">{isPublic ? "Your portfolio is public. Anyone with its link can view it." : "Your portfolio is private until you publish it."}</p></div><div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-semibold text-slate-600">Your Nexfolio URL</p><p className="mt-1 break-all text-[11px] font-bold text-blue-700">{publicSlug ? `/p/${publicSlug}` : "/p/your-portfolio-slug"}</p><p className="mt-1 text-[9px] text-slate-400">Your public URL appears here after publishing.</p></div><button onClick={toggleWebsitePublication} disabled={!accountMode || saving} className="mt-4 w-full rounded-xl bg-[#356AE6] px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">{isPublic ? "Unpublish website" : "Publish website"}</button>{isPublic && publicSlug ? <a href={`/p/${publicSlug}`} target="_blank" rel="noreferrer" className="mt-3 block break-all text-center text-[10px] font-bold text-blue-700 underline">Open public website</a> : <p className="mt-2 text-center text-[9px] text-slate-400">{accountMode ? "Publishing is optional. Your site starts private." : "Connect Supabase to publish a public link."}</p>}</div><div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5"><div className="flex items-center gap-2"><LockKeyhole size={15} className="text-indigo-700"/><p className="text-xs font-bold text-[#142D52]">Unlock a full portfolio</p></div><p className="mt-2 text-[10px] leading-5 text-slate-600">Premium adds multi-page websites, detailed project pages, richer media, advanced design controls, and analytics.</p><span className="mt-3 inline-flex items-center text-[10px] font-bold text-indigo-700">Premium feature <ArrowUpRight size={12} className="ml-1"/></span></div></aside>
    </div>:<div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-3"><span className="text-[10px] font-bold text-slate-500">VISITOR PREVIEW</span><span className="text-[10px] text-slate-400">One-page digital resume</span></div><div className="mx-auto max-w-3xl px-6 py-16 sm:px-12 sm:py-20"><div className="h-1.5 w-14 rounded-full" style={{backgroundColor:themeColors[theme]}}/><h2 className="mt-6 text-4xl font-semibold tracking-[-0.05em] text-[#142D52]">{title||"Your name"}</h2><p className="mt-3 text-sm font-semibold" style={{color:themeColors[theme]}}>{headline||"Your professional headline"}</p>{enabled.includes("About me")&&<p className="mt-7 max-w-2xl text-sm leading-7 text-slate-600">{about}</p>}{enabled.filter((item)=>item!=="About me").map((section)=><section key={section} className="mt-12 border-t border-slate-100 pt-6"><h3 className="text-xs font-bold uppercase tracking-[0.14em]" style={{color:themeColors[theme]}}>{section}</h3>{section==="Selected projects"&&projects.length>0?<div className="mt-4 grid gap-3 sm:grid-cols-2">{projects.map((project)=><div key={project.id} className="rounded-xl border border-slate-100 p-4"><p className="text-sm font-bold text-slate-800">{project.title}</p><p className="mt-2 text-xs leading-5 text-slate-500">{project.description}</p></div>)}</div>:<p className="mt-3 text-xs text-slate-400">This section will display selected information from your career profile.</p>}</section>)}</div><div className="border-t border-slate-100 bg-slate-50 px-6 py-5 text-center text-[10px] text-slate-400">Made with Nexfolio · Preview only</div></div>}
  </div>;
}

const websiteTemplates = [
  { id: "navy", name: "Professional", description: "A polished, understated portfolio." },
  { id: "blue", name: "Modern", description: "A crisp layout with a confident accent." },
  { id: "forest", name: "Minimal", description: "A calm, content-first presentation." },
  { id: "plum", name: "Creative", description: "A distinctive style for visual storytelling." },
];

export default function WebsiteBuilder() {
  const [profileCreated] = useProfileStatus();
  const [websiteCreated, setWebsiteCreated] = useDemoState<boolean>("nexfolio-demo-site-created", false);
  const [selectedTemplate, setSelectedTemplate] = useDemoState<string>("nexfolio-demo-site-template", "navy");
  const [editing, setEditing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [theme, setTheme] = useDemoState("nexfolio-demo-site-theme", "navy");
  const [firstName] = useDemoState("nexfolio-demo-first-name", "Alex");
  const [lastName] = useDemoState("nexfolio-demo-last-name", "Morgan");
  const [headline] = useDemoState("nexfolio-demo-headline", "Software Engineering Student | Full-stack Developer");
  const [summary] = useDemoState("nexfolio-demo-summary", "Add a short professional summary to your profile.");
  const [accountProfile, setAccountProfile] = useState<{first_name:string;last_name:string;headline:string;summary:string} | null>(null);
  useEffect(() => {
    let active = true;
    async function loadAccountWebsite() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { setAccountLoading(false); return; }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) { setAccountLoading(false); return; }
        setAccountMode(true);
        const [{ data, error }, { data: profile, error: profileError }] = await Promise.all([
          supabase.from("website_publications").select("theme").eq("user_id", user.id).maybeSingle(),
          supabase.from("profiles").select("first_name,last_name,headline,summary").eq("id", user.id).maybeSingle(),
        ]);
        if (error) throw error;
        if (profileError) throw profileError;
        if (profile) setAccountProfile(profile);
        if (data) { setSelectedTemplate(data.theme ?? "navy"); setTheme(data.theme ?? "navy"); setWebsiteCreated(true); }
        else { setWebsiteCreated(false); }
      } catch (cause) {
        if (active) setAccountError(cause instanceof Error ? cause.message : "Could not load your website.");
      } finally { if (active) setAccountLoading(false); }
    }
    loadAccountWebsite();
    return () => { active = false; };
  }, [setSelectedTemplate, setTheme, setWebsiteCreated]);
  
  async function createAccountWebsite(template: string) {
    if (!accountMode) { setTheme(template); setWebsiteCreated(true); setShowTemplates(false); setEditing(true); return; }
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const [{ data: profile, error: profileError }, { data: work, error: workError }, { data: study, error: studyError }, { data: profileProjects, error: projectsError }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("experiences").select("*").eq("user_id", user.id).order("sort_order"),
        supabase.from("educations").select("*").eq("user_id", user.id).order("sort_order"),
        supabase.from("projects").select("*").eq("user_id", user.id).order("sort_order"),
      ]);
      if (profileError) throw profileError;
      if (workError) throw workError;
      if (studyError) throw studyError;
      if (projectsError) throw projectsError;
      const enabledSections = ["About me","Experience","Education","Skills","Selected projects"];
      const publicProfile = {
        first_name: "",
        last_name: "",
        headline: "",
        summary: enabledSections.includes("About me") ? profile?.summary ?? "" : "",
        skills: enabledSections.includes("Skills") ? profile?.skills ?? [] : [],
        certifications: enabledSections.includes("Certifications") ? profile?.certifications ?? [] : [],
        email: enabledSections.includes("Contact") ? profile?.email ?? "" : "",
        website_url: enabledSections.includes("Contact") ? profile?.website_url ?? "" : "",
      };
      const publicExperiences = (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" }));
      const publicEducation = (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" }));
      const publicProjects = (profileProjects ?? []).map((item: ProfileProjectRow) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "" }));
      const content = { profile: publicProfile, experiences: publicExperiences, education: publicEducation, profileProjects: publicProjects, title: [profile?.first_name, profile?.last_name].filter(Boolean).join(" "), headline: profile?.headline ?? "", about: profile?.summary ?? "", theme: template, visibility: "Private", enabled: enabledSections, projects: [], publishedPreview: false, titleLinked: true, headlineLinked: true, aboutLinked: true };
      // Changing a design must not recreate the portfolio: preserve custom content,
      // its slug, and its current publication state.
      const { data: existingWebsite, error: existingError } = await supabase
        .from("website_publications")
        .select("draft_content")
        .eq("user_id", user.id)
        .maybeSingle();
      if (existingError) throw existingError;

      if (existingWebsite) {
        const { error } = await supabase.from("website_publications").update({
          theme: template,
          draft_content: { ...(existingWebsite.draft_content ?? {}), theme: template },
          theme_configuration: { theme },
        }).eq("user_id", user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("website_publications").insert({
          user_id: user.id, title: content.title, theme: template, theme_configuration: { theme: template }, draft_content: content, selected_sections: enabledSections, visibility: "private", slug: content.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "-" + crypto.randomUUID().slice(0, 8),
        });
        if (error) throw error;
      }
      setSelectedTemplate(template); setTheme(template); setWebsiteCreated(true); setShowTemplates(false); setEditing(true);
    } catch (cause) { setAccountError(cause instanceof Error ? cause.message : "Could not create your portfolio."); }
  }

  const [accountMode, setAccountMode] = useState(false);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState("");

  if (accountLoading) return <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs text-blue-800">Loading your portfolio…</div>;
  if (accountError) return <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">{accountError}</div>;
  if (!profileCreated) return <div className="mx-auto max-w-2xl rounded-2xl border-2 border-[#171717] bg-white p-7 text-center shadow-[4px_4px_0_#171717]"><span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border-2 border-[#171717] bg-[#F7D96B]"><LockKeyhole size={21}/></span><h1 className="nx-display mt-4 text-3xl">Your website is next.</h1><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Complete the essential details in your master profile before creating your portfolio website.</p><Link href="/dashboard/profile" className="nx-button mt-5">Complete your profile <ArrowUpRight size={14}/></Link></div>;

  if (!websiteCreated || showTemplates) return <div className="space-y-6"><header><p className="text-xs font-black uppercase tracking-[.16em] text-[#8a5d8f]">Portfolio studio</p><h1 className="nx-display mt-2 text-4xl">Choose your website style<span className="text-[#e85e9e]">.</span></h1><p className="mt-2 text-sm text-slate-600">Preview a design, then create your one main portfolio website from your master profile.</p></header><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{websiteTemplates.map((template)=> <button key={template.id} onClick={()=>setSelectedTemplate(template.id)} className={`rounded-2xl border-2 bg-white p-3 text-left transition ${selectedTemplate===template.id?"border-[#171717] shadow-[3px_3px_0_#171717]":"border-slate-200"}`}><div className="overflow-hidden rounded-xl border border-slate-200 bg-[#f5f2eb] p-3"><div className="rounded-lg bg-white p-4 shadow-sm"><div className="h-1.5 w-12 rounded-full" style={{background:template.id==="navy"?"#142D52":template.id==="blue"?"#356AE6":template.id==="forest"?"#176B57":"#6547A5"}}/><div className="mt-5 h-3 w-3/4 rounded bg-slate-800"/><div className="mt-2 h-1.5 w-1/2 rounded bg-slate-300"/><div className="mt-5 grid grid-cols-2 gap-2"><div className="h-16 rounded bg-slate-100"/><div className="h-16 rounded bg-slate-100"/></div><div className="mt-4 h-1.5 w-full rounded bg-slate-200"/><div className="mt-2 h-1.5 w-4/5 rounded bg-slate-100"/></div></div><p className="mt-3 text-sm font-black">{template.name}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{template.description}</p><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold">{selectedTemplate===template.id?<><Check size={12}/> Selected</>:"Preview design"}</span></button>)}</div><div className="flex flex-wrap justify-end gap-2"><button onClick={()=>{if(websiteCreated){setSelectedTemplate(theme);setShowTemplates(false);}}} className="rounded-full border-2 border-[#171717] px-4 py-2 text-xs font-bold">{websiteCreated?"Cancel":""}</button><button onClick={()=>createAccountWebsite(selectedTemplate)} className="nx-button">{websiteCreated?"Apply template":"Create website"} <ArrowUpRight size={14}/></button></div></div>;

  if (editing) return <div className="space-y-4"><button onClick={()=>setEditing(false)} className="text-xs font-black text-slate-600 hover:text-slate-900">← Back to website overview</button><WebsiteEditor onThemeSaved={(value)=>{setSelectedTemplate(value);setTheme(value);}}/></div>;

  const template = websiteTemplates.find((item)=>item.id===selectedTemplate) ?? websiteTemplates[0];
  return <div className="space-y-6"><header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-xs font-black uppercase tracking-[.16em] text-[#8a5d8f]">Your portfolio</p><h1 className="nx-display mt-2 text-4xl">My Website<span className="text-[#e85e9e]">.</span></h1><p className="mt-2 text-sm text-slate-600">One portfolio website, connected to your master profile.</p></div><div className="flex flex-wrap gap-2"><Link href="/dashboard/assistant?from=website" className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-4 py-2.5 text-xs font-black"><Sparkles size={14}/> AI assistant</Link><button onClick={()=>setShowTemplates(true)} className="rounded-full border-2 border-[#171717] px-4 py-2.5 text-xs font-bold">Change template</button><button onClick={()=>setEditing(true)} className="nx-button">Edit Website <ArrowUpRight size={14}/></button></div></header><section className="overflow-hidden rounded-2xl border-2 border-[#171717] bg-white shadow-[4px_4px_0_#171717]"><div className="border-b border-slate-200 px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-slate-400">Website preview · {template.name} template</div><div className="mx-auto max-w-3xl px-6 py-16 sm:px-12 sm:py-20"><div className="h-1.5 w-14 rounded-full" style={{background:template.id==="navy"?"#142D52":template.id==="blue"?"#356AE6":template.id==="forest"?"#176B57":"#6547A5"}}/><h2 className="mt-6 text-4xl font-black tracking-tight">{accountProfile?.first_name ?? firstName} {accountProfile?.last_name ?? lastName}</h2><p className="mt-3 text-sm font-semibold text-slate-600">{accountProfile?.headline ?? headline}</p><p className="mt-7 max-w-2xl text-sm leading-7 text-slate-600">{accountProfile?.summary ?? summary}</p><div className="mt-12 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-[#f5f2eb] p-5"><p className="text-xs font-black">Experience</p><p className="mt-2 text-[10px] text-slate-500">Profile-linked content</p></div><div className="rounded-xl bg-[#f5f2eb] p-5"><p className="text-xs font-black">Selected projects</p><p className="mt-2 text-[10px] text-slate-500">Your customized projects stay here</p></div></div></div></section><p className="text-[10px] text-slate-500">Profile-linked details update automatically. Your custom website sections and design are preserved.</p></div>;
}
