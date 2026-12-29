"use client";

import { useState } from "react";
import { JobMatchPanel } from "@/components/ai/job-match-panel";
import { ResumeTailorPanel } from "@/components/ai/resume-tailor-panel";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function AssistantPage() {
  const [tab, setTab] = useState<"match" | "tailor">("match");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-label font-bold uppercase tracking-[0.16em] text-muted">Career assistant</p>
        <h1 className="mt-2 font-display text-4xl tracking-[-0.04em]">Ground suggestions in your saved profile.</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Compare a job description with skills you already saved, then review resume edits one at a time. Signed-out demo uses sample responses and never calls an AI provider.
        </p>
      </div>

      <Alert>
        Suggestions never invent employers, degrees, dates, or metrics. A match is not a hiring score.
      </Alert>

      <div className="flex flex-wrap gap-2">
        <Button variant={tab === "match" ? "primary" : "secondary"} onClick={() => setTab("match")}>Job match</Button>
        <Button variant={tab === "tailor" ? "primary" : "secondary"} onClick={() => setTab("tailor")}>Resume tailoring</Button>
      </div>

      {tab === "match" ? <JobMatchPanel /> : <ResumeTailorPanel />}
    </div>
  );
}
