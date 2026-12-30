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
  BriefcaseBusiness, CircleHelp, FileText, Globe2, Home, Settings2,
  UserRound, WandSparkles, Menu, X, LockKeyhole,
} from "lucide-react";

const primaryNavigation = [
  { label: "Home", href: "/dashboard", icon: Home, exact: true },
  { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  { label: "Resumes", href: "/dashboard/resumes", icon: FileText },
  { label: "Website", href: "/dashboard/website", icon: Globe2 },
];
const secondaryNavigation = [
  { label: "Assistant", href: "/dashboard/assistant", icon: WandSparkles },
  { label: "Templates", href: "/dashboard/templates", icon: BriefcaseBusiness },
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
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));
  const isLocked = (href: string) => (href === "/dashboard/resumes" || href === "/dashboard/website") && !profileCreated;
  const accountLabel = name || email || (demo ? "Demo workspace" : "Workspace");
  const crumb = primaryNavigation.find((item) => isActive(item.href, item.exact))?.label
    ?? secondaryNavigation.find((item) => isActive(item.href))?.label
    ?? "Workspace";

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

  const navLink = (href: string, label: string, Icon: typeof UserRound, locked: boolean, exact?: boolean) => {
    const active = isActive(href, exact);
    if (locked) {
      return (
        <div key={href} aria-disabled="true" title="Complete your profile to unlock" className="flex min-h-11 items-center gap-3 rounded-md px-2.5 py-2 text-sm text-muted">
          <Icon size={16} />
          {label}
          <span className="ml-auto inline-flex items-center gap-1 rounded-pill border border-hairline bg-paper px-2 py-0.5 text-label">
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
        className={`flex min-h-11 items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors duration-150 ${active ? "bg-surface font-medium text-ink shadow-[inset_2px_0_0_#B4502F,0_0_0_1px_#D9D1C3]" : "text-ink-2 hover:bg-paper-2"}`}
      >
        <Icon size={16} className={active ? "text-accent" : "text-muted"} />
        {label}
      </Link>
    );
  };

  const sidebar = (
    <>
      <Link href="/dashboard" className="block border-b border-hairline px-2.5 pb-5 font-display text-[30px] leading-none text-ink">
        Nexfolio
      </Link>
      <div className="mt-4 flex items-center gap-3 px-2.5 pb-4">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-hairline bg-paper-2 font-display text-base">
          {(accountLabel[0] || "N").toUpperCase()}
        </span>
        <div>
          <p className="text-sm font-medium leading-tight">{accountLabel}</p>
          <p className="text-xs text-muted">{demo ? "Demo workspace" : "Personal workspace"}</p>
        </div>
      </div>
      <p className="folio text-muted mb-2 mt-2 px-2.5 text-muted">Workspace</p>
      <nav aria-label="Main navigation" className="space-y-0.5">
        {primaryNavigation.map(({ label, href, icon, exact }) => navLink(href, label, icon, isLocked(href), exact))}
      </nav>
      <p className="folio text-muted mb-2 mt-5 px-2.5 text-muted">More</p>
      <nav aria-label="Secondary navigation" className="space-y-0.5">
        {secondaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, false))}
      </nav>
      <div className="mt-auto border-t border-hairline px-2.5 pt-4">
        <p className="font-display text-[19px] italic leading-tight">{profileCreated ? "“Your career, connected.”" : "Start with your profile."}</p>
        <p className="mt-2 text-[12.5px] leading-5 text-muted">{profileCreated ? "Your profile is the source for your resumes and portfolio." : "Add the essentials once. Resumes and website unlock when you're ready."}</p>
        <Link href="/dashboard/profile" className="mt-2.5 inline-flex border-b border-ink text-[13px] text-ink">
          {profileCreated ? "Edit profile" : "Create profile"}
        </Link>
      </div>
    </>
  );

  return (
    <UiTierProvider tier="app">
      <div data-tier="app" className="min-h-screen bg-paper text-ink">
        <aside aria-label="Workspace sidebar" className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col border-r border-hairline bg-paper px-4 py-6 lg:flex">
          {sidebar}
        </aside>

        <div className="lg:pl-[252px]">
          <header className="sticky top-0 z-20 border-b border-hairline bg-paper/95 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-11">
            <div className="flex h-9 items-center justify-between gap-3">
              <Link href="/dashboard" className="font-display text-2xl lg:hidden" aria-label="Nexfolio workspace">
                Nexfolio
              </Link>
              <div className="folio hidden min-w-0 text-muted lg:block">
                Workspace &nbsp;/&nbsp; <b className="font-medium text-ink">{crumb}</b>
              </div>
              <div className="ml-auto flex items-center gap-2">
                {demo ? <Badge tone="yellow">Demo</Badge> : <Badge tone="green">Account</Badge>}
                <span className="hidden max-w-[160px] truncate text-sm text-ink-2 sm:inline">{accountLabel}</span>
                {configured && !demo ? (
                  <form action={signOut}>
                    <Button variant="secondary" size="sm" type="submit">Sign out</Button>
                  </form>
                ) : (
                  <ButtonLink href="/login" variant="secondary" size="sm">Sign in</ButtonLink>
                )}
                <button
                  type="button"
                  className="grid h-10 w-10 place-items-center rounded-md border border-hairline bg-surface text-ink lg:hidden"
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
            <div id="workspace-menu" className="border-b border-hairline bg-surface px-4 py-4 lg:hidden">
              <nav aria-label="Workspace menu" className="space-y-0.5">
                {primaryNavigation.map(({ label, href, icon, exact }) => navLink(href, label, icon, isLocked(href), exact))}
                {secondaryNavigation.map(({ label, href, icon }) => navLink(href, label, icon, false))}
              </nav>
            </div>
          ) : null}

          <main id="main" className="mx-auto max-w-[1320px] px-4 py-8 sm:px-7 sm:py-10 lg:px-11 lg:py-11">{children}</main>
        </div>
      </div>
    </UiTierProvider>
  );
}
