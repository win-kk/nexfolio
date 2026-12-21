"use client";

import { useState } from "react";
import { signOut } from "@/app/auth/actions";
import { AlertTriangle, CheckCircle2, LogOut, RotateCcw, ShieldCheck } from "lucide-react";

const accountConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function SettingsPage() {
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

  return <div className="mx-auto max-w-3xl space-y-7">
    <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Workspace preferences</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-[#142D52]">Settings</h1><p className="mt-2 text-sm leading-6 text-slate-500">Manage your Nexfolio workspace and account session.</p></div>

    {accountConfigured ? <>
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6"><div className="flex items-start gap-3"><ShieldCheck size={19} className="mt-0.5 text-emerald-700"/><div><h2 className="text-sm font-bold text-emerald-900">Your account data is private by default</h2><p className="mt-2 text-xs leading-6 text-emerald-800">Your master profile, experiences, education, projects, and unpublished resumes are protected by account-level database policies. Public resumes and your portfolio are visible only when you publish them. Unpublish them at any time to revoke public access.</p></div></div></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700"><LogOut size={18}/></span><div className="flex-1"><h2 className="text-sm font-bold text-[#142D52]">Sign out</h2><p className="mt-2 text-xs leading-6 text-slate-500">End your current Nexfolio session on this device. Your saved account data will remain in your account.</p><form action={signOut} className="mt-4"><button className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700">Sign out of Nexfolio</button></form></div></div></section>
      <p className="text-[10px] leading-5 text-slate-400">Account settings · Data is stored in your connected Supabase project.</p>
    </> : <>
      <section className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6"><div className="flex items-start gap-3"><ShieldCheck size={19} className="mt-0.5 text-emerald-700"/><div><h2 className="text-sm font-bold text-emerald-900">Your demo data stays in this browser</h2><p className="mt-2 text-xs leading-6 text-emerald-800">Profile edits, resume configurations, and portfolio settings are stored locally on this device. They are not uploaded to a Nexfolio account or shared with other visitors. Avoid entering sensitive personal information.</p></div></div></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600"><RotateCcw size={18}/></span><div className="flex-1"><h2 className="text-sm font-bold text-[#142D52]">Reset demo workspace</h2><p className="mt-2 text-xs leading-6 text-slate-500">Restore the original sample profile, resumes, and portfolio settings. This only clears Nexfolio demo data saved in this browser. It does not affect the website or other visitors.</p>{reset?<p role="status" className="mt-4 inline-flex items-center text-xs font-semibold text-emerald-700"><CheckCircle2 size={14} className="mr-2"/> Demo reset. Reloading…</p>:confirming?<div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4"><div className="flex items-start gap-2"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-rose-600"/><p className="text-xs leading-5 text-rose-800">This will remove your edits in this browser and restore the original demo sample. Continue?</p></div><div className="mt-4 flex flex-wrap gap-2"><button onClick={resetDemo} className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700">Yes, reset demo</button><button onClick={()=>setConfirming(false)} className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button></div></div>:<button onClick={()=>setConfirming(true)} className="mt-4 rounded-lg border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50">Reset sample data</button>}</div></div></section>
      <p className="text-[10px] leading-5 text-slate-400">Nexfolio public demo · Browser-local storage · No account required</p>
    </>}
  </div>;
}
