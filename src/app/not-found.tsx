import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-16 sm:px-8">
      <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">404</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">This page is not here.</h1>
      <p className="mt-4 max-w-xl text-base font-medium leading-7 text-muted">
        The link may be private, unpublished, or mistyped. You can go back to the Nexfolio home page or open the demo workspace.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Back home</ButtonLink>
        <ButtonLink href="/demo" variant="secondary">Try the demo</ButtonLink>
      </div>
      <p className="mt-8 text-sm font-semibold text-muted">
        Looking for a public resume or portfolio? Ask the owner for the current share link.
      </p>
      <Link href="/" className="mt-10 font-display text-xl font-semibold">
        NEXFOLIO<span className="text-accent">.</span>
      </Link>
    </main>
  );
}
