"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-4 py-16 sm:px-8">
      <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">Something went wrong</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Nexfolio hit a snag.</h1>
      <p className="mt-4 max-w-xl text-base font-medium leading-7 text-muted">
        The page could not be loaded. Try again, or return home and continue from there.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button type="button" onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">Back home</ButtonLink>
      </div>
    </main>
  );
}
