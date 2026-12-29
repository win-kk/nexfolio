"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";

export default function DemoSettings() {
  const [confirming, setConfirming] = useState(false);
  const [reset, setReset] = useState(false);

  function resetDemo() {
    const keys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith("nexfolio-demo-")) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
    setReset(true);
    setConfirming(false);
    window.setTimeout(() => window.location.reload(), 700);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <p className="text-label font-semibold uppercase tracking-[0.12em] text-muted">Workspace preferences</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Manage your Nexfolio workspace and account session.</p>
      </div>
      <section className="rounded-[12px] border border-hairline bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck size={19} className="mt-0.5 text-success" />
          <div>
            <h2 className="text-sm font-bold text-ink">Your demo data stays in this browser</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Profile edits, resume configurations, and portfolio settings are stored locally on this device. They are not uploaded to a Nexfolio account or shared with other visitors. Avoid entering sensitive personal information.</p>
          </div>
        </div>
      </section>
      <section className="rounded-[12px] border border-hairline bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f8e8e8] text-danger"><RotateCcw size={18} /></span>
          <div className="flex-1">
            <h2 className="text-sm font-bold text-ink">Reset demo workspace</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Restore the original sample profile, resumes, and portfolio settings. This only clears Nexfolio demo data saved in this browser. It does not affect the website or other visitors.</p>
            {reset ? <p role="status" className="mt-4 inline-flex items-center text-sm font-semibold text-success"><CheckCircle2 size={14} className="mr-2" /> Demo reset. Reloading…</p> : confirming ? (
              <div className="mt-5 rounded-[10px] border border-hairline bg-[#f8e8e8] p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0 text-danger" />
                  <p className="text-sm leading-5 text-danger">This will remove your edits in this browser and restore the original demo sample. Continue?</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={resetDemo} className="rounded-[10px] bg-danger px-3.5 py-2 text-sm font-bold text-white">Yes, reset demo</button>
                  <button onClick={() => setConfirming(false)} className="rounded-[10px] border border-hairline bg-white px-3.5 py-2 text-sm font-bold text-ink">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setConfirming(true)} className="mt-4 rounded-[10px] border border-hairline px-3.5 py-2.5 text-sm font-bold text-danger">Reset sample data</button>
            )}
          </div>
        </div>
      </section>
      <p className="text-sm leading-5 text-muted">Nexfolio public demo · Browser-local storage · No account required</p>
    </div>
  );
}
