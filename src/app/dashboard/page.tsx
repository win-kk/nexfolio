"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { ArrowUpRight, CheckCircle2, FileText, Globe2, UserRound, LockKeyhole } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    { title: "Master profile", description: "Build your career foundation in one place.", href: "/dashboard/profile", icon: UserRound, available: true, mark: "i.", step: "Start here" },
    { title: "Your resumes", description: "Create tailored versions for different opportunities.", href: "/dashboard/resumes", icon: FileText, available: profileCreated, mark: "ii.", step: "Step two" },
    { title: "Portfolio website", description: "Turn your profile into a professional online presence.", href: "/dashboard/website", icon: Globe2, available: profileCreated, mark: "iii.", step: "Step three" },
  ];
  return <div className="mx-auto max-w-6xl space-y-8">
    <header className="flex flex-col justify-between gap-5 border-b border-ink pb-7 sm:flex-row sm:items-end">
      <div className="max-w-3xl">
        <p className="folio text-muted">Your career workspace</p>
        <h1 className="mt-3 font-display text-4xl leading-none sm:text-[54px]">{profileCreated ? <>Your next chapter <em className="italic text-accent">starts here.</em></> : "Start with your story."}</h1>
        <p className="mt-3 text-[15.5px] leading-6 text-ink-2">{profileCreated ? "Your master profile is ready. Build resumes and a portfolio from one trusted source." : "Create one master profile first. Once the essentials are in place, your resume builder and portfolio website will unlock."}</p>
      </div>
      {profileCreated ? <ButtonLink href="/dashboard/resumes">New resume</ButtonLink> : null}
    </header>
    {profileCreated && <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-4"><span className="grid h-16 w-16 place-items-center rounded-full border border-hairline bg-paper-2 font-display text-[26px]">{`${displayFirstName[0] ?? ""}${displayLastName[0] ?? ""}`}</span><div><p className="folio text-muted">Master profile</p><h2 className="mt-1 font-display text-[32px] leading-none">{displayFirstName} {displayLastName}</h2><p className="mt-1 text-sm text-ink-2">{displayHeadline}</p></div></div><ButtonLink href="/dashboard/profile" variant="secondary">Edit Profile <ArrowUpRight size={14}/></ButtonLink></Card>}
    {!profileCreated && <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-sheet border border-hairline bg-paper"><UserRound size={21}/></span><div><p className="text-sm font-medium">Step 1 · Create your master profile</p><p className="mt-1 max-w-xl text-sm leading-5 text-muted">Add your name, professional headline, at least one education or experience entry, and your skills.</p></div></div>
      <ButtonLink href="/dashboard/profile">Create profile <ArrowUpRight size={14}/></ButtonLink>
    </Card>}
    <section className="grid gap-4 md:grid-cols-3">
      {items.map(({title,description,href,icon:Icon,available,mark,step}) => {
        const body = <Card className={`flex min-h-[210px] flex-col justify-between p-6 ${available ? "" : "opacity-70"}`}>
          <div className="flex items-baseline justify-between"><span className="font-display text-[30px] italic leading-none text-accent">{mark}</span><span className="folio text-muted">{step}</span></div>
          <div className="mt-6"><h2 className="font-display text-[27px] leading-tight">{title}</h2><p className="mt-2 text-sm leading-5 text-ink-2">{description}</p><div className="mt-4 flex items-center justify-between border-t border-hairline pt-4">{available ? <Badge tone="green">{title=== "Master profile" && !profileCreated ? "Open profile" : "Open"}</Badge> : <Badge tone="yellow">Complete profile to unlock</Badge>}{available ? <Icon size={16} className="text-muted"/> : <LockKeyhole size={16} className="text-muted"/>}</div></div>
        </Card>;
        return available ? <Link href={href} key={title} className="block">{body}</Link> : <div key={title} aria-disabled="true">{body}</div>;
      })}
    </section>
    <Card className="p-5 sm:p-6">
      <div className="flex items-center gap-2"><CheckCircle2 size={17}/><h2 className="font-display text-2xl">Your setup checklist</h2></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {["Name and professional headline","At least one education or experience entry","Skills"].map((label)=><div key={label} className="flex items-center gap-2 text-sm text-muted"><span className={`grid h-5 w-5 place-items-center rounded-full border ${profileCreated?"border-success bg-[#dce8d8]":"border-hairline"}`}>{profileCreated?<CheckCircle2 size={13}/>:null}</span>{label}</div>)}
      </div>
    </Card>
  </div>;
}
