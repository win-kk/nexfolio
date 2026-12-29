import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, FileText, Globe2, Layers3 } from "lucide-react";
import { LandingNav } from "@/components/landing-nav";
import ProductPreview from "@/components/product-preview";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const features = [
  { icon: Layers3, number: "01", title: "One profile. Every version.", body: "Keep your experience, education, skills, and projects in one living career profile.", tone: "pink" as const },
  { icon: FileText, number: "02", title: "Resumes with a purpose.", body: "Shape focused versions for internships, roles, and academic applications.", tone: "blue" as const },
  { icon: Globe2, number: "03", title: "A portfolio that moves.", body: "Turn your best work into a personal website you can share anywhere.", tone: "yellow" as const },
];

export default function Home() {
  return (
    <div className="relative overflow-x-clip bg-paper text-ink">
      <LandingNav />

      <main id="main">
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-6 sm:px-8 lg:grid-cols-2 lg:pb-20 lg:pt-10">
          <div className="relative z-10 max-w-2xl">
            <Badge tone="yellow">The connected career workspace</Badge>
            <h1 className="mt-5 font-display text-[clamp(2.4rem,8vw,4.8rem)] font-semibold leading-[0.98] tracking-tight">
              Your career.
              <span className="mt-1 block text-accent-ink">Your next.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg font-medium leading-8 text-muted">
              One career profile. Tailored resumes. A portfolio that grows with you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/signup">
                Create account <ArrowRight size={16} />
              </ButtonLink>
              <ButtonLink href="/login" variant="secondary">
                Sign in
              </ButtonLink>
              <Link href="/demo" className="inline-flex min-h-10 items-center px-2 text-sm font-bold underline decoration-2 underline-offset-4">
                Try the demo
              </Link>
            </div>
            <p className="mt-4 text-sm font-medium text-muted">Demo edits stay in this browser. Create an account when you want them saved.</p>
          </div>
          <ProductPreview />
        </section>

        <section id="product" className="border-y-2 border-ink bg-surface py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">Product</p>
            <h2 className="mt-2 max-w-3xl font-display text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-tight">
              Everything starts with <span className="whitespace-nowrap text-accent-ink">your profile.</span>
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {features.map(({ icon: Icon, number, title, body, tone }) => (
                <Card key={title} tone={tone} className="flex min-h-[220px] flex-col p-6">
                  <div className="flex items-center justify-between">
                    <Badge>{number} / 03</Badge>
                    <Icon size={24} />
                  </div>
                  <div className="mt-auto pt-10">
                    <h3 className="font-display text-2xl font-semibold leading-tight">{title}</h3>
                    <p className="mt-3 max-w-xs text-sm font-medium leading-6 text-ink/80">{body}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-label font-bold uppercase tracking-[0.2em] text-muted">How it works</p>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,4.5vw,2.8rem)] font-semibold leading-tight">
              Write your story once.
              <span className="mt-1 block text-accent-ink">Take it anywhere.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base font-medium leading-7 text-muted">
              Keep your career details in one place. Choose what each resume highlights. Show your best work in a portfolio that feels like you.
            </p>
            <ol className="mt-8 space-y-4">
              {["Build your career profile", "Create resumes for different goals", "Publish your work when you’re ready"].map((item, index) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-highlight text-xs font-bold shadow-hard">{index + 1}</span>
                  <span className="text-sm font-bold">{item}</span>
                </li>
              ))}
            </ol>
          </div>
          <Card tone="purple" className="p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold">Your master profile</span>
              <Badge tone="green">Source of truth</Badge>
            </div>
            <div className="mt-5 rounded-[16px] border-2 border-ink bg-surface p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-accent text-sm font-bold">AM</div>
                <div>
                  <p className="font-bold">Alex Morgan</p>
                  <p className="mt-0.5 text-sm text-muted">Software engineering student</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Experience", "Education", "Skills", "Projects"].map((item) => (
                  <Badge key={item}>{item}</Badge>
                ))}
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[16px] border-2 border-ink bg-accent-2 p-4">
                <FileText size={20} />
                <p className="mt-3 text-sm font-bold">Tailored resumes</p>
                <p className="mt-1 text-sm font-medium">Different goals, one profile</p>
              </div>
              <div className="rounded-[16px] border-2 border-ink bg-green p-4">
                <Globe2 size={20} />
                <p className="mt-3 text-sm font-bold">Portfolio website</p>
                <p className="mt-1 text-sm font-medium">Showcase your best work</p>
              </div>
            </div>
          </Card>
        </section>

        <section id="demo" className="border-y-2 border-ink bg-highlight py-12">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-8">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-surface shadow-hard">
              <BriefcaseBusiness size={21} />
            </div>
            <p className="mt-5 text-label font-bold uppercase tracking-[0.2em]">Try it before you sign up</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-none sm:text-6xl">Make your next move.</h2>
            <p className="mx-auto mt-4 max-w-lg text-sm font-semibold leading-6 text-[#514a3b]">
              Open the demo workspace to explore the product. Demo data stays in this browser and is labeled as a demo.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/signup">Create account</ButtonLink>
              <ButtonLink href="/demo" variant="secondary">Try the demo</ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm font-semibold text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link href="/" className="font-display text-xl font-semibold text-ink">
          NEXFOLIO<span className="text-accent">.</span>
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-2">
          <a href="#product">Product</a>
          <a href="#how-it-works">How it works</a>
          <Link href="/demo">Try the demo</Link>
          <Link href="/login">Sign in</Link>
          <Link href="/signup">Create account</Link>
        </nav>
        <span>© 2026 Nexfolio. Your Career. Your Next.</span>
      </footer>
    </div>
  );
}
