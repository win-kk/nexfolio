"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

import Link from "next/link";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { ArrowUpRight, CheckCircle2, FileText, Globe2, UserRound, LockKeyhole } from "lucide-react";

export default function DashboardPage() {
  const [profileCreated] = useProfileStatus();
  const [firstName] = useDemoState("nexfolio-demo-first-name", "Alex");
  const [lastName] = useDemoState("nexfolio-demo-last-name", "Morgan");
  const [headline] = useDemoState("nexfolio-demo-headline", "Software Engineering Student | Full-stack Developer");
  const [accountProfile, setAccountProfile] = useState<{first_name:string;last_name:string;headline:string} | null>(null);
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    let active = true;
    async function loadProfile() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data, error } = await supabase.from("profiles").select("first_name,last_name,headline").eq("id", user.id).maybeSingle();
        if (error) throw error;
        if (active && data) setAccountProfile(data);
      } catch { /* Keep the public demo greeting when no account profile is available. */ }
    }
    loadProfile();
    return () => { active = false; };
  }, []);
  const displayFirstName = accountProfile?.first_name ?? firstName;
  const displayLastName = accountProfile?.last_name ?? lastName;
  const displayHeadline = accountProfile?.headline ?? headline;
  const items = [
    { title: "Master profile", description: "Build your career foundation in one place.", href: "/dashboard/profile", icon: UserRound, available: true, tone: "nx-card-pink" },
    { title: "Your resumes", description: "Create tailored versions for different opportunities.", href: "/dashboard/resumes", icon: FileText, available: profileCreated, tone: "nx-card-blue" },
    { title: "Portfolio website", description: "Turn your profile into a professional online presence.", href: "/dashboard/website", icon: Globe2, available: profileCreated, tone: "nx-card-green" },
  ];
  return <div className="mx-auto max-w-6xl space-y-8">
    <header className="max-w-3xl">
      <p className="text-xs font-black uppercase tracking-[.16em] text-[#8a5d8f]">Your career workspace</p>
      <h1 className="nx-display mt-2 text-4xl leading-tight sm:text-5xl">{profileCreated ? "Your next chapter starts here." : "Start with your story."}<span className="text-[#e85e9e]">.</span></h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">{profileCreated ? "Your master profile is ready. Build resumes and a portfolio from one trusted source." : "Create one master profile first. Once the essentials are in place, your resume builder and portfolio website will unlock."}</p>
    </header>
    {profileCreated && <section className="nx-card flex flex-col gap-4 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.14em] text-slate-400">Master profile</p><h2 className="nx-display mt-1 text-2xl">{displayFirstName} {displayLastName}</h2><p className="mt-1 text-xs text-slate-600">{displayHeadline}</p></div><Link href="/dashboard/profile" className="nx-button shrink-0 !px-4 !py-2.5 text-xs">Edit Profile <ArrowUpRight size={14}/></Link></section>}
    {!profileCreated && <section className="nx-card nx-card-yellow flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#171717] bg-white"><UserRound size={21}/></span><div><p className="text-sm font-black">Step 1 · Create your master profile</p><p className="mt-1 max-w-xl text-xs leading-5 text-slate-700">Add your name, professional headline, at least one education or experience entry, and your skills.</p></div></div>
      <Link href="/dashboard/profile" className="nx-button shrink-0 !px-4 !py-2.5 text-xs">Create profile <ArrowUpRight size={14}/></Link>
    </section>}
    <section className="grid gap-4 md:grid-cols-3">
      {items.map(({title,description,href,icon:Icon,available,tone},index) => {
        const Card = <div className={`nx-card ${tone} flex min-h-[205px] flex-col justify-between p-5 ${available ? "nx-hover" : "opacity-55 grayscale-[.35]"}`}>
          <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#171717] bg-white/75"><Icon size={21}/></span>{available ? <ArrowUpRight size={19}/> : <LockKeyhole size={17}/>}</div>
          <div><p className="mb-2 text-[10px] font-black uppercase tracking-[.13em]">{index===0?"Start here":`Step ${index+1}`}</p><h2 className="nx-display text-2xl">{title}</h2><p className="mt-2 text-xs font-semibold leading-5 text-[#514a3b]">{description}</p><p className="mt-3 text-[10px] font-black">{available ? (index===0 && !profileCreated ? "OPEN PROFILE" : "OPEN") : "COMPLETE PROFILE TO UNLOCK"}</p></div>
        </div>;
        return available ? <Link href={href} key={title} className="block">{Card}</Link> : <div key={title} aria-disabled="true">{Card}</div>;
      })}
    </section>
    <section className="rounded-2xl border-2 border-[#171717] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2"><CheckCircle2 size={17}/><h2 className="text-sm font-black">Your setup checklist</h2></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {["Name and professional headline","At least one education or experience entry","Skills"].map((label)=><div key={label} className="flex items-center gap-2 text-xs text-slate-600"><span className={`grid h-5 w-5 place-items-center rounded-full border ${profileCreated?"border-emerald-500 bg-emerald-50 text-emerald-700":"border-slate-300 text-slate-300"}`}>{profileCreated?<CheckCircle2 size={13}/>:null}</span>{label}</div>)}
      </div>
    </section>
  </div>;
}
