import type { Metadata } from "next";
import { ResumeTailorPanel } from "@/components/ai/resume-tailor-panel";
import ResumeManager from "@/components/resume-manager";

export const metadata: Metadata = {
  title: "Resumes",
  description: "Create and tailor resumes from your Nexfolio profile.",
};

export default function ResumesPage() {
  return (
    <div className="space-y-8">
      <ResumeManager />
      <section className="space-y-3">
        <h2 className="font-display text-2xl">AI resume tailoring</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          Suggest summary and bullet edits for one resume. Accept or reject each change. Only that resume document is updated.
        </p>
        <ResumeTailorPanel />
      </section>
    </div>
  );
}
