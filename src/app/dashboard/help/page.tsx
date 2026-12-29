import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText, Globe2, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Help",
  description: "Learn how to use the Nexfolio workspace.",
};

const topics = [
  { title: "Build your master profile", description: "Add your professional identity, education, experience, and skills in one place.", href: "/dashboard/profile", icon: UserRound },
  { title: "Create tailored resumes", description: "Choose a template for each opportunity. Saved resumes remain independent from profile edits.", href: "/dashboard/resumes", icon: FileText },
  { title: "Set up your portfolio", description: "Choose one website template and customize your public-facing career story.", href: "/dashboard/website", icon: Globe2 },
];

export default function HelpPage() {
  return <div className="mx-auto max-w-4xl space-y-7">
    <header><p className="text-label font-bold uppercase tracking-[.16em] text-muted">Nexfolio guide</p><h1 className="mt-2 font-display text-4xl font-semibold">How can we help?</h1><p className="mt-2 text-sm text-muted">A few quick guides to help you get the most from your career workspace.</p></header>
    <div className="grid gap-4 md:grid-cols-3">{topics.map(({title,description,href,icon:Icon})=><Link key={title} href={href}><Card className="flex min-h-48 flex-col justify-between p-5"><div className="grid h-11 w-11 place-items-center rounded-[10px] border border-hairline bg-canvas"><Icon size={20}/></div><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-2 text-sm leading-5 text-muted">{description}</p><span className="mt-3 inline-flex items-center text-sm font-bold">Open guide <ArrowUpRight size={12}/></span></div></Card></Link>)}</div>
    <Card tone="blue" className="p-5"><h2 className="text-sm font-bold">About the public demo</h2><p className="mt-2 text-sm leading-6">The public Nexfolio preview stores sample edits in your browser only. It does not create an account, publish a real website, or synchronize data between devices. Preview the sample public pages at <Link href="/p/demo" className="font-bold underline">/p/demo</Link> and <Link href="/r/demo" className="font-bold underline">/r/demo</Link>.</p></Card>
  </div>;
}
