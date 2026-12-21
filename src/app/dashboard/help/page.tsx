import Link from "next/link";
import { ArrowUpRight, FileText, Globe2, UserRound } from "lucide-react";

const topics = [
  { title: "Build your master profile", description: "Add your professional identity, education, experience, and skills in one place.", href: "/dashboard/profile", icon: UserRound },
  { title: "Create tailored resumes", description: "Choose a template for each opportunity. Saved resumes remain independent from profile edits.", href: "/dashboard/resumes", icon: FileText },
  { title: "Set up your portfolio", description: "Choose one website template and customize your public-facing career story.", href: "/dashboard/website", icon: Globe2 },
];

export default function HelpPage() {
  return <div className="mx-auto max-w-4xl space-y-7">
    <header><p className="text-xs font-black uppercase tracking-[.16em] text-[#8a5d8f]">Nexfolio guide</p><h1 className="nx-display mt-2 text-4xl">How can we help?</h1><p className="mt-2 text-sm text-slate-600">A few quick guides to help you get the most from your career workspace.</p></header>
    <div className="grid gap-4 md:grid-cols-3">{topics.map(({title,description,href,icon:Icon})=><Link key={title} href={href} className="nx-card flex min-h-48 flex-col justify-between bg-white p-5 transition hover:-translate-y-1"><div className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[#171717] bg-[#F7D96B]"><Icon size={20}/></div><div><h2 className="text-sm font-black">{title}</h2><p className="mt-2 text-xs leading-5 text-slate-600">{description}</p><span className="mt-3 inline-flex items-center text-[10px] font-black">Open guide <ArrowUpRight size={12}/></span></div></Link>)}</div>
    <section className="rounded-2xl border-2 border-[#171717] bg-[#E5F2FB] p-5"><h2 className="text-sm font-black">About the public demo</h2><p className="mt-2 text-xs leading-6 text-slate-600">The public Nexfolio preview stores sample edits in your browser only. It does not create an account, publish a real website, or synchronize data between devices.</p></section>
  </div>;
}
