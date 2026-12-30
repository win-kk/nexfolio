# Nexfolio case study

Nexfolio is a career workspace: one private master profile, tailored resumes, and a published one-page portfolio. Live app: [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app). Try the product without an account at [`/demo`](https://nexfolio-plum.vercel.app/demo).

## Problem

People keep career history in scattered files, then rebuild a resume and a personal site for every opportunity. Most tools do one job well: a PDF resume, a job tracker, or a designed portfolio. Nexfolio keeps one private source of truth and lets the owner choose what each resume and the public site show.

## Users

| Persona | Job |
| --- | --- |
| Student / early career | First resume, internship applications, a simple public page |
| Working professional | Several tailored resumes from one history |
| Portfolio-minded maker | A shareable one-page site |

Recruiters, teams, and hiring workflows are out of scope. The public demo persona is Alex Morgan, a software engineering student in Chiang Mai.

## Constraints

- Next.js App Router on Vercel, optional Supabase. Empty credentials keep a browser-only demo.
- Career data is private by default. Public pages may read only published snapshots.
- AI must stay grounded in the saved profile. Invented employers, degrees, dates, or metrics are refused.
- No custom SMTP at launch, so confirmation email could not be the signup gate.
- The product keeps one visual identity. Public pages stay readable for recruiters without looking like a different brand.

## Key decisions and tradeoffs

**Snapshot publishing.** Editors write private `resumes.content` and `website_publications.draft_content`. Publish copies a sanitized snapshot to `public_content` or `published_snapshot`. A database trigger rewrites resume snapshots so the browser cannot publish unsanitized JSON. Unpublish clears the public row. Tradeoff: public pages can lag the editor until publish, except portfolio profile fields, which a later trigger syncs into the live snapshot.

**Refined Editorial design system.** Three directions were explored: a louder marketing refresh, a denser product UI, and Refined Editorial. Editorial won because it is memorable but serious: paper, ink, hairline rules, Instrument Serif headlines, and a single terracotta accent. Marketing, the workspace, and public `/p` `/r` pages share that identity. Public themes are Editorial (default), Modern sans, and Dark ink. Tradeoff: less neon distinctiveness than the earlier cream/hot-pink marketing tier, in exchange for one system a recruiter and a signed-in user both recognize.

**Vercel AI Gateway.** Live job match and resume tailoring run on the server through Gateway (`google/gemini-3.5-flash-lite`). The browser talks only to `/api/ai/*`. Local live calls need `AI_GATEWAY_API_KEY`; Vercel uses OIDC. The signed-out demo returns canned responses and never calls a provider. Tradeoff: Gateway ties live AI to Vercel, which is acceptable for this deploy.

**Privacy-friendly view counts.** A published portfolio records one daily view per hashed visitor when `VIEW_HASH_SECRET` is set. Raw IPs are not stored. Only the owner can read the count. Tradeoff: counts are approximate and skip entirely if the secret is unset.

**Mailer autoconfirm until custom SMTP.** Signup and password reset need email. Until custom SMTP is configured, the project keeps Supabase mailer autoconfirm so a new account can sign in immediately. Tradeoff: weaker email proof. Confirmation should turn on after SMTP is real.

## Audit to fix

The first audit (`docs/AUDIT.md`, `main` at `4141175`) found a production deploy that was only a browser demo, two incompatible migration series, an ungated dashboard, unsafe `Present` dates, public resume contact leaks, a keyword “assistant,” and split visual systems.

The fix sequence:

1. One schema series, one middleware file, lockfile, typecheck, and CI.
2. Date-safe profile save and publication privacy: contact opt-in, column grants, portfolio sync.
3. Auth entry points, `/demo` cookie, and a dashboard that is no longer an open demo on configured deploys.
4. Shared resume and portfolio renderers, SEO, security headers. A later pass replaced the three-tier UI with Refined Editorial.
5. Grounded AI on Gateway, with quotas and a stored eval.
6. Media, vanity slugs, export/delete, view counts, Playwright, and Lighthouse baselines.

Production now serves signup, gated `/dashboard`, `/demo`, and published public resumes. The original finding text in `docs/AUDIT.md` is the historical snapshot; later status rows record what landed.

## Results

Lighthouse 12.8.2 on a local production build with no Supabase credentials (`docs/perf.md`):

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 97 | 95 | 100 | 100 |
| `/p/demo` | 98 | 95 | 100 | 100 |
| `/r/demo` | 97 | 95 | 100 | 100 |

Shared First Load JS is 103 kB. The earlier Lighthouse accessibility score of 95 reflected brand-pink contrast; the Editorial tokens use accent-ink for small terracotta text so those pairs meet WCAG AA.

Automated checks on `main`:

- Vitest: 27 unit tests across dates, slugs, media, resume snapshots, view hashing, account export, and AI guardrails
- Playwright: landing, demo unlock, dashboard access, visual smoke, axe scans, plus env-gated auth and publish
- AI eval: 20/20 demo groundedness cases passed; empty profiles refused (`docs/evals/`)

CI runs lint, typecheck, unit tests, build, and the Playwright demo suite on Node 22.

## Lessons learned

- Public career pages should read snapshots, not live profile tables. RLS plus column grants is the real boundary.
- A configured deploy and a demo deploy need different dashboard rules. A labeled `/demo` path keeps both honest.
- AI that can invent a metric is worse than no AI. Schema validation, post-filters, empty-profile refusal, and a stored eval made the assistant shippable.
- A single editorial system kept the product memorable without forcing a loud marketing skin onto the workspace or a recruiter’s resume view.
- Docs drift quickly. README, roadmap, and setup notes have to be updated in the same change as the product, or a reviewer cannot tell what is true.
