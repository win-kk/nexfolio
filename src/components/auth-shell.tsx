import Link from "next/link";
import { Card } from "@/components/ui/card";

export function AuthShell({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow: string;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <main id="main" className="min-h-screen bg-paper px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-ink" aria-label="Nexfolio home">
          NEXFOLIO<span className="text-accent">.</span>
        </Link>
        <Link href="/demo" className="text-sm font-bold text-ink underline decoration-2 underline-offset-4">
          Try the demo
        </Link>
      </div>
      <div className="mx-auto mt-8 grid max-w-5xl overflow-hidden rounded-[22px] border-2 border-ink bg-surface shadow-hard-lg md:mt-12 md:grid-cols-[1fr_1.05fr]">
        <section className="hidden flex-col justify-between bg-accent p-8 md:flex lg:p-10">
          <div>
            <p className="text-label font-bold uppercase tracking-[0.18em] text-ink">{eyebrow}</p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight tracking-tight text-ink">{title}</h1>
            <p className="mt-4 max-w-sm text-sm font-medium leading-7 text-ink/80">{body}</p>
          </div>
          <Card className="mt-10 bg-surface p-4" tone="surface">
            <p className="text-label font-bold uppercase tracking-[0.14em] text-muted">One career object</p>
            <p className="mt-2 text-sm font-semibold text-ink">Profile → tailored resumes → a portfolio you can share.</p>
          </Card>
        </section>
        <section className="p-5 sm:p-8 lg:p-10">{children}</section>
      </div>
    </main>
  );
}
