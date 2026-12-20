"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import {
  Activity, ArrowUpRight, BriefcaseBusiness, ChevronDown, CircleHelp,
  FileText, Globe2, LayoutDashboard, Settings2, Sparkles, UserRound, WandSparkles,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Career profile", href: "/dashboard/profile", icon: UserRound },
  { label: "My resumes", href: "/dashboard/resumes", icon: FileText },
  { label: "Templates", href: "/dashboard/templates", icon: BriefcaseBusiness },
  { label: "My website", href: "/dashboard/website", icon: Globe2 },
  { label: "AI assistant", href: "/dashboard/assistant", icon: WandSparkles },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col border-r border-slate-200/80 bg-white px-5 py-6 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#142D52] text-lg font-bold text-white">n.</span>
          <span className="text-xl font-bold tracking-tight text-[#142D52]">nexfolio<span className="text-blue-600">.</span></span>
        </Link>

        <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">Workspace</div>
        <nav className="mt-3 space-y-1">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${active ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                {label}
                {label === "AI assistant" && <span className="ml-auto rounded-full bg-indigo-100 px-2 py-0.5 text-[9px] font-bold text-indigo-700">AI</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-white text-blue-700 shadow-sm"><Sparkles size={16} /></div>
            <p className="mt-3 text-sm font-bold text-[#142D52]">Make your next move</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">Your career profile is the starting point for everything you build.</p>
            <Link href="/dashboard/profile" className="mt-3 inline-flex items-center text-xs font-bold text-blue-700 hover:text-blue-900">Complete your profile <ArrowUpRight size={13} className="ml-1" /></Link>
          </div>
          <Link href="/dashboard/help" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"><CircleHelp size={18} /> Help center</Link>
          {process.env.NEXT_PUBLIC_SUPABASE_URL && <form action={signOut} className="mt-3"><button className="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900">Sign out</button></form>}
          <div className="mt-4 flex items-center gap-3 border-t border-slate-100 px-2 pt-5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#E7EDFA] text-xs font-bold text-[#244574]">WK</div>
            <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-slate-800">Your workspace</p><p className="mt-0.5 text-[10px] text-slate-500">Free plan · Demo</p></div>
            <ChevronDown size={15} className="text-slate-400" />
          </div>
        </div>
      </aside>

      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-5 py-3 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#142D52] text-sm font-bold text-white">n.</span>
              <span className="text-lg font-bold tracking-tight text-[#142D52]">nexfolio<span className="text-blue-600">.</span></span>
            </Link>
            <div className="hidden text-xs text-slate-500 lg:block">Workspace <span className="mx-2 text-slate-300">/</span> <span className="font-semibold text-slate-700">{pathname === "/dashboard" ? "Overview" : navigation.find((item) => pathname.startsWith(item.href) && item.href !== "/dashboard")?.label ?? "Workspace"}</span></div>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-500 sm:inline-flex"><span className="mr-1.5 h-1.5 w-1.5 self-center rounded-full bg-amber-400" />Demo workspace</span>
              <button aria-label="Activity" className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 text-slate-500"><Activity size={16} /></button>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-[#E7EDFA] text-xs font-bold text-[#244574]">WK</div>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-0.5 lg:hidden">
            {navigation.map(({ label, href, icon: Icon }) => {
              const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
              return <Link key={href} href={href} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${active ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}><Icon size={15} />{label}</Link>;
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
