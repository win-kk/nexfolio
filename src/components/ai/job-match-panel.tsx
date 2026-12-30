"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { readDemoProfile, readNdjson } from "@/lib/ai/client";
import type { JobMatchResult } from "@/lib/ai/types";

const DEFAULT_ROLE = "Frontend Developer Intern";
const DEFAULT_JD = "We are looking for a curious developer with experience in React, TypeScript, JavaScript, REST APIs, Git, responsive design, accessibility, and testing. Strong communication and problem-solving skills are important.";

export function JobMatchPanel() {
  const [role, setRole] = useState(DEFAULT_ROLE);
  const [jobDescription, setJobDescription] = useState(DEFAULT_JD);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobMatchResult | null>(null);
  const [partial, setPartial] = useState<Partial<JobMatchResult> | null>(null);
  const [sampleNotice, setSampleNotice] = useState("");

  async function analyze() {
    setLoading(true);
    setError("");
    setResult(null);
    setPartial(null);
    setSampleNotice("");
    setProgress("Starting comparison…");
    try {
      const response = await fetch("/api/ai/job-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          jobDescription,
          demoProfile: readDemoProfile(),
        }),
      });
      if (!response.ok && response.headers.get("content-type")?.includes("application/json")) {
        const payload = await response.json() as { error?: string };
        throw new Error(payload.error || "Could not analyze this job description.");
      }
      await readNdjson(response, (event) => {
        if (event.type === "progress" && typeof event.message === "string") setProgress(event.message);
        if (event.type === "partial" && event.partial && typeof event.partial === "object") {
          setPartial(event.partial as Partial<JobMatchResult>);
          setProgress("Streaming grounded matches…");
        }
        if (event.type === "result") {
          setResult(event.result as JobMatchResult);
          setPartial(null);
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
      setError(cause instanceof Error ? cause.message : "Could not analyze this job description.");
    } finally {
      setLoading(false);
    }
  }

  const view = result ?? partial;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.05fr_.95fr]">
      <Card className="p-5 sm:p-6">
        <h2 className="font-display text-2xl">Match a job description</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Paste a role description. Matches cite skills already saved on your profile.</p>
        <div className="mt-5 space-y-4">
          <Input label="Target role" value={role} onChange={(event) => setRole(event.target.value)} />
          <Textarea label="Job description" rows={9} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} />
        </div>
        <Button className="mt-5" onClick={analyze} loading={loading} disabled={!jobDescription.trim()}>
          Analyze match
        </Button>
      </Card>

      <div className="space-y-4">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Profile-grounded match</h2>
            <Badge>Not a hiring score</Badge>
          </div>
          {error ? <div className="mt-4"><Alert tone="danger">{error}</Alert></div> : null}
          {sampleNotice ? <div className="mt-4"><Alert tone="warning">{sampleNotice}</Alert></div> : null}
          {progress ? <p className="mt-4 text-sm text-muted" role="status">{progress}</p> : null}
          {!view && !progress && !error ? (
            <p className="mt-6 text-sm leading-6 text-muted">Your analysis will appear here after you paste a job description.</p>
          ) : null}
          {view?.refused ? <div className="mt-4"><Alert tone="warning">{view.refusalReason}</Alert></div> : null}
          {view && !view.refused ? (
            <div className="mt-5 space-y-5">
              {view.summary ? <p className="text-sm leading-6">{view.summary}</p> : null}
              <section>
                <h3 className="text-sm font-bold">Matched skills</h3>
                <div className="mt-2 space-y-2">
                  {(view.matchedSkills ?? []).length ? (view.matchedSkills ?? []).map((item) => (
                    <div key={item.skill} className="rounded-sheet border border-hairline bg-surface px-3 py-2">
                      <p className="text-sm font-bold">{item.skill}</p>
                      <p className="mt-1 text-sm text-muted">{item.evidence}</p>
                    </div>
                  )) : <p className="text-sm text-muted">No saved skills matched this description yet.</p>}
                </div>
              </section>
              <section>
                <h3 className="text-sm font-bold">Missing skills</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(view.missingSkills ?? []).length ? (view.missingSkills ?? []).map((item) => (
                    <Badge key={item.skill} tone="yellow">{item.skill}</Badge>
                  )) : <p className="text-sm text-muted">No missing skills were identified from the saved profile.</p>}
                </div>
              </section>
              {(view.gapNotes ?? []).length ? (
                <section>
                  <h3 className="text-sm font-bold">Gap notes</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
                    {(view.gapNotes ?? []).map((note) => <li key={note}>{note}</li>)}
                  </ul>
                </section>
              ) : null}
              <Alert>{view.disclaimer || "This comparison is not a hiring score. Review the job requirements and only claim skills you can honestly demonstrate."}</Alert>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
