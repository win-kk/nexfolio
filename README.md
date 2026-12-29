# Nexfolio

**Your Career. Your Next.**

Nexfolio is a career workspace for a master profile, tailored resumes, and a one-page portfolio.

Live deploy: [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app)

## Docs

| Doc | Contents |
| --- | --- |
| [docs/PRD.md](docs/PRD.md) | Problem, users, feature inventory, competitors, metrics, P0–P2 |
| [docs/DESIGN.md](docs/DESIGN.md) | Current UI, critique, target tokens and components |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Data flow, schema, RLS, auth, middleware, publishing |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phased, PR-sized implementation plan |
| [docs/AUDIT.md](docs/AUDIT.md) | Ranked findings and lint/typecheck/build results |
| [docs/perf.md](docs/perf.md) | Lighthouse method and scores |
| [docs/supabase-setup.md](docs/supabase-setup.md) | Environment variables, `20261221*` migrations, auth redirects, privacy |
| [docs/QA.md](docs/QA.md) | Playwright suite, env-gated preview runs, production smoke checklist |

## What works today

- **Public demo:** explore the workspace without signing in. Demo edits stay in this browser (`localStorage`).
- **Master profile:** personal details, summary, skills, experience, education, projects, certifications, languages, and links.
- **Resume studio:** create, duplicate, tailor, and refresh resumes from four layouts. With Supabase, resumes can be published and printed.
- **Template gallery:** four resume layouts that open the studio with that template selected.
- **Portfolio website:** edit a one-page site, pick an accent theme, preview, and publish when Supabase is configured.
- **Career assistant:** signed-in users get profile-grounded job match and resume tailoring through server routes. The signed-out demo uses sample responses and never calls an AI provider.

The current production deploy has been observed without Supabase credentials, so it runs as the browser demo. Published `/p/[slug]` and `/r/[slug]` pages need a configured project. Without credentials, `/p/demo` and `/r/demo` still render showcase pages.

## Not implemented yet

- Custom domains, multi-page sites
- Payments (skipped until a paid feature exists)

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS, Lucide
- Supabase Auth, Postgres, and Row Level Security (optional)

## Local setup

Requirements: Node.js 22+ and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Leave the Supabase variables empty to use the browser demo.

### Account-backed mode

1. Create a Supabase project.
2. In `.env.local` set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL=http://localhost:3000`
3. In the Supabase SQL editor, apply every file in `supabase/migrations/` in filename order. The series starts with `20261221000000_initial_schema.sql`. Details: [docs/supabase-setup.md](docs/supabase-setup.md).
5. In Supabase Auth URL settings, set the Site URL to `NEXT_PUBLIC_APP_URL` and allow `/auth/callback`.
6. Restart `npm run dev`, then sign up at `/signup`.

Never put `SUPABASE_SERVICE_ROLE_KEY`, `VIEW_HASH_SECRET`, or `AI_GATEWAY_API_KEY` in a `NEXT_PUBLIC_*` variable. Account deletion needs the service role key. Portfolio view counting needs `VIEW_HASH_SECRET`. Live AI uses Vercel AI Gateway. Local live calls need `AI_GATEWAY_API_KEY`. The demo works without any AI key.

## Quality checks

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

GitHub Actions runs lint, typecheck, unit tests, build, and the Playwright demo suite on Node 22 with `npm ci`. Auth, RLS, and publishing browser tests need a configured Supabase project; see [docs/QA.md](docs/QA.md).
