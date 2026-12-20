"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, ArrowUpRight, BriefcaseBusiness, ChevronDown, CircleHelp,
  FileText, Globe2, LayoutDashboard, MoreHorizontal, Settings2,
  Sparkles, UserRound, WandSparkles,
} from "lucide-react";

const primaryNavigation = [
  { label: "Overview", short: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", short: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Resumes", short: "Resumes", href: "/dashboard/resumes", icon: FileText },
  { label: "Website", short: "Website", href: "/dashboard/website", icon: Globe2 },
];
const secondaryNavigation = [
  { label: "Templates", href: "/dashboard/templates", icon: BriefcaseBusiness },
  { label: "AI assistant", href: "/dashboard/assistant", icon: WandSparkles },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => href === "/dashboard" ? pathname === href : pathname.startsWith(href);
  const linkClass = (active: boolean) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${active ? "nx-sidebar-active" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`;

  return (
    <div className="nex-app min-h-screen bg-[#FBF7EE] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r border-slate-200/80 bg-white px-4 py-6 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-[#171717] bg-[#F47BB5] text-lg font-black text-[#171717] shadow-[2px_2px_0_#171717]">N</span>
          <span className="text-xl font-black tracking-tight text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></span>
        </Link>
        <p className="mb-2 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Workspace</p>
        <nav className="space-y-1">
          {primaryNavigation.map(({ label, href, icon: Icon }) => <Link key={href} href={href} className={linkClass(isActive(href))}><Icon size={18}/>{label}</Link>)}
        </nav>
        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">More</p>
          <nav className="space-y-1">
            {secondaryNavigation.map(({label,href,icon:Icon})=><Link key={href} href={href} className={linkClass(isActive(href))}><Icon size={18}/>{label}</Link>)}
          </nav>
        </div>
        <div className="mt-auto">
          <div className="nx-card nx-card-yellow rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#142D52]"><Sparkles size={15} className="text-blue-600"/> Start with your profile</div>
            <p className="mt-1.5 text-[11px] leading-5 text-slate-500">Add your details once. Reuse them everywhere.</p>
            <Link href="/dashboard/profile" className="mt-2 inline-flex items-center text-[11px] font-bold text-blue-700">Edit profile <ArrowUpRight size={12} className="ml-1"/></Link>
          </div>
          <Link href="/dashboard/help" className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-slate-500 hover:bg-slate-50"><CircleHelp size={17}/> Help</Link>
          <div className="mt-3 flex items-center gap-3 border-t border-slate-100 px-2 pt-4">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-[#E7EDFA] text-[10px] font-bold text-[#244574]">DE</div>
            <div><p className="text-xs font-bold text-slate-800">Demo visitor</p><p className="text-[10px] text-slate-400">Guest workspace</p></div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[236px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2 lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-[#171717] bg-[#F47BB5] text-sm font-black text-[#171717]">N</span><span className="text-lg font-black tracking-tight text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></span></Link>
            <div className="hidden text-xs font-medium text-slate-500 lg:block">{pathname === "/dashboard" ? "Your workspace" : primaryNavigation.find(item=>isActive(item.href))?.label ?? secondaryNavigation.find(item=>isActive(item.href))?.label ?? "Workspace"}</div>
            <div className="ml-auto flex items-center gap-2"><span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 sm:inline-flex">Public demo</span><div className="grid h-8 w-8 place-items-center rounded-full bg-[#E7EDFA] text-[10px] font-bold text-[#244574]">DE</div></div>
          </div>
          <nav aria-label="Main navigation" className="mt-3 flex items-center gap-1 overflow-x-auto pb-0.5 lg:hidden">
            {primaryNavigation.map(({label,short,href,icon:Icon})=><Link key={href} href={href} aria-current={isActive(href)?"page":undefined} className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-2 text-[11px] font-semibold ${isActive(href)?"border-[#171717] bg-[#f7d96b] text-[#171717] shadow-[2px_2px_0_#171717]":"border-transparent text-slate-500"}`}><Icon size={14}/>{short}</Link>)}
            <details className="relative shrink-0">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold text-slate-500"><MoreHorizontal size={15}/>More<ChevronDown size={12}/></summary>
              <div className="absolute right-0 top-10 z-40 min-w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                {secondaryNavigation.map(({label,href,icon:Icon})=><Link key={href} href={href} className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold ${isActive(href)?"bg-blue-50 text-blue-700":"text-slate-600"}`}><Icon size={15}/>{label}</Link>)}
              </div>
            </details>
          </nav>
        </header>
        <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
