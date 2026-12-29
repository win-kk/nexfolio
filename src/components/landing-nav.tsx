"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const links = [
  { href: "#product", label: "Product" },
  { href: "#how-it-works", label: "How it works" },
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
    <header className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
      <Link href="/" className="font-display text-[1.65rem] font-semibold tracking-tight" aria-label="Nexfolio home">
        NEXFOLIO<span className="text-accent">.</span>
      </Link>
      <nav aria-label="Primary" className="nx-pill-nav hidden items-center gap-1 px-2 py-1.5 text-sm font-bold md:flex">
        {links.map((link) => (
          <a key={link.href} className="rounded-pill px-4 py-2 transition hover:bg-[#f4eede]" href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="hidden items-center gap-2 md:flex">
        <ButtonLink href="/login" variant="secondary" size="sm">
          Sign in
        </ButtonLink>
        <ButtonLink href="/signup" size="sm">
          Create account
        </ButtonLink>
      </div>
      <button
        type="button"
        className="grid h-10 w-10 place-items-center rounded-pill border-2 border-ink bg-surface shadow-hard md:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      {open ? (
        <div id="mobile-nav" className="absolute inset-x-4 top-[4.5rem] z-40 rounded-[22px] border-2 border-ink bg-surface p-4 shadow-hard-lg md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-[16px] px-3 py-3 text-sm font-bold hover:bg-paper"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <Link href="/login" className="rounded-[16px] px-3 py-3 text-sm font-bold hover:bg-paper" onClick={() => setOpen(false)}>
              Sign in
            </Link>
            <Link href="/signup" className="rounded-[16px] px-3 py-3 text-sm font-bold hover:bg-paper" onClick={() => setOpen(false)}>
              Create account
            </Link>
            <Link href="/demo" className="rounded-[16px] px-3 py-3 text-sm font-bold hover:bg-paper" onClick={() => setOpen(false)}>
              Try the demo
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
