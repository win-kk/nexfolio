import Link from "next/link";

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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 border-b border-ink pb-4">
        <Link href="/" className="font-display text-[32px] leading-none tracking-tight text-ink" aria-label="Nexfolio home">
          Nexfolio
        </Link>
        <Link href="/demo" className="text-sm font-medium text-ink underline decoration-1 underline-offset-4">
          Try the demo
        </Link>
      </div>
      <div className="mx-auto mt-8 grid max-w-5xl overflow-hidden border border-ink bg-surface md:mt-12 md:grid-cols-[1fr_1.05fr]">
        <section className="hidden flex-col justify-between bg-ink p-8 text-paper md:flex lg:p-10">
          <div>
            <p className="folio text-[#A39B8E]">{eyebrow}</p>
            <h1 className="mt-5 font-display text-4xl leading-tight tracking-tight">{title}</h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#C9C1B4]">{body}</p>
          </div>
          <div className="mt-10 border border-[#3A3631] p-4">
            <p className="folio text-[#A39B8E]">One career object</p>
            <p className="mt-2 text-sm text-paper">Profile → tailored resumes → a portfolio you can share.</p>
          </div>
        </section>
        <section className="p-5 sm:p-8 lg:p-10">{children}</section>
      </div>
    </main>
  );
}
