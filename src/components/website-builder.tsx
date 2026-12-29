"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import {
  ArrowUpRight, Check, Eye, Globe2, ImagePlus, LockKeyhole, Plus,
  Settings2, Sparkles, Trash2,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PortfolioDocument, resolvePortfolioTheme } from "@/components/portfolio-document";
import { setWebsitePublication } from "@/app/dashboard/website/actions";
import { demoPortfolioContent, demoResumeDocument } from "@/lib/demo-content";
import { DEFAULT_WEBSITE_SECTIONS } from "@/lib/website-snapshot";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Project = { id: number; title: string; description: string; link: string };
type ExperienceRow = { role: string | null; company: string | null; location: string | null; start_date: string | null; end_date: string | null; description: string | null };
type EducationRow = { school: string | null; degree: string | null; field: string | null; start_date: string | null; end_date: string | null; description: string | null };
type ProfileProjectRow = { title: string | null; description: string | null; project_url: string | null; image_path?: string | null };
const sections = ["About me", "Experience", "Education", "Skills", "Selected projects", "Certifications", "Contact"];

const configuredAccount = isSupabaseConfigured();
const demoProjects: Project[] = [
  { id: 201, title: "Campus Connect", description: "A student community platform prototype designed to make campus resources and events easier to discover.", link: "https://github.com" },
  { id: 202, title: "Study Planner", description: "A responsive study planning tool with task organization, progress tracking, and a clean dashboard.", link: "https://github.com" },
];

function WebsiteEditor({ onThemeSaved }: { onThemeSaved: (theme: string) => void }) {
  const [accountMode, setAccountMode] = useState(false);
  const [tab, setTab] = useState<"editor" | "preview">("editor");
  const [accountLoading, setAccountLoading] = useState(true);
  const [portfolioReady, setPortfolioReady] = useState(!configuredAccount);
  const demoEnabled = !configuredAccount || (!accountLoading && !accountMode);
  const [saving, setSaving] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [publicSlug, setPublicSlug] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const [title, setTitle] = useDemoState("nexfolio-demo-site-title", configuredAccount ? "" : "Alex Morgan", demoEnabled);
  const [headline, setHeadline] = useDemoState("nexfolio-demo-site-headline", configuredAccount ? "" : "Software Engineering Student & Full-stack Developer", demoEnabled);
  const [about, setAbout] = useDemoState("nexfolio-demo-site-about", configuredAccount ? "" : "I enjoy turning ideas into useful digital products. I work across frontend and backend development, with a focus on accessible interfaces, maintainable code, and thoughtful user experiences.", demoEnabled);
  const [theme, setTheme] = useDemoState("nexfolio-demo-site-theme", "modern", demoEnabled);
  const [visibility, setVisibility] = useDemoState("nexfolio-demo-site-visibility", "Private", demoEnabled);
  const [enabled, setEnabled] = useDemoState<string[]>("nexfolio-demo-site-sections", DEFAULT_WEBSITE_SECTIONS, demoEnabled);
  const [projects, setProjects] = useDemoState<Project[]>("nexfolio-demo-site-projects", configuredAccount ? [] : demoProjects, demoEnabled);
  const [publishedPreview, setPublishedPreview] = useDemoState("nexfolio-demo-site-published", false, demoEnabled);
  const [notice, setNotice] = useState("");
  const [profileFirst] = useDemoState("nexfolio-demo-first-name", configuredAccount ? "" : "Alex", demoEnabled);
  const [profileLast] = useDemoState("nexfolio-demo-last-name", configuredAccount ? "" : "Morgan", demoEnabled);
  const [profileHeadline] = useDemoState("nexfolio-demo-headline", configuredAccount ? "" : "Software Engineering Student | Full-stack Developer", demoEnabled);
  const [profileSummary] = useDemoState("nexfolio-demo-summary", configuredAccount ? "" : "Add a short professional summary to your profile.", demoEnabled);
  const [titleLinked, setTitleLinked] = useDemoState("nexfolio-demo-site-title-linked", true, demoEnabled);
  const [headlineLinked, setHeadlineLinked] = useDemoState("nexfolio-demo-site-headline-linked", true, demoEnabled);
  const [aboutLinked, setAboutLinked] = useDemoState("nexfolio-demo-site-about-linked", true, demoEnabled);
  const [accountPreview, setAccountPreview] = useState<{
    experiences: typeof demoResumeDocument.experiences;
    education: typeof demoResumeDocument.education;
    skills: string[];
    email: string;
    website_url: string;
  } | null>(null);
  useEffect(() => {
    let active = true;
    async function loadWebsite() {
      if (!configuredAccount) { setAccountLoading(false); setPortfolioReady(true); return; }
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) { setAccountLoading(false); setPortfolioReady(true); return; }
        setAccountMode(true);
        setTitle(""); setHeadline(""); setAbout(""); setProjects([]); setEnabled(DEFAULT_WEBSITE_SECTIONS);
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
              avatar_path: accountProfile?.avatar_path ?? "",
            },
            experiences: visibleSections.includes("Experience") ? (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
            education: visibleSections.includes("Education") ? (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })) : [],
            profileProjects: visibleSections.includes("Selected projects") ? (profileProjects ?? []).map((item: ProfileProjectRow) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "", image_path: item.image_path ?? "" })) : [],
            avatar_path: accountProfile?.avatar_path ?? "",
            projects: visibleSections.includes("Selected projects") ? saved.projects ?? [] : [],
          };
          const { error: syncError } = await supabase.from("website_publications").update({ title: refreshedContent.title, draft_content: refreshedContent, selected_sections: visibleSections }).eq("user_id", user.id);
          if (syncError) throw syncError;
          if (typeof saved.publishedPreview === "boolean") setPublishedPreview(saved.publishedPreview);
        } else if (accountProfile) {
          setTitle([accountProfile.first_name, accountProfile.last_name].filter(Boolean).join(" "));
          setHeadline(accountProfile.headline ?? "");
          setAbout(accountProfile.summary ?? "");
          setEnabled(DEFAULT_WEBSITE_SECTIONS);
          setProjects([]);
        }
        setAccountPreview({
          experiences: (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" })),
          education: (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "" })),
          skills: Array.isArray(accountProfile?.skills) ? accountProfile.skills : [],
          email: accountProfile?.email ?? "",
          website_url: accountProfile?.website_url ?? "",
        });
        if (active) setPortfolioReady(true);
      } catch (cause) {
        if (active) setAccountError(cause instanceof Error ? cause.message : "Could not load your portfolio.");
      } finally { if (active) setAccountLoading(false); }
    }
    loadWebsite();
    return () => { active = false; };
  }, [setAbout, setAboutLinked, setEnabled, setHeadline, setHeadlineLinked, setProjects, setPublishedPreview, setTheme, setTitle, setTitleLinked, setVisibility]);
  

  async function toggleWebsitePublication() {
    if (!accountMode || !portfolioReady || accountLoading) { setAccountError("Public publishing requires a connected account."); return; }
    try {
      const nextPublic = !isPublic;
      // Publishing must persist the exact editor state being made public.
      if (nextPublic) {
        const saved = await saveWebsite();
        if (!saved) throw new Error("Your portfolio could not be saved, so it was not published. Fix the save error and try again.");
      }
      const result = await setWebsitePublication(nextPublic);
      if (result.error || !result.slug) throw new Error(result.error || "Could not update publishing settings.");
      setPublicSlug(result.slug); setIsPublic(Boolean(result.isPublic));
      setNotice(nextPublic ? "Your portfolio is published. Anyone with the link can view it." : "Your portfolio is now private. The public link no longer displays it.");
    } catch (cause) {
      setAccountError(cause instanceof Error ? cause.message : "Could not update publishing settings.");
    }
  }

  async function saveWebsite(): Promise<boolean> {
    if (accountLoading || (configuredAccount && !portfolioReady)) return false;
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

  const themeOptions = [
    { id: "minimal", name: "Minimal serif", description: "Quiet serif type on warm paper." },
    { id: "modern", name: "Modern sans", description: "Clean sans-serif layout for recruiters." },
    { id: "dark", name: "Dark", description: "A refined dark page with light type." },
  ];
  const selectedTheme = resolvePortfolioTheme(theme);
  const previewContent = {
    title, headline, about, theme, enabled, showFooter: true,
    projects: projects.map(({ title, description, link }) => ({ title, description, link })),
    experiences: accountMode ? accountPreview?.experiences ?? [] : demoResumeDocument.experiences,
    education: accountMode ? accountPreview?.education ?? [] : demoResumeDocument.education,
    profile: {
      skills: accountMode ? accountPreview?.skills ?? [] : demoPortfolioContent.profile.skills,
      certifications: [],
      email: enabled.includes("Contact") ? (accountMode ? accountPreview?.email ?? "" : demoPortfolioContent.profile.email) : "",
      website_url: enabled.includes("Contact") ? (accountMode ? accountPreview?.website_url ?? "" : demoPortfolioContent.profile.website_url) : "",
    },
  };

  function toggleSection(section: string) {
    setEnabled((items)=>items.includes(section)?items.filter((item)=>item!==section):[...items,section]);
  }

  function addProject() {
    setProjects((items)=>[...items,{id:Date.now(),title:"New project",description:"Add a short description of the project and your contribution.",link:""}]);
  }

  function updateProject(id:number,key:keyof Omit<Project,"id">,value:string) {
    setProjects((items)=>items.map((item)=>item.id===id?{...item,[key]:value}:item));
  }

  if (configuredAccount && accountError && !portfolioReady) return <Alert tone="danger">{accountError}</Alert>;
  if (configuredAccount && (!portfolioReady || accountLoading)) {
    return <Alert>Loading your saved portfolio…</Alert>;
  }

  return <div className="space-y-7">
    {accountLoading ? <Alert>Loading your saved portfolio…</Alert> : null}{accountError ? <Alert tone="danger">{accountError}</Alert> : null}
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-label font-bold uppercase tracking-[0.16em] text-muted">Publishing studio</p><h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">A home for your work.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Build a shareable digital resume and turn your projects into a portfolio as your career grows.</p></div><Button variant="secondary" size="sm" onClick={()=>{setTitleLinked(true);setHeadlineLinked(true);setAboutLinked(true);setNotice("Profile-linked fields will use your latest master profile details.");}}>Sync profile details</Button><span className="inline-flex w-fit items-center gap-2 rounded-pill border border-hairline bg-white px-3 py-2 text-sm font-bold"><Globe2 size={13}/> Free · One-page digital resume</span></div>

    <Alert tone="warning">Edit your portfolio and preview your changes. Profile-linked details follow your master profile; custom sections stay independent. Media uploads are not connected yet, so project cards show a media slot.</Alert>
    {notice ? <Alert tone="success">{notice}</Alert> : null}

    <Card className="flex flex-col gap-3 p-2 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-1"><Button variant={tab==="editor"?"primary":"ghost"} size="sm" onClick={()=>setTab("editor")}><Settings2 size={13}/> Editor</Button><Button data-testid="website-preview-tab" variant={tab==="preview"?"primary":"ghost"} size="sm" onClick={()=>setTab("preview")}><Eye size={13}/> Preview</Button></div><div className="flex items-center gap-2 px-2"><span className="text-sm font-bold text-muted">{accountMode ? "Account portfolio" : "Saved in this browser"}</span><Button onClick={saveWebsite} disabled={saving || accountLoading || !portfolioReady} size="sm">{saving ? "Saving…" : "Save changes"}</Button></div></Card>

    {tab==="editor"?<div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <Card className="p-5 sm:p-6"><h2 className="text-lg font-semibold">Homepage introduction</h2><p className="mt-1 text-sm text-muted">Set the first impression visitors see.</p><div className="mt-5 grid gap-4"><Input label="Display name" value={title} onChange={(e)=>{setTitle(e.target.value);setTitleLinked(false);}} /><Input label="Headline" value={headline} onChange={(e)=>{setHeadline(e.target.value);setHeadlineLinked(false);}} /><Textarea label="About" value={about} onChange={(e)=>{setAbout(e.target.value);setAboutLinked(false);}} rows={4} /></div></Card>

        <Card className="p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">Website sections</h2><p className="mt-1 text-sm text-muted">Choose which sections appear on your one-page website.</p></div><span className="text-sm font-bold text-muted">{enabled.length} selected</span></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{sections.map((section)=><label key={section} className="flex cursor-pointer items-center gap-3 rounded-[16px] border border-hairline px-3.5 py-3 text-sm font-bold"><input type="checkbox" checked={enabled.includes(section)} onChange={()=>toggleSection(section)} className="h-4 w-4"/>{section}</label>)}</div></Card>

        <Card className="p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold">Selected projects</h2><p className="mt-1 text-sm text-muted">Give visitors a closer look at work you are proud of.</p></div><Button variant="secondary" size="sm" onClick={addProject}><Plus size={13}/> Add project</Button></div>{projects.length===0?<div className="mt-4 rounded-[16px] border border-dashed border-hairline px-4 py-7 text-center"><ImagePlus size={20} className="mx-auto text-muted"/><p className="mt-2 text-sm font-bold">No projects added yet</p></div>:<div className="mt-4 space-y-3">{projects.map((project,index)=><div key={project.id} className="rounded-[16px] border border-hairline p-4"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold">Project {index+1}</p><button aria-label="Remove project" onClick={()=>setProjects((items)=>items.filter((item)=>item.id!==project.id))} className="grid h-10 w-10 place-items-center text-danger"><Trash2 size={16}/></button></div><div className="grid gap-3 sm:grid-cols-2"><Input label="Project name" value={project.title} onChange={(e)=>updateProject(project.id,"title",e.target.value)} /><Input label="Project link" value={project.link} onChange={(e)=>updateProject(project.id,"link",e.target.value)} placeholder="https://" /><div className="sm:col-span-2"><Textarea label="Description" value={project.description} onChange={(e)=>updateProject(project.id,"description",e.target.value)} rows={3} /></div></div></div>)}</div>}</Card>

        <Card className="p-5 sm:p-6"><h2 className="text-lg font-semibold">Visual identity</h2><p className="mt-1 text-sm text-muted">Choose one of three portfolio themes.</p><div className="mt-4 grid gap-3 sm:grid-cols-3">{themeOptions.map((option)=><button key={option.id} onClick={()=>setTheme(option.id)} aria-label={option.name+" theme"} aria-pressed={selectedTheme===option.id} className={`rounded-[10px] border p-3 text-left ${selectedTheme===option.id ?"border-ink/30 bg-[#EFEBE3]":"border-hairline"}`}><p className="text-sm font-bold">{option.name}</p><p className="mt-1 text-sm text-muted">{option.description}</p>{(selectedTheme===option.id)&&<Check size={12} className="mt-2"/>}</button>)}</div></Card>
      </div>
      <aside aria-label="Publishing settings" className="space-y-4 xl:sticky xl:top-28"><Card className="p-5"><h2 className="text-sm font-bold">Publishing settings</h2><div className="mt-4 rounded-[16px] bg-canvas p-3"><p className="text-sm font-bold">Privacy</p><p className="mt-1 text-sm leading-5 text-muted">{isPublic ? "Your portfolio is public. Anyone with its link can view it." : "Your portfolio is private until you publish it."}</p></div><div className="mt-4 rounded-[16px] bg-canvas p-3"><p className="text-sm font-bold">Your Nexfolio URL</p><p className="mt-1 break-all text-sm font-bold">{publicSlug ? `/p/${publicSlug}` : "/p/your-portfolio-slug"}</p></div><Button onClick={toggleWebsitePublication} disabled={!accountMode || saving || accountLoading || !portfolioReady} className="mt-4 w-full">{isPublic ? "Unpublish website" : "Publish website"}</Button>{isPublic && publicSlug ? <a href={`/p/${publicSlug}`} target="_blank" rel="noreferrer" className="mt-3 block break-all text-center text-sm font-bold underline">Open public website</a> : <p className="mt-2 text-center text-sm text-muted">{accountMode ? "Publishing is optional. Your site starts private." : "Connect Supabase to publish a public link."}</p>}</Card><Card tone="purple" className="p-5"><div className="flex items-center gap-2"><LockKeyhole size={15}/><p className="text-sm font-bold">Unlock a full portfolio</p></div><p className="mt-2 text-sm leading-6">Premium adds multi-page websites, detailed project pages, richer media, advanced design controls, and analytics.</p><span className="mt-3 inline-flex items-center text-sm font-bold">Premium feature <ArrowUpRight size={12} className="ml-1"/></span></Card></aside>
    </div>:<Card className="overflow-hidden"><div className="flex items-center justify-between border-b border-hairline px-5 py-3"><span className="text-sm font-bold">VISITOR PREVIEW</span><span className="text-sm text-muted">Same renderer as the public page</span></div><PortfolioDocument content={previewContent} theme={theme} preview /></Card>}
  </div>;
}

const websiteTemplates = [
  { id: "minimal", name: "Minimal serif", description: "Quiet serif type on warm paper." },
  { id: "modern", name: "Modern sans", description: "Clean sans-serif layout for recruiters." },
  { id: "dark", name: "Dark", description: "A refined dark page with light type." },
];

export default function WebsiteBuilder() {
  const [profileCreated] = useProfileStatus();
  const [websiteCreated, setWebsiteCreated] = useDemoState<boolean>("nexfolio-demo-site-created", false);
  const [selectedTemplate, setSelectedTemplate] = useDemoState<string>("nexfolio-demo-site-template", "modern");
  const [editing, setEditing] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [theme, setTheme] = useDemoState("nexfolio-demo-site-theme", "modern");
  const [accountProfile, setAccountProfile] = useState<{first_name:string;last_name:string;headline:string;summary:string} | null>(null);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountMode, setAccountMode] = useState(false);
  const [accountError, setAccountError] = useState("");
  const parentDemoEnabled = !configuredAccount || (!accountLoading && !accountMode);
  const [firstName] = useDemoState("nexfolio-demo-first-name", configuredAccount ? "" : "Alex", parentDemoEnabled);
  const [lastName] = useDemoState("nexfolio-demo-last-name", configuredAccount ? "" : "Morgan", parentDemoEnabled);
  const [headline] = useDemoState("nexfolio-demo-headline", configuredAccount ? "" : "Software Engineering Student | Full-stack Developer", parentDemoEnabled);
  const [summary] = useDemoState("nexfolio-demo-summary", configuredAccount ? "" : "Add a short professional summary to your profile.", parentDemoEnabled);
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
        avatar_path: profile?.avatar_path ?? "",
      };
      const publicExperiences = (work ?? []).map((item: ExperienceRow) => ({ role: item.role ?? "", company: item.company ?? "", location: item.location ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" }));
      const publicEducation = (study ?? []).map((item: EducationRow) => ({ school: item.school ?? "", degree: item.degree ?? "", field: item.field ?? "", start_date: item.start_date ?? "", end_date: item.end_date ?? "", description: item.description ?? "" }));
      const publicProjects = (profileProjects ?? []).map((item: ProfileProjectRow) => ({ title: item.title ?? "", description: item.description ?? "", project_url: item.project_url ?? "", image_path: item.image_path ?? "" }));
      const content = { profile: publicProfile, experiences: publicExperiences, education: publicEducation, profileProjects: publicProjects, avatar_path: profile?.avatar_path ?? "", title: [profile?.first_name, profile?.last_name].filter(Boolean).join(" "), headline: profile?.headline ?? "", about: profile?.summary ?? "", theme: template, visibility: "Private", enabled: enabledSections, projects: [], publishedPreview: false, titleLinked: true, headlineLinked: true, aboutLinked: true };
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

  if (accountLoading) return <Alert>Loading your portfolio…</Alert>;
  if (accountError) return <Alert tone="danger">{accountError}</Alert>;
  if (!profileCreated) return <Card className="mx-auto max-w-2xl p-7 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-[16px] border border-hairline bg-canvas"><LockKeyhole size={21}/></span><h1 className="mt-4 font-display text-3xl font-semibold">Your website is next.</h1><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Complete the essential details in your master profile before creating your portfolio website.</p><ButtonLink href="/dashboard/profile" className="mt-5">Complete your profile <ArrowUpRight size={14}/></ButtonLink></Card>;

  if (!websiteCreated || showTemplates) return <div className="space-y-6"><header><p className="text-label font-bold uppercase tracking-[.16em] text-muted">Portfolio studio</p><h1 className="mt-2 font-display text-4xl font-semibold">Choose your website style</h1><p className="mt-2 text-sm text-muted">Preview a design, then create your one main portfolio website from your master profile.</p></header><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{websiteTemplates.map((template)=> <article key={template.id} className={`relative rounded-[12px] border bg-white p-3 text-left ${resolvePortfolioTheme(selectedTemplate)===template.id?"border-ink/30":"border-hairline"}`}><div inert aria-hidden="true" className="pointer-events-none overflow-hidden rounded-[16px] border border-hairline"><PortfolioDocument content={accountMode ? { title: `${accountProfile?.first_name ?? ""} ${accountProfile?.last_name ?? ""}`.trim(), headline: accountProfile?.headline ?? "", about: accountProfile?.summary ?? "", theme: template.id, enabled: DEFAULT_WEBSITE_SECTIONS, projects: [], profile: { skills: [], certifications: [], email: "", website_url: "" } } : {...demoPortfolioContent, title: `${firstName} ${lastName}`, headline, about: summary, theme: template.id}} theme={template.id} preview /></div><p className="mt-3 text-sm font-bold">{template.name}</p><p className="mt-1 text-sm leading-5 text-muted">{template.description}</p><button type="button" aria-pressed={resolvePortfolioTheme(selectedTemplate)===template.id} onClick={()=>setSelectedTemplate(template.id)} className="mt-2 inline-flex items-center gap-1 text-sm font-bold after:absolute after:inset-0 after:content-['']">{resolvePortfolioTheme(selectedTemplate)===template.id?<><Check size={12}/> Selected</>:"Preview design"}</button></article>)}</div><div className="flex flex-wrap justify-end gap-2">{websiteCreated ? <Button variant="secondary" onClick={()=>{setSelectedTemplate(theme);setShowTemplates(false);}}>Cancel</Button> : null}<Button onClick={()=>createAccountWebsite(selectedTemplate)}>{websiteCreated?"Apply template":"Create website"} <ArrowUpRight size={14}/></Button></div></div>;

  if (editing) return <div className="space-y-4"><Button variant="ghost" size="sm" onClick={()=>setEditing(false)}>← Back to website overview</Button><WebsiteEditor onThemeSaved={(value)=>{setSelectedTemplate(value);setTheme(value);}}/></div>;

  const template = websiteTemplates.find((item)=>item.id===resolvePortfolioTheme(selectedTemplate)) ?? websiteTemplates[1];
  return <div className="space-y-6"><header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-label font-bold uppercase tracking-[.16em] text-muted">Your portfolio</p><h1 className="mt-2 font-display text-4xl font-semibold">My Website</h1><p className="mt-2 text-sm text-muted">One portfolio website, connected to your master profile.</p></div><div className="flex flex-wrap gap-2"><ButtonLink href="/dashboard/assistant?from=website" variant="secondary"><Sparkles size={14}/> Career assistant</ButtonLink><Button variant="secondary" onClick={()=>setShowTemplates(true)}>Change template</Button><Button onClick={()=>setEditing(true)}>Edit Website <ArrowUpRight size={14}/></Button></div></header><Card className="overflow-hidden"><div className="border-b border-hairline px-5 py-3 text-sm font-bold">Website preview · {template.name} template</div><PortfolioDocument content={accountMode ? { title: `${accountProfile?.first_name ?? ""} ${accountProfile?.last_name ?? ""}`.trim(), headline: accountProfile?.headline ?? "", about: accountProfile?.summary ?? "", theme: selectedTemplate, enabled: DEFAULT_WEBSITE_SECTIONS, projects: [], profile: { skills: [], certifications: [], email: "", website_url: "" } } : {...demoPortfolioContent, title: `${firstName} ${lastName}`, headline, about: summary, theme: selectedTemplate}} theme={selectedTemplate} preview /></Card><p className="text-sm text-muted">Profile-linked details update automatically. Your custom website sections and design are preserved.</p></div>;
}
