"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProfileStatus } from "@/hooks/use-profile-status";
import { signOut } from "@/app/auth/actions";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { UiTierProvider } from "@/components/ui/tier";
import {
  BriefcaseBusiness, CircleHelp, FileText, Globe2, Settings2,
  UserRound, WandSparkles, Menu, X, LockKeyhole,
} from "lucide-react";

const primaryNavigation = [
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Resumes", href: "/dashboard/resumes", icon: FileText },
  { label: "Website", href: "/dashboard/website", icon: Globe2 },
];
const secondaryNavigation = [
  { label: "Templates", href: "/dashboard/templates", icon: BriefcaseBusiness },
  { label: "Assistant", href: "/dashboard/assistant", icon: WandSparkles },
  { label: "Settings", href: "/dashboard/settings", icon: Settings2 },
  { label: "Help", href: "/dashboard/help", icon: CircleHelp },
];

export type DashboardShellProps = {
  children: React.ReactNode;
  configured: boolean;
  demo: boolean;
  email?: string | null;
  name?: string | null;
};

export default function DashboardShell({ children, configured, demo, email, name }: DashboardShellProps) {
  const pathname = usePathname();
  const [profileCreated] = useProfileStatus();
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (href: string) => pathname.startsWith(href);
  const isLocked = (href: string) => (href === "/dashboard/resumes" || href === "/dashboard/website") && !profileCreated;
  const accountLabel = name || email || (demo ? "Demo workspace" : "Workspace");

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const navLink = (href: string, label: string, Icon: typeof UserRound, locked: boolean) => {
    const active = isActive(href);
    if (locked) {
      return (
        <div key={href} aria-disabled="true" title="Complete your profile to unlock" className="flex min-h-10 items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-muted">
          <Icon size={18} />
          {label}
          <span className="ml-auto inline-flex items-center gap-1 rounded-pill border border-hairline bg-canvas px-2 py-0.5 text-label">
            <LockKeyhole size={12} /> Locked
          </span>
        </div>
      );
    }
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex min-h-10 items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition ${active ? "bg-[#EFEBE3] text-ink" : "text-ink hover:bg-canvas"}`}
      >
        <Icon size={18} />
        {label}
      </Link>
    );
  };

  const sidebar = (
    <>
      <Link href="/dashboard" className="flex items-center gap-2.5 px-2">
        <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-accent text-sm font-bold text-ink">N</span>
        <span className="text-sm font-semibold tracking-tight text-ink">Nexfolio</span>
      </Link>
      <p className="mb-2 mt-8 px-3 text-label font-semibold uppercase tracking-[.12em] text-muted">Your workspace</p>
      <nav aria-label="Main navigation" className="space-y-0.5">
        {primaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, isLocked(href)))}
      </nav>
      <p className="mb-2 mt-6 px-3 text-label font-semibold uppercase tracking-[.12em] text-muted">More</p>
      <nav aria-label="Secondary navigation" className="space-y-0.5">
        {secondaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, false))}
      </nav>
      <div className="mt-auto rounded-[12px] border border-hairline bg-white p-4">
        <p className="text-sm font-semibold text-ink">{profileCreated ? "Your career, connected." : "Start with your profile."}</p>
        <p className="mt-2 text-sm leading-6 text-muted">{profileCreated ? "Your profile is the source for your resumes and portfolio." : "Add the essentials once. Resumes and website unlock when you're ready."}</p>
        <Link href="/dashboard/profile" className="mt-3 inline-flex text-sm font-semibold text-ink underline underline-offset-4">
          {profileCreated ? "Edit profile" : "Create profile"}
        </Link>
      </div>
    </>
  );

  return (
    <UiTierProvider tier="app">
      <div data-tier="app" className="min-h-screen bg-canvas text-ink">
        <aside aria-label="Workspace sidebar" className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-hairline bg-white px-4 py-6 lg:flex">
          {sidebar}
        </aside>

        <div className="lg:pl-[248px]">
          <header className="sticky top-0 z-20 border-b border-hairline bg-canvas/95 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-9">
            <div className="flex items-center justify-between gap-3">
              <Link href="/dashboard" className="flex min-w-0 items-center gap-2 lg:hidden" aria-label="Nexfolio workspace">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-accent text-sm font-bold text-ink">N</span>
                <span className="hidden truncate text-sm font-semibold tracking-tight text-ink min-[420px]:inline">Nexfolio</span>
              </Link>
              <div className="hidden min-w-0 text-sm font-medium text-muted lg:block">
                {primaryNavigation.find((item) => isActive(item.href))?.label ?? (pathname === "/dashboard" ? "Your career workspace" : secondaryNavigation.find((item) => isActive(item.href))?.label ?? "Workspace")}
              </div>
              <div className="ml-auto flex items-center gap-2">
                {demo ? <Badge tone="yellow">Demo</Badge> : <Badge tone="green">Account</Badge>}
                <span className="hidden max-w-[160px] truncate text-sm font-medium sm:inline">{accountLabel}</span>
                {configured && !demo ? (
                  <form action={signOut}>
                    <Button variant="secondary" size="sm" type="submit">Sign out</Button>
                  </form>
                ) : (
                  <ButtonLink href="/login" variant="secondary" size="sm">Sign in</ButtonLink>
                )}
                <button
                  type="button"
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-hairline bg-white text-ink lg:hidden"
                  aria-expanded={menuOpen}
                  aria-controls="workspace-menu"
                  aria-label={menuOpen ? "Close workspace menu" : "Open workspace menu"}
                  onClick={() => setMenuOpen((value) => !value)}
                >
                  {menuOpen ? <X size={17} /> : <Menu size={17} />}
                </button>
              </div>
            </div>
          </header>

          {menuOpen ? (
            <div id="workspace-menu" className="border-b border-hairline bg-white px-4 py-4 lg:hidden">
              <nav aria-label="Workspace menu" className="space-y-0.5">
                <Link href="/dashboard" className={`flex min-h-10 items-center rounded-[10px] px-3 py-2.5 text-sm font-medium ${pathname === "/dashboard" ? "bg-[#EFEBE3]" : ""}`}>Home</Link>
                {primaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, isLocked(href)))}
                {secondaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, false))}
              </nav>
            </div>
          ) : null}

          <main id="main" className="mx-auto max-w-[1320px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">{children}</main>
        </div>
      </div>
    </UiTierProvider>
  );
}
