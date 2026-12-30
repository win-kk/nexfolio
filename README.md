# Nexfolio

**One private career profile. Tailored resumes. A portfolio you can publish.**

Live demo: [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app) · [Try the demo](https://nexfolio-plum.vercel.app/demo) (no signup)

## Screenshots

Captured with Playwright against the local app in demo mode.

| Landing | Dashboard |
| --- | --- |
| ![Landing page](docs/screenshots/landing.png) | ![Demo dashboard](docs/screenshots/dashboard.png) |

| Profile editor | Resume studio |
| --- | --- |
| ![Profile editor](docs/screenshots/profile-editor.png) | ![Resume studio](docs/screenshots/resume-editor.png) |

| Resume preview | Assistant |
| --- | --- |
| ![Resume preview](docs/screenshots/resume-preview.png) | ![Career assistant job match](docs/screenshots/assistant.png) |

| Public portfolio, Editorial | Dark ink preview |
| --- | --- |
| ![Public portfolio in the Editorial theme](docs/screenshots/portfolio-modern.png) | ![Portfolio visitor preview in the Dark ink theme](docs/screenshots/portfolio-dark.png) |

![Portfolio theme picker with Editorial, Modern, and Dark ink](docs/screenshots/portfolio-themes.png)

## Try it in 60 seconds

1. Open [Try the demo](https://nexfolio-plum.vercel.app/demo).
2. Save the sample master profile.
3. Open Resumes, preview a tailored document, then open the career assistant and run **Analyze match**.
4. Create an account only if you want persistence and public `/p/[slug]` / `/r/[slug]` links.

Demo edits stay in the browser (`localStorage`). They never write to the shared database.

## Features

- Master profile: experience, education, skills, projects, certifications, languages, links
- Resume studio: four layouts, independent snapshots, print view, publish / unpublish
- One-page portfolio: Editorial, Modern, and Dark ink themes, media, vanity slugs
- Public pages read published snapshots only. Resume contact is opt-in and off by default
- Career assistant: profile-grounded job match and resume edits. Demo mode never calls a model
- Account export, delete, password reset, Google sign-in
- Privacy-friendly portfolio view counts (daily visitor hash, no raw IP)

## Stack

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-AI%20Gateway-black?logo=vercel)

## Architecture

```mermaid
flowchart LR
  visitor[Visitor] --> landing["/ and /demo"]
  visitor --> auth["/login /signup"]
  landing --> demo["Demo workspace<br/>localStorage"]
  auth --> app["Signed-in workspace"]
  app --> db[(Supabase Postgres + RLS)]
  app --> ai["/api/ai/*"]
  ai --> gateway[Vercel AI Gateway]
  app --> publish[Publish snapshot]
  publish --> public["/p/slug and /r/slug"]
  public --> anon[Cookie-free anon client]
  anon --> db
```

Browser clients use the anon key. RLS is the authorization layer. Public readers never receive resume `content` or portfolio `draft_content`. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## AI grounding and guards

- Live calls run only on the server. The model is `google/gemini-3.5-flash-lite` through Vercel AI Gateway.
- Prompts include the saved profile and, for tailoring, the current resume. Instructions forbid invented employers, degrees, dates, skills, and metrics.
- Zod schemas validate model output. Post-filters drop ungrounded matches and edits.
- Empty profiles are refused. Results are labeled as not a hiring score.
- Signed-in users have hourly and daily quotas. Usage is logged to `ai_generation_logs`.
- The signed-out demo returns sample responses and never calls a provider.
- Eval notes: [docs/evals/](docs/evals/).

## Security and privacy

- Owner-only RLS on profile, career history, drafts, and media.
- Anonymous readers can select published snapshot columns only.
- Public resume snapshots omit email, location, and website unless the owner opts in. The database rewrites `public_content` on publish.
- Unpublish clears the public snapshot. Old vanity slugs redirect or 404.
- Career images stay in the private `career-assets` bucket. Anonymous reads succeed only when a published snapshot references the object.
- Portfolio views store a daily visitor hash, never a raw IP.
- Account deletion needs `SUPABASE_SERVICE_ROLE_KEY` and stays on the server.

## Testing and CI

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

GitHub Actions runs lint, typecheck, Vitest, build, and the Playwright demo suite on Node 22. Auth, RLS, and publish browser tests need a configured Supabase project. See [docs/QA.md](docs/QA.md) and [docs/perf.md](docs/perf.md).

## Local setup

Requirements: Node.js 22+ and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Leave the Supabase variables empty to use the browser demo. Unconfigured deploys also serve `/p/demo` and `/r/demo`.

### Account-backed mode

1. Create a Supabase project.
2. In `.env.local` set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
3. Apply every file in `supabase/migrations/` in filename order. The series starts at `20261221000000_initial_schema.sql`.
4. Optional local sample data: run `supabase/seed.sql` in the SQL editor. Sign in as `alex.morgan@example.com` / `nexfolio-local-demo`. Do not load the seed on production.
5. In Supabase Auth URL settings, set the Site URL to `NEXT_PUBLIC_APP_URL` and allow `/auth/callback`.
6. Restart `npm run dev`, then sign up at `/signup`.

Never put `SUPABASE_SERVICE_ROLE_KEY`, `VIEW_HASH_SECRET`, or `AI_GATEWAY_API_KEY` in a `NEXT_PUBLIC_*` variable. Full setup: [docs/supabase-setup.md](docs/supabase-setup.md). Every variable the app or test suite reads is listed in [`.env.example`](.env.example).

## Docs

| Doc | Contents |
| --- | --- |
| [docs/CASE_STUDY.md](docs/CASE_STUDY.md) | Problem, decisions, audit-to-fix story, results |
| [docs/PRD.md](docs/PRD.md) | Product requirements |
| [docs/DESIGN.md](docs/DESIGN.md) | Refined Editorial visual system |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Data flow, RLS, publishing, AI routes |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Status and remaining work |
| [docs/AUDIT.md](docs/AUDIT.md) | Original ranked findings |
| [docs/QA.md](docs/QA.md) | Playwright and production smoke |
| [docs/perf.md](docs/perf.md) | Lighthouse scores |

## What’s next

- Drive the template gallery from `template_catalog`, or remove unused catalog rows
- Finish the accessibility pass, including landing contrast
- Custom SMTP, then require email confirmation
- Re-run the AI groundedness eval against a live Gateway model

See [docs/ROADMAP.md](docs/ROADMAP.md).
