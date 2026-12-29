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
| [docs/supabase-setup.md](docs/supabase-setup.md) | Older Supabase notes. Prefer ARCHITECTURE.md for which migrations to apply |

## What works today

- **Public demo:** explore the workspace without signing in. Demo edits stay in this browser (`localStorage`).
- **Master profile:** personal details, summary, skills, experience, education, projects, certifications, languages, and links.
- **Resume studio:** create, duplicate, tailor, and refresh resumes from four layouts. With Supabase, resumes can be published and printed.
- **Template gallery:** four resume layouts that open the studio with that template selected.
- **Portfolio website:** edit a one-page site, pick an accent theme, preview, and publish when Supabase is configured.
- **Career assistant prototype:** local keyword match against a fixed skill list. It is not an AI model.

The current production deploy has been observed without Supabase credentials, so it runs as the browser demo. Public `/p/[slug]` and `/r/[slug]` pages need a configured project.

## Not implemented yet

- AI-provider integration
- Media uploads, analytics, custom domains, multi-page sites
- Password reset, account export/delete
- Payments

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS, Lucide
- Supabase Auth, Postgres, and Row Level Security (optional)

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm install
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
3. In the Supabase SQL editor, apply **only** these files, in order:
   - `supabase/migrations/20261221000000_initial_schema.sql`
   - `supabase/migrations/20261221010000_security_performance_hardening.sql`
   - `supabase/migrations/20261221020000_align_application_and_atomic_profile_save.sql`
   - `supabase/migrations/20261221030000_portfolio_publications_and_profile_date_handling.sql`
   - `supabase/migrations/20261221040000_restrict_public_snapshot_column_access.sql`
   - `supabase/migrations/20261221050000_refine_public_snapshot_policies.sql`
4. Do **not** also apply `0001_initial_schema.sql` … `0006_public_resume_content_snapshots.sql`. That older series defines a different schema. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
5. In Supabase Auth URL settings, set the Site URL to `NEXT_PUBLIC_APP_URL` and allow `/auth/callback`.
6. Restart `npm run dev`, then sign up at `/signup`.

Never put `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_*` variable. The app does not use the service role, AI, or Stripe keys yet.

## Quality checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

GitHub Actions currently runs lint and build on Node 20. There is no committed lockfile and no browser test suite. Auth, RLS, and publishing still need a configured Supabase project.
