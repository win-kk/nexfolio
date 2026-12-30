import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LandingNav } from "@/components/landing-nav";
import ProductPreview from "@/components/product-preview";
import { ButtonLink } from "@/components/ui/button";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const chapters = [
  {
    n: "i.",
    title: "Master profile",
    body: "Experience, education, skills, projects and links in one private place that only you can see.",
    points: ["Structured career history", "Private by default"],
  },
  {
    n: "ii.",
    title: "Tailored resumes",
    body: "Snapshot your profile into a resume for each role, then refine it with grounded AI suggestions.",
    points: ["Four considered layouts", "Contact details opt-in"],
  },
  {
    n: "iii.",
    title: "Portfolio website",
    body: "Publish a one-page site at your own link. Unpublish any time and the page disappears.",
    points: ["Editorial, Modern and Dark themes", "Privacy-friendly view counts"],
  },
];

export default function Home() {
  return (
    <div className="relative overflow-x-clip bg-paper text-ink">
      <LandingNav />

      <main id="main">
        <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pb-16 pt-10 sm:px-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] lg:gap-[72px] lg:pb-[92px] lg:pt-[84px]">
          <div className="relative z-10 max-w-xl">
            <p className="folio flex items-center gap-3.5 text-muted">
              <span className="h-px w-9 bg-accent" aria-hidden="true" />
              Issue Nº 01 · Careers, composed
            </p>
            <h1 className="mt-7 font-display text-[clamp(3.4rem,10vw,7rem)] leading-[0.92] tracking-[-0.025em]">
              Your career.
              <em className="mt-1 block italic text-accent">Your next.</em>
            </h1>
            <p className="mt-6 max-w-[460px] text-[17px] leading-[1.6] text-ink-2 sm:text-[19px]">
              One career profile. Tailored resumes. A portfolio that grows with you, set with the care of a printed page.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/signup" className="min-h-[50px] px-6 text-[15px]">
                Create account <ArrowRight size={16} />
              </ButtonLink>
              <ButtonLink href="/demo" variant="secondary" className="min-h-[50px] px-6 text-[15px]">
                Try the demo
              </ButtonLink>
              <Link href="/login" className="inline-flex min-h-10 items-center px-2 text-sm font-medium underline decoration-1 underline-offset-4">
                Sign in
              </Link>
            </div>
            <p className="mt-5 text-[13px] text-muted">Free to start · Demo edits stay in your browser</p>
          </div>
          <ProductPreview />
        </section>

        <section id="product" className="bg-ink py-16 text-paper lg:py-[84px]">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-12">
            <p className="folio text-[#A39B8E]">Contents</p>
            <div className="mt-4 grid items-end gap-6 lg:grid-cols-[1.2fr_.8fr] lg:gap-12">
              <h2 className="font-display text-[clamp(2.6rem,6vw,4rem)] leading-none tracking-[-0.02em]">
                Everything starts with
                <em className="mt-1 block italic text-[#E08A66]">your profile.</em>
              </h2>
              <p className="max-w-[420px] text-[16.5px] leading-[1.65] text-[#C9C1B4] lg:justify-self-end">
                Write your career history once. Every resume and your portfolio website read from the same source, so nothing drifts out of date.
              </p>
            </div>
            <div className="mt-12 grid border-t border-[#3A3631] md:grid-cols-3">
              {chapters.map((chapter, index) => (
                <article
                  key={chapter.title}
                  className={`py-8 md:py-8 ${index < chapters.length - 1 ? "border-b border-[#3A3631] md:border-b-0 md:border-r md:pr-9" : ""} ${index > 0 ? "md:pl-9" : ""}`}
                >
                  <p className="font-display text-[30px] italic leading-none text-[#E08A66]">{chapter.n}</p>
                  <h3 className="mt-3.5 font-display text-[32px] tracking-[-0.01em]">{chapter.title}</h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#C9C1B4]">{chapter.body}</p>
                  <ul className="mt-4 space-y-2">
                    {chapter.points.map((point) => (
                      <li key={point} className="flex items-baseline gap-2.5 text-[13.5px] text-[#E6DFD3]">
                        <span className="mt-[-2px] h-[5px] w-[5px] shrink-0 rounded-full bg-[#E08A66]" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto grid max-w-[1280px] items-start gap-10 px-5 py-16 sm:px-12 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="folio text-muted">How it works</p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.4rem)] leading-none">
              Write your story once.
              <em className="mt-1 block italic text-accent">Take it anywhere.</em>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-ink-2">
              Keep your career details in one place. Choose what each resume highlights. Show your best work in a portfolio that feels like you.
            </p>
            <ol className="mt-8 space-y-4">
              {["Build your career profile", "Create resumes for different goals", "Publish your work when you’re ready"].map((item, index) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="font-display text-2xl italic text-accent">{["i.", "ii.", "iii."][index]}</span>
                  <span className="text-sm font-medium">{item}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="border border-ink bg-surface p-6 sm:p-8">
            <p className="folio text-muted">One career object</p>
            <p className="mt-3 font-display text-3xl leading-tight">Profile, then resumes, then a site you can share.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="border border-hairline bg-paper p-4">
                <p className="font-display text-xl">Tailored resumes</p>
                <p className="mt-1 text-sm text-ink-2">Different goals, one profile</p>
              </div>
              <div className="border border-hairline bg-paper p-4">
                <p className="font-display text-xl">Portfolio website</p>
                <p className="mt-1 text-sm text-ink-2">Showcase your best work</p>
              </div>
            </div>
          </div>
        </section>

        <section id="templates" className="border-y border-hairline bg-surface py-14">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-12">
            <p className="folio text-muted">Templates</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3rem)] leading-none">Four resume layouts. Three portfolio themes.</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink-2">
              Professional, Modern, Minimal, and Executive resumes. Editorial, Modern, and Dark ink portfolios. All of them read from the same master profile.
            </p>
          </div>
        </section>

        <section id="demo" className="py-16">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-12">
            <p className="folio text-muted">Try it before you sign up</p>
            <h2 className="mt-3 font-display text-4xl leading-none sm:text-6xl">Make your next move.</h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-ink-2">
              Open the demo workspace to explore the product. Demo data stays in this browser and is labeled as a demo.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/signup">Create account</ButtonLink>
              <ButtonLink href="/demo" variant="secondary">Try the demo</ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1280px] flex-col gap-5 border-t border-hairline px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-12">
        <Link href="/" className="font-display text-2xl text-ink">
          Nexfolio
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
