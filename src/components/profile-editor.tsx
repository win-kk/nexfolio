/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { demoPortfolioContent, demoResumeDocument } from "@/lib/demo-content";
import { formatEducationEnd, formatExperienceEnd, formatMonthYear, formatYear } from "@/lib/dates";
import {
  ArrowUpRight, BriefcaseBusiness, CheckCircle2, CirclePlus, GraduationCap,
  Save, Sparkles, Trash2, UserRound,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipInput } from "@/components/ui/chip-input";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Experience = { id: string | number; role: string; company: string; location: string; start: string; end: string; description: string };
type Education = { id: string | number; school: string; degree: string; field: string; start: string; end: string };
type ProfileProject = { id: string | number; title: string; description: string; projectUrl: string; technologies: string };

const sections = [
  { id: "personal", label: "Personal" },
  { id: "summary", label: "Summary" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "more", label: "More" },
];

export default function ProfileEditor() {
  const configuredAccount = isSupabaseConfigured();
  const [accountMode, setAccountMode] = useState(false);
  const [accountLoading, setAccountLoading] = useState(true);
  const demoEnabled = !configuredAccount || (!accountLoading && !accountMode);
  const [firstName, setFirstName] = useDemoState("nexfolio-demo-first-name", configuredAccount ? "" : "Alex", demoEnabled);
  const [lastName, setLastName] = useDemoState("nexfolio-demo-last-name", configuredAccount ? "" : "Morgan", demoEnabled);
  const [headline, setHeadline] = useDemoState("nexfolio-demo-headline", configuredAccount ? "" : "Software Engineering Student | Full-stack Developer", demoEnabled);
  const [email, setEmail] = useDemoState("nexfolio-demo-email", configuredAccount ? "" : "alex.morgan@example.com", demoEnabled);
  const [location, setLocation] = useDemoState("nexfolio-demo-location", configuredAccount ? "" : "Chiang Mai, Thailand", demoEnabled);
  const [website, setWebsite] = useDemoState("nexfolio-demo-website", configuredAccount ? "" : demoResumeDocument.profile.website_url, demoEnabled);
  const [summary, setSummary] = useDemoState("nexfolio-demo-summary", configuredAccount ? "" : demoResumeDocument.profile.summary, demoEnabled);
  const [skills, setSkills] = useDemoState("nexfolio-demo-skills", configuredAccount ? "" : demoResumeDocument.profile.skills.join(", "), demoEnabled);
  const [projects, setProjects] = useDemoState("nexfolio-demo-projects", configuredAccount ? "" : demoResumeDocument.projects.map((item) => item.title).join("\n"), demoEnabled);
  const [profileProjects, setProfileProjects] = useDemoState<ProfileProject[]>("nexfolio-demo-profile-projects", configuredAccount ? [] : demoResumeDocument.projects.map((item, index) => ({ id: index + 1, title: item.title, description: item.description, projectUrl: item.project_url, technologies: "" })), demoEnabled);
  const [certifications, setCertifications] = useDemoState("nexfolio-demo-certifications", configuredAccount ? "" : demoPortfolioContent.profile.certifications.join(", "), demoEnabled);
  const [languages, setLanguages] = useDemoState("nexfolio-demo-languages", configuredAccount ? "" : "English, Thai", demoEnabled);
  const [socialLinks, setSocialLinks] = useDemoState("nexfolio-demo-social-links", "", demoEnabled);
  const [experiences, setExperiences] = useDemoState<Experience[]>("nexfolio-demo-experiences", configuredAccount ? [] : demoResumeDocument.experiences.map((item, index) => ({ id: index + 1, role: item.role, company: item.company, location: item.location, start: item.start_date, end: item.end_date, description: item.description })), demoEnabled);
  const [education, setEducation] = useDemoState<Education[]>("nexfolio-demo-education", configuredAccount ? [] : demoResumeDocument.education.map((item, index) => ({ id: index + 1, school: item.school, degree: item.degree, field: item.field, start: item.start_date, end: item.end_date })), demoEnabled);
  const [saved, setSaved] = useState(false);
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
          <p className="text-label font-bold uppercase tracking-[0.16em] text-muted">Master career profile</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">Your story, all in one place.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Add your career information once. You’ll be able to reuse selected details across resumes and your website.</p>
        </div>
        <p className="text-sm font-bold text-ink">Private by default</p>
      </div>

      {accountLoading ? <Alert>Checking your account profile…</Alert> : null}
      {accountError ? <Alert tone="danger">{accountError}</Alert> : null}
      {!accountMode ? <Alert tone="warning">This is a sample profile for the public demo. Edits stay in this browser only.</Alert> : null}

      <nav aria-label="Profile sections" className="sticky top-[4.5rem] z-10 -mx-4 flex gap-2 overflow-x-auto bg-canvas px-4 py-2 lg:hidden">
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`} className="shrink-0 rounded-pill border border-hairline bg-white px-3 py-2 text-sm font-bold">
            {section.label}
          </a>
        ))}
      </nav>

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
          if (accountLoading) return;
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
          <Card id="personal" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center gap-3 border-b border-hairline pb-4">
              <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><UserRound size={17}/></span>
              <div><h2 className="text-lg font-semibold">Personal information</h2><p className="mt-0.5 text-sm text-muted">How people can identify and contact you.</p></div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input label="First name" value={firstName} onChange={(e) => changed(setFirstName,e.target.value)} placeholder="e.g. Jordan" />
              <Input label="Last name" value={lastName} onChange={(e) => changed(setLastName,e.target.value)} placeholder="e.g. Lee" />
              <div className="sm:col-span-2"><Input label="Professional headline" value={headline} onChange={(e) => changed(setHeadline,e.target.value)} placeholder="e.g. Software Engineering Student | Frontend Developer" /></div>
              <Input label="Email address" type="email" value={email} onChange={(e) => changed(setEmail,e.target.value)} placeholder="you@example.com" />
              <Input label="Location" value={location} onChange={(e) => changed(setLocation,e.target.value)} placeholder="City, Country" />
              <div className="sm:col-span-2"><Input label="Website or LinkedIn URL" hint="Optional" type="url" value={website} onChange={(e) => changed(setWebsite,e.target.value)} placeholder="https://..." /></div>
            </div>
          </Card>

          <Card id="summary" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><Sparkles size={17}/></span><div><h2 className="text-lg font-semibold">Professional summary</h2><p className="mt-0.5 text-sm text-muted">A short introduction to your experience and direction.</p></div></div>
            <div className="mt-5"><Textarea label="Summary" value={summary} maxLength={600} onChange={(e) => changed(setSummary,e.target.value)} placeholder="Write a concise introduction about your background, strengths, and the work you want to do..." /></div>
            <div className="mt-2 flex justify-between text-sm text-muted"><span>Focus on what you do, what you know, and what you want to contribute.</span><span>{summary.length}/600</span></div>
          </Card>

          <Card id="experience" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><BriefcaseBusiness size={17}/></span><div><h2 className="text-lg font-semibold">Work experience</h2><p className="mt-0.5 text-sm text-muted">Your roles, responsibilities, and achievements.</p></div></div><Button type="button" variant="secondary" size="sm" onClick={addExperience}><CirclePlus size={14}/> Add role</Button></div>
            {experiences.length === 0 ? <p className="mt-5 rounded-[16px] border border-dashed border-hairline px-4 py-7 text-center text-sm text-muted">No experience added yet. Include internships, part-time work, freelance projects, or relevant roles.</p> : <div className="mt-5 space-y-5">{experiences.map((item,index)=><div key={item.id} className="rounded-[16px] border border-hairline p-4"><div className="mb-4 flex items-center justify-between"><p className="text-sm font-bold">Position {index+1}</p><button type="button" aria-label="Remove experience" onClick={()=>{setExperiences((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-10 w-10 place-items-center rounded-pill text-danger"><Trash2 size={16}/></button></div><div className="grid gap-3 sm:grid-cols-2"><Input label="Job title" value={item.role} onChange={(e)=>updateExperience(item.id,"role",e.target.value)} placeholder="Job title"/><Input label="Company" value={item.company} onChange={(e)=>updateExperience(item.id,"company",e.target.value)} placeholder="Company name"/><Input label="Location" value={item.location} onChange={(e)=>updateExperience(item.id,"location",e.target.value)} placeholder="City or Remote"/><div className="grid grid-cols-2 gap-2"><Input label="Start date" hint="MM/YYYY" value={item.start} onChange={(e)=>updateExperience(item.id,"start",e.target.value)} placeholder="MM/YYYY"/><Input label="End date" hint="MM/YYYY or Present" value={item.end} onChange={(e)=>updateExperience(item.id,"end",e.target.value)} placeholder="Present"/></div><div className="sm:col-span-2"><Textarea label="Description and achievements" value={item.description} onChange={(e)=>updateExperience(item.id,"description",e.target.value)} placeholder="Describe your responsibilities and measurable impact..."/></div></div></div>)}</div>}
          </Card>

          <Card id="education" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><GraduationCap size={17}/></span><div><h2 className="text-lg font-semibold">Education</h2><p className="mt-0.5 text-sm text-muted">Degrees, institutions, and academic achievements.</p></div></div><Button type="button" variant="secondary" size="sm" onClick={addEducation}><CirclePlus size={14}/> Add education</Button></div>
            {education.length === 0 ? <p className="mt-5 rounded-[16px] border border-dashed border-hairline px-4 py-7 text-center text-sm text-muted">No education added yet.</p> : <div className="mt-5 space-y-4">{education.map((item,index)=><div key={item.id} className="rounded-[16px] border border-hairline p-4"><div className="mb-4 flex items-center justify-between"><p className="text-sm font-bold">Education {index+1}</p><button type="button" aria-label="Remove education" onClick={()=>{setEducation((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-10 w-10 place-items-center rounded-pill text-danger"><Trash2 size={16}/></button></div><div className="grid gap-3 sm:grid-cols-2"><Input label="Institution" value={item.school} onChange={(e)=>updateEducation(item.id,"school",e.target.value)} placeholder="University or school"/><Input label="Degree or qualification" value={item.degree} onChange={(e)=>updateEducation(item.id,"degree",e.target.value)} placeholder="Bachelor's degree"/><Input label="Field of study" value={item.field} onChange={(e)=>updateEducation(item.id,"field",e.target.value)} placeholder="Software Engineering"/><div className="grid grid-cols-2 gap-2"><Input label="Start year" hint="YYYY" value={item.start} onChange={(e)=>updateEducation(item.id,"start",e.target.value)} placeholder="2023"/><Input label="End year" hint="YYYY or Present" value={item.end} onChange={(e)=>updateEducation(item.id,"end",e.target.value)} placeholder="2027"/></div></div></div>)}</div>}
          </Card>

          <Card id="skills" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><Sparkles size={17}/></span><div><h2 className="text-lg font-semibold">Skills</h2><p className="mt-0.5 text-sm text-muted">Add skills as chips. They still save as one list.</p></div></div>
            <div className="mt-5"><ChipInput label="Skills" value={skills} onChange={(value)=>changed(setSkills,value)} /></div>
          </Card>

          <Card id="projects" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-lg font-semibold">Projects</h2><p className="mt-1 text-sm text-muted">Add project details once and reuse them in resumes and your portfolio.</p></div>
              <Button type="button" variant="secondary" size="sm" onClick={addProfileProject}><CirclePlus size={14}/> Add project</Button>
            </div>
            {profileProjects.length === 0 ? <p className="mt-4 rounded-[16px] border border-dashed border-hairline px-4 py-6 text-center text-sm text-muted">No projects added yet.</p> : <div className="mt-4 space-y-4">
              {profileProjects.map((item,index)=><div key={item.id} className="rounded-[16px] border border-hairline p-4">
                <div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold">Project {index+1}</p><button type="button" aria-label="Remove project" onClick={()=>{setProfileProjects((items)=>items.filter((entry)=>entry.id!==item.id));setSaved(false);}} className="grid h-10 w-10 place-items-center rounded-pill text-danger"><Trash2 size={16}/></button></div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label="Project name" value={item.title} onChange={(e)=>updateProfileProject(item.id,"title",e.target.value)} placeholder="Project name"/>
                  <Input label="Project URL" type="url" value={item.projectUrl} onChange={(e)=>updateProfileProject(item.id,"projectUrl",e.target.value)} placeholder="https://..."/>
                  <div className="sm:col-span-2"><Textarea label="Description" value={item.description} onChange={(e)=>updateProfileProject(item.id,"description",e.target.value)} placeholder="What did you build? What was your contribution?"/></div>
                  <div className="sm:col-span-2"><Input label="Technologies" value={item.technologies} onChange={(e)=>updateProfileProject(item.id,"technologies",e.target.value)} placeholder="React, TypeScript, Supabase"/></div>
                </div>
              </div>)}
            </div>}
          </Card>

          <Card id="more" className="scroll-mt-28 p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-hairline bg-canvas"><BriefcaseBusiness size={17}/></span><div><h2 className="text-lg font-semibold">More about you</h2><p className="mt-0.5 text-sm text-muted">Optional details you can complete whenever you are ready.</p></div></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input label="Certifications" value={certifications} onChange={(e)=>changed(setCertifications,e.target.value)} placeholder="Certificates and credentials"/>
              <Input label="Languages" value={languages} onChange={(e)=>changed(setLanguages,e.target.value)} placeholder="English, Burmese, Thai..."/>
              <Input label="Social links" value={socialLinks} onChange={(e)=>changed(setSocialLinks,e.target.value)} placeholder="LinkedIn, GitHub, personal site"/>
            </div>
          </Card>

          <Card className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div className="text-sm text-muted">{saved ? <span className="inline-flex items-center font-bold text-success"><CheckCircle2 size={14} className="mr-1.5"/> {accountMode ? "Profile saved to your account." : "Profile saved in this browser."} Resumes and Website are now unlocked.</span> : "Your profile is private until you choose to publish it."}</div>
            <div className="flex flex-col items-start gap-2 sm:items-end">{validationMessage ? <p role="alert" className="max-w-md text-sm font-bold text-danger">{validationMessage}</p> : null}<Button type="submit" data-testid="profile-save" disabled={saving || accountLoading}><Save size={14}/> {saving ? "Saving…" : profileCreated ? "Save profile" : "Save and unlock workspace"}</Button></div>
          </Card>
        </form>

        <aside aria-label="Profile summary" className="space-y-4 xl:sticky xl:top-28">
          <Card className="p-5">
            <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Profile completeness</h2><span className="text-sm font-bold">{completion}%</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-pill bg-canvas"><div className="h-full rounded-pill bg-accent transition-all" style={{width: completion+"%"}}/></div>
            <p className="mt-3 text-sm leading-6 text-muted">A complete profile gives you more useful content to choose from when creating resumes.</p>
            <div className="mt-5 space-y-3 border-t border-hairline pt-4">
              {[["Personal details",Boolean(firstName&&lastName&&headline)],["Contact information",Boolean(email&&location)],["Professional summary",Boolean(summary)],["Work experience",experiences.length>0],["Education",education.length>0],["Skills",Boolean(skills)]].map(([label,done])=><div key={String(label)} className="flex items-center gap-2 text-sm"><CheckCircle2 size={14} className={done?"text-success":"text-muted"}/><span className={done?"font-bold":"text-muted"}>{String(label)}</span></div>)}
            </div>
          </Card>
          <Card tone="blue" className="p-5">
            <div className="flex items-center gap-2"><Sparkles size={15}/><p className="text-sm font-bold">Make every detail count</p></div>
            <p className="mt-3 text-sm leading-6">Use clear role titles and describe outcomes, not only responsibilities. Add numbers only when they reflect your real results.</p>
            <Link href="/dashboard/assistant?from=profile" className="mt-4 inline-flex items-center gap-1 text-sm font-bold underline">Open career assistant <ArrowUpRight size={12}/></Link>
          </Card>
          <Card className="p-5">
            <p className="text-sm font-bold">Your information stays yours</p>
            <p className="mt-2 text-sm leading-6 text-muted">Public resumes omit contact details unless you opt in when publishing.</p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
