"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { applyResumeEdit, demoResumeDocument, readDemoProfile, readDemoResumes, readNdjson, type DemoResume } from "@/lib/ai/client";
import type { ResumeDocument, ResumeEdit, ResumeTailorResult } from "@/lib/ai/types";

const DEFAULT_JD = "We are looking for a curious developer with experience in React, TypeScript, JavaScript, REST APIs, Git, responsive design, accessibility, and testing.";

type ResumeOption = { id: string; name: string; role: string; document: ResumeDocument; raw: unknown };

export function ResumeTailorPanel() {
  const [jobDescription, setJobDescription] = useState(DEFAULT_JD);
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [accountMode, setAccountMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<ResumeTailorResult | null>(null);
  const [sampleNotice, setSampleNotice] = useState("");
  const [decisions, setDecisions] = useState<Record<string, "accepted" | "rejected">>({});

  useEffect(() => {
    let active = true;
    async function load() {
      const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
      if (configured) {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data, error: loadError } = await supabase.from("resumes").select("id,name,target_role,content").eq("user_id", user.id).order("updated_at", { ascending: false });
            if (loadError) throw loadError;
            if (!active) return;
            const options = (data ?? []).map((row) => ({
              id: String(row.id),
              name: row.name,
              role: row.target_role ?? "",
              document: demoResumeDocument({ id: row.id, name: row.name, role: row.target_role ?? "", document: row.content }, readDemoProfile()),
              raw: row.content,
            }));
            setAccountMode(true);
            setResumes(options);
            setResumeId(options[0]?.id ?? "");
            return;
          }
        } catch (cause) {
          if (active) setError(cause instanceof Error ? cause.message : "Could not load saved resumes.");
        }
      }
      if (!active) return;
      const profile = readDemoProfile();
      const options = readDemoResumes().map((resume: DemoResume) => ({
        id: String(resume.id),
        name: resume.name,
        role: resume.role,
        document: demoResumeDocument(resume, profile),
        raw: resume,
      }));
      setResumes(options);
      setResumeId(options[0]?.id ?? "");
    }
    load();
    return () => { active = false; };
  }, []);

  const selected = useMemo(() => resumes.find((item) => item.id === resumeId) ?? null, [resumes, resumeId]);

  async function suggest() {
    if (!selected) return;
    setLoading(true);
    setError("");
    setNotice("");
    setResult(null);
    setSampleNotice("");
    setDecisions({});
    setProgress("Preparing grounded edits…");
    try {
      const response = await fetch("/api/ai/tailor-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selected.role,
          jobDescription,
          resumeId: accountMode ? selected.id : undefined,
          resume: selected.raw,
          demoProfile: readDemoProfile(),
        }),
      });
      if (!response.ok && response.headers.get("content-type")?.includes("application/json")) {
        const payload = await response.json() as { error?: string };
        throw new Error(payload.error || "Could not suggest resume edits.");
      }
      await readNdjson(response, (event) => {
        if (event.type === "progress" && typeof event.message === "string") setProgress(event.message);
        if (event.type === "partial") setProgress("Streaming suggested edits…");
        if (event.type === "result") {
          setResult(event.result as ResumeTailorResult);
          setProgress("");
          if (event.sample === true || event.mode === "sample") {
            setSampleNotice(typeof event.message === "string" ? event.message : "AI is temporarily unavailable, here's a sample analysis.");
          }
        }
        if (event.type === "error") {
          throw new Error(typeof event.message === "string" ? event.message : "The assistant could not complete this request.");
        }
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not suggest resume edits.");
    } finally {
      setLoading(false);
    }
  }

  async function decide(edit: ResumeEdit, decision: "accepted" | "rejected") {
    setDecisions((current) => ({ ...current, [edit.id]: decision }));
    if (decision === "rejected" || !selected) return;

    const nextDocument = applyResumeEdit(selected.document, edit);
    try {
      if (accountMode) {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const current = selected.raw && typeof selected.raw === "object" ? selected.raw as Record<string, unknown> : {};
        const profile = current.profile && typeof current.profile === "object" ? current.profile as Record<string, unknown> : {};
        const currentExperiences = Array.isArray(current.experiences) ? current.experiences as Record<string, unknown>[] : [];
        const currentProjects = Array.isArray(current.projects) ? current.projects as Record<string, unknown>[] : [];
        const nextContent = {
          ...current,
          profile: { ...profile, summary: nextDocument.summary },
          experiences: nextDocument.experiences.map((item, index) => ({
            ...(currentExperiences[index] ?? {}),
            role: item.role, company: item.company, location: item.location,
            start_date: item.startDate, end_date: item.endDate, description: item.description,
          })),
          projects: nextDocument.projects.map((item, index) => ({
            ...(currentProjects[index] ?? {}),
            title: item.title, description: item.description,
          })),
        };
        const { error: saveError } = await supabase.from("resumes").update({ content: nextContent }).eq("id", selected.id).eq("user_id", user.id);
        if (saveError) throw saveError;
        setResumes((items) => items.map((item) => item.id === selected.id ? { ...item, document: nextDocument, raw: nextContent } : item));
      } else {
        const stored = readDemoResumes();
        const nextStored = stored.map((item) => {
          if (String(item.id) !== selected.id) return item;
          const current = item.document && typeof item.document === "object" ? item.document as Record<string, unknown> : {};
          const profile = current.profile && typeof current.profile === "object" ? current.profile as Record<string, unknown> : {};
          return {
            ...item,
            document: {
              ...current,
              profile: { ...profile, summary: nextDocument.summary },
              experiences: nextDocument.experiences.map((experience, index) => ({
                ...((Array.isArray(current.experiences) ? current.experiences[index] : {}) as Record<string, unknown>),
                role: experience.role,
                company: experience.company,
                location: experience.location,
                start_date: experience.startDate,
                end_date: experience.endDate,
                description: experience.description,
              })),
              projects: nextDocument.projects.map((project, index) => ({
                ...((Array.isArray(current.projects) ? current.projects[index] : {}) as Record<string, unknown>),
                title: project.title,
                description: project.description,
              })),
            },
          };
        });
        window.localStorage.setItem("nexfolio-demo-resumes", JSON.stringify(nextStored));
        window.dispatchEvent(new Event("nexfolio-demo-state-change"));
        setResumes((items) => items.map((item) => item.id === selected.id ? { ...item, document: nextDocument } : item));
      }
      setNotice("Accepted edit saved to this resume only.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the accepted edit.");
    }
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_.95fr]">
      <Card className="p-5 sm:p-6">
        <h2 className="font-display text-2xl">Tailor one resume</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Suggestions rewrite existing summary or bullet text. Accept or reject each edit. Other resumes stay unchanged.</p>
        <div className="mt-5 space-y-4">
          <Select label="Resume" value={resumeId} onChange={(event) => setResumeId(event.target.value)}>
            {resumes.length ? resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.name}</option>) : <option value="">No resumes yet</option>}
          </Select>
          <Textarea label="Job description" rows={8} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} />
        </div>
        <Button className="mt-5" onClick={suggest} loading={loading} disabled={!selected || !jobDescription.trim()}>
          Suggest edits
        </Button>
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl">Suggested edits</h2>
          <Badge>Accept or reject</Badge>
        </div>
        {error ? <div className="mt-4"><Alert tone="danger">{error}</Alert></div> : null}
        {sampleNotice ? <div className="mt-4"><Alert tone="warning">{sampleNotice}</Alert></div> : null}
        {notice ? <div className="mt-4"><Alert tone="success">{notice}</Alert></div> : null}
        {progress ? <p className="mt-4 text-sm text-muted" role="status">{progress}</p> : null}
        {result?.refused ? <div className="mt-4"><Alert tone="warning">{result.refusalReason}</Alert></div> : null}
        {result && !result.refused && result.edits.length === 0 ? <p className="mt-4 text-sm text-muted">No grounded edits were suggested for this resume.</p> : null}
        <div className="mt-4 space-y-4">
          {result?.edits.map((edit) => (
            <article key={edit.id} className="rounded-[10px] border border-hairline bg-white p-4">
              <p className="text-label font-bold uppercase tracking-[0.12em] text-muted">{edit.target}</p>
              <p className="mt-2 text-sm leading-6"><span className="font-bold">Current: </span>{edit.original}</p>
              <p className="mt-2 text-sm leading-6"><span className="font-bold">Suggested: </span>{edit.suggested}</p>
              <p className="mt-2 text-sm text-muted">{edit.reason}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => decide(edit, "accepted")} disabled={Boolean(decisions[edit.id])}>Accept</Button>
                <Button size="sm" variant="secondary" onClick={() => decide(edit, "rejected")} disabled={Boolean(decisions[edit.id])}>Reject</Button>
              </div>
              {decisions[edit.id] ? <p className="mt-2 text-sm text-muted">{decisions[edit.id] === "accepted" ? "Accepted" : "Rejected"}</p> : null}
            </article>
          ))}
        </div>
      </Card>
    </div>
  );
}
