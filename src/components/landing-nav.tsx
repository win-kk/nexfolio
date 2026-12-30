"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const links = [
  { href: "#product", label: "Product" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#templates", label: "Templates" },
  { href: "#demo", label: "Demo" },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="border-b border-ink">
      <div className="hidden border-b border-hairline sm:block">
        <div className="mx-auto flex h-[34px] max-w-[1280px] items-center justify-between px-5 sm:px-12">
          <span className="folio text-muted">Vol. 01 — The connected career workspace</span>
          <span className="folio text-muted">Profile · Resume · Portfolio</span>
        </div>
      </div>
      <div className="relative mx-auto grid h-[72px] max-w-[1280px] grid-cols-[1fr_auto] items-center px-5 sm:h-[92px] sm:px-12 md:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Primary" className="hidden items-center gap-7 text-sm text-ink-2 md:flex">
          {links.map((link) => (
            <a key={link.href} className="hover:text-ink" href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <Link href="/" className="font-display text-[32px] leading-none tracking-tight text-ink sm:text-[38px] md:justify-self-center" aria-label="Nexfolio home">
          Nexfolio
        </Link>
        <div className="hidden items-center justify-end gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost" size="sm">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="secondary" size="sm" className="!border-transparent !bg-ink !text-paper hover:!bg-ink-2">
            Create account
          </ButtonLink>
        </div>
        <div className="flex items-center justify-end gap-2 md:hidden">
          <ButtonLink href="/login" variant="ghost" size="sm" className="hidden min-[420px]:inline-flex">
            Sign in
          </ButtonLink>
          <ButtonLink href="/signup" variant="secondary" size="sm" className="!border-transparent !bg-ink !text-paper whitespace-nowrap hidden min-[360px]:inline-flex">
            Create account
          </ButtonLink>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-pill border border-hairline bg-surface"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {open ? (
          <div id="mobile-nav" className="absolute inset-x-5 top-[4.75rem] z-40 rounded-sheet border border-hairline bg-surface p-4 md:hidden">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="min-h-11 rounded-sheet px-3 py-3 text-sm font-medium hover:bg-paper"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Link href="/login" className="rounded-sheet px-3 py-3 text-sm font-medium hover:bg-paper" onClick={() => setOpen(false)}>
                Sign in
              </Link>
              <Link href="/signup" className="rounded-sheet px-3 py-3 text-sm font-medium hover:bg-paper" onClick={() => setOpen(false)}>
                Create account
              </Link>
              <Link href="/demo" className="rounded-sheet px-3 py-3 text-sm font-medium hover:bg-paper" onClick={() => setOpen(false)}>
                Try the demo
              </Link>
            </nav>
          </div>
        ) : null}
      </div>
    </header>
  );
}
