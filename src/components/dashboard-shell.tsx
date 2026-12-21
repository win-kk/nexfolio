"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDemoState } from "@/hooks/use-demo-state";
import { useProfileStatus } from "@/hooks/use-profile-status";
import {
  BriefcaseBusiness, CircleHelp, FileText, Globe2, Settings2,
  UserRound, WandSparkles, LayoutGrid, ChevronRight,
} from "lucide-react";

const primaryNavigation = [
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Resumes", href: "/dashboard/resumes", icon: FileText },
  { label: "Website", href: "/dashboard/website", icon: Globe2 },
];
const secondaryNavigation = [
  { label: "Templates", href: "/dashboard/templates", icon: BriefcaseBusiness },
  { label: "AI Assistant", href: "/dashboard/assistant", icon: WandSparkles },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
  { label: "Help", href: "/dashboard/help", icon: CircleHelp },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [profileCreated] = useProfileStatus();
  const isActive = (href: string) => pathname.startsWith(href);
  const isLocked = (href: string) => href !== "/dashboard/profile" && !profileCreated;
  const linkClass = (active: boolean, locked: boolean) =>
    `flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-[13px] font-bold transition ${active ? "nx-sidebar-active" : locked ? "cursor-not-allowed border-transparent text-slate-300 opacity-55" : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`;

  return (
    <div className="nex-app min-h-screen bg-[#FBF7EE] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col border-r-2 border-[#171717] bg-white px-4 py-6 lg:flex">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-[#171717] bg-[#F47BB5] text-lg font-black text-[#171717] shadow-[2px_2px_0_#171717]">N</span>
          <span className="text-xl font-black tracking-tight text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></span>
        </Link>
        <p className="mb-2 mt-10 px-3 text-[10px] font-black uppercase tracking-[.15em] text-slate-400">Your workspace</p>
        <nav aria-label="Main navigation" className="space-y-2">
          {primaryNavigation.map(({ label, href, icon: Icon }) => {
            const locked = isLocked(href);
            return locked
              ? <div key={href} aria-disabled="true" title="Complete your profile to unlock" className={linkClass(false, true)}><Icon size={18}/>{label}<span className="ml-auto text-[10px]">LOCKED</span></div>
              : <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={linkClass(isActive(href), false)}><Icon size={18}/>{label}</Link>;
          })}
        </nav>
        <div className="mt-auto rounded-2xl border-2 border-[#171717] bg-[#F7D96B] p-4 shadow-[3px_3px_0_#171717]">
          <p className="text-xs font-black text-[#171717]">{profileCreated ? "Your career, connected." : "Start with your profile."}</p>
          <p className="mt-2 text-[11px] leading-5 text-slate-700">{profileCreated ? "Your profile is the source for your resumes and portfolio." : "Add the essentials once. Your resumes and website unlock when you're ready."}</p>
          <Link href="/dashboard/profile" className="mt-3 inline-flex items-center text-[11px] font-black text-blue-800">{profileCreated ? "Edit profile" : "Create profile"} <ChevronRight size={13}/></Link>
        </div>
      </aside>

      <div className="lg:pl-[236px]">
        <header className="sticky top-0 z-20 border-b-2 border-[#171717] bg-[#FBF7EE]/95 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center justify-between gap-3">
            <Link href="/dashboard" className="flex items-center gap-2 lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-[#171717] bg-[#F47BB5] text-sm font-black text-[#171717]">N</span><span className="text-lg font-black tracking-tight text-[#171717]">NEXFOLIO<span className="text-[#e85e9e]">.</span></span></Link>
            <div className="hidden text-xs font-bold text-slate-500 lg:block">{primaryNavigation.find(item => isActive(item.href))?.label ?? (pathname === "/dashboard" ? "Your career workspace" : secondaryNavigation.find(item => isActive(item.href))?.label ?? "Workspace")}</div>
            <div className="ml-auto flex items-center gap-3">
              <details className="relative">
                <summary aria-label="Open workspace menu" className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-full border-2 border-[#171717] bg-[#F47BB5] text-[#171717] shadow-[2px_2px_0_#171717] hover:translate-y-px hover:shadow-none"><LayoutGrid size={17}/></summary>
                <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border-2 border-[#171717] bg-[#fffdf8] p-2 shadow-[4px_4px_0_#171717]">
                  <p className="px-3 pb-2 pt-1 text-[9px] font-black uppercase tracking-[.15em] text-slate-400">More from Nexfolio</p>
                  {secondaryNavigation.map(({label,href,icon:Icon})=><Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold ${isActive(href) ? "bg-[#F7D96B] text-[#171717]" : "text-slate-700 hover:bg-slate-100"}`}><Icon size={16}/>{label}<ChevronRight size={13} className="ml-auto text-slate-400"/></Link>)}
                </div>
              </details>
            </div>
          </div>
          <nav aria-label="Main navigation" className="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5 lg:hidden">
            {primaryNavigation.map(({label,href,icon:Icon}) => {
              const locked = isLocked(href);
              return locked
                ? <span key={href} aria-disabled="true" title="Complete your profile to unlock" className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-transparent px-3 py-2 text-[11px] font-bold text-slate-300 opacity-60"><Icon size={14}/>{label}</span>
                : <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3 py-2 text-[11px] font-bold ${isActive(href) ? "border-[#171717] bg-[#f7d96b] text-[#171717] shadow-[2px_2px_0_#171717]" : "border-transparent text-slate-500"}`}><Icon size={14}/>{label}</Link>;
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
