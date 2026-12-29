# Nexfolio audit

Honest snapshot of the repo at `main` (`4141175`) and the live site `https://nexfolio-plum.vercel.app`. Claims cite code. Items marked **inferred** were not executed against a live Supabase project.

## Verification runs

Environment: Node `v24.24.0`, npm `10.9.9`. CI uses Node 20 (`.github/workflows/ci.yml`). The repo had no lockfile; `npm install` generated `package-lock.json` locally and was not committed.

| Check | Command | Result |
| --- | --- | --- |
| Install | `npm install` | Exit 0. 370 packages. `npm audit`: 2 vulnerabilities (1 moderate, 1 high) in Next's nested `postcss`. |
| Lint | `npm run lint` (`eslint .`) | Exit 0. No findings. |
| Typecheck | `npx tsc --noEmit` | Exit 0. No `typecheck` script in `package.json`. |
| Build | `npm run build` (`next build`) | Exit 0. Next.js 15.5.31. Middleware compiled as `src/middleware`. |

Build routes: `/`, `/dashboard`, `/dashboard/profile`, `/dashboard/resumes`, `/dashboard/website`, `/dashboard/templates`, `/dashboard/assistant`, `/dashboard/settings`, `/dashboard/help`, `/login`, `/signup` static; `/auth/callback`, `/dashboard/[section]`, `/dashboard/resumes/[id]/print`, `/p/[slug]`, `/r/[slug]` dynamic.

Live site (fetched 2026-12-29): landing renders. `/signup` shows “Supabase credentials have not been configured yet.” `/dashboard/settings` is the browser-demo settings page. `/p/demo` and `/r/demo` return 404. `/robots.txt` returns 404.

Authenticated persistence, RLS, and publishing were **not** exercised end-to-end. Those findings are from code and migrations.

## Status after Phase 1 foundation work

Updated on the foundation branch. Items below that are not listed here keep their original finding text.

| Finding | Status |
| --- | --- |
| C2 two migration series | Fixed. `0001`–`0006` removed. Setup docs describe only `20261221*`. |
| H3 unused root middleware | Fixed. Root `middleware.ts` deleted. `src/middleware.ts` keeps `getUser()`. |
| M5 setup docs / README drift | Partially fixed. Setup doc and README now match the live migration series and CI scripts. |
| M7 dead `[section]` stub | Fixed. Unknown `/dashboard/*` routes use the Next.js 404. |
| H1 `Present` end dates | Fixed in code. New migration accepts `Present`; editor normalizes dates on load. Live save still needs a configured Supabase project. |
| H4 portfolio live sync | Fixed in schema. New trigger updates `website_publications` drafts and public snapshots. Live publish still needs 1.1. |
| H6 public resume contact | Fixed on the server/DB path. Default snapshots omit email, location, and website unless the owner opts in. |
| L2 anon column grants | Reasserted in `20261229020000`. Live REST confirmation still needs 1.1. |
| M4 date round-trip format | Fixed in the editor. Reloaded experience dates show `MM/YYYY`; education dates show `YYYY`. |
| M12 CI / lockfile | Partially fixed. Lockfile committed; CI runs `npm ci`, lint, typecheck, unit tests, and build. |
| L10 duplicate middleware files | Fixed with H3. |
| M6 SEO surface | Fixed. Per-page metadata, `generateMetadata` on `/p/[slug]` and `/r/[slug]`, `robots.ts`, `sitemap.ts`, canonical URLs, and Open Graph images. |
| M12 PostCSS audit | Fixed without Next 16. `postcss` is overridden to 8.5.35; `npm audit` reports 0 vulnerabilities. |

## Findings

### Critical

**C1. Production is a browser-only demo.**  
`https://nexfolio-plum.vercel.app/signup` reports missing Supabase credentials. Account save, publish, and `/p/[slug]` `/r/[slug]` cannot work until `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Public pages call `notFound()` when those env vars are empty (`src/app/p/[slug]/page.tsx:21`, `src/app/r/[slug]/page.tsx:20`).

**C2. Two incompatible migration series.**  
`supabase/migrations/` contains `0001`–`0006` and `20261221000000`–`20261221050000`. They define different tables and column types (`websites` vs `website_publications`; `profiles.languages` jsonb vs `text[]`; experience dates as `text` vs `date`). The app queries `website_publications` (`src/components/website-builder.tsx:54`, `src/app/p/[slug]/page.tsx:26`) and `src/lib/supabase/database.types.ts` matches the `20261221*` schema. `docs/supabase-setup.md:19` tells operators to run `0001`–`0006` first, then only `20261221000000`. Applying both series on one database is unsafe (**inferred** type/table collisions). Authoritative series: `20261221000000` through `20261221050000`. See `docs/ARCHITECTURE.md`.

### High

**H1. Saving a profile with “Present” (or any non-date end value) fails.**  
The editor placeholder is `Present` (`src/components/profile-editor.tsx:223`). `save_master_profile` parses dates with `nexfolio_parse_date`, which accepts `MM/YYYY`, `YYYY`, or a Postgres `date` cast (`supabase/migrations/20261221030000_portfolio_publications_and_profile_date_handling.sql:15-27`, `:64`). `"Present"::date` raises. Empty end dates become `NULL` and succeed. **Inferred** until run against Supabase.

**H2. `/dashboard` is not auth-gated.**  
`src/app/dashboard/layout.tsx:4-6` keeps the workspace open even when Supabase is configured. Unauthenticated visitors use `useDemoState` (`src/hooks/use-demo-state.ts`). Landing CTAs go to `/dashboard`, not `/login` (`src/app/page.tsx:23`, `:33`). Production currently has no credentials, so every visitor is in demo mode.

**H3. Next.js uses `src/middleware.ts`; root `middleware.ts` is unused.**  
Build output names the middleware `src/middleware`. The source map includes `./src/middleware.ts` and `auth.getUser()`. The last middleware commit (`d3767ee`) edited root `middleware.ts` to `getClaims()` (`middleware.ts:28`). That change never runs. `src/middleware.ts:24` still calls `getUser()`. Neither file redirects unauthenticated users.

**H4. Portfolio “live sync” does not match the current schema.**  
`0004_sync_portfolio_from_master_profile.sql` updates `public.websites`. The app reads and writes `website_publications`. There is no equivalent trigger on the `20261221*` series. The website editor rewrites `draft_content` on load (`src/components/website-builder.tsx:96-97`) and does not refresh `published_snapshot` until Save or Publish. A published `/p/[slug]` page can stay stale after profile edits.

**H5. The career assistant is not an AI model.**  
`src/app/dashboard/assistant/page.tsx:8-16`, `:68-71` runs a fixed 15-skill keyword match in the browser. `AI_PROVIDER_API_KEY` in `.env.example` is unused. Profile skills outside that list are dropped when loading an account (`assistant/page.tsx:37-38`).

**H6. Public resume snapshots always include contact fields.**  
`makePublicResumeDocument` copies `email`, `location`, and `website_url` regardless of selected sections (`src/components/resume-manager.tsx:32-41`). `/r/[slug]` renders them (`src/app/r/[slug]/page.tsx:49-51`). Sanitization is client-side; RLS does not rewrite `public_content`. An owner can write any JSON into their own public snapshot.

### Medium

**M1. Two visual systems.**  
Landing, dashboard home, help, and resume studio use the cream/pink neo-brutalist language (`src/app/globals.css:5-14`). Login, signup, profile editor, templates, assistant, and website editor still use navy/blue slate (`src/app/login/page.tsx:12-14`, `src/components/profile-editor.tsx:18-19`). `.nex-app` then overrides Tailwind classes with `!important` (`globals.css:45-111`). `tailwind.config.ts` still defines the old `navy` / `blue` / `mist` tokens.

**M2. Demo resumes are not real documents.**  
Demo `createResume` stores metadata and a name/headline snapshot, not `document` (`src/components/resume-manager.tsx:178`). Preview falls back to grey placeholder bars (`ResumeSheet`, `:81-89`). Account-mode create does snapshot profile, experience, education, and projects (`:197-204`). PDF export is account-only (`:417`).

**M3. Website editor preview is incomplete.**  
Editor preview renders projects and placeholder copy for other sections (`src/components/website-builder.tsx:228`). The public page renders experience, education, skills, certifications, and contact (`src/app/p/[slug]/page.tsx:45`). Owners cannot see the published layout until they publish.

**M4. Date round-trip changes the editor format.**  
`20261221*` stores experience and education dates as `date`. After reload, the editor shows ISO strings such as `2025-06-01` (`profile-editor.tsx:81-82`) while placeholders still say `MM/YYYY` / `YYYY`.

**M5. Setup docs and README disagree with the running app.**  
`docs/supabase-setup.md` describes `0001`–`0006` as the main schema and claims profile-linked website fields sync immediately via triggers. Current code uses `website_publications` and client-side draft refresh. README quality checks omit typecheck.

**M6. No SEO surface for public pages.**  
Fixed on the platform branch. Public portfolio and resume pages export `generateMetadata` with the person’s name and headline. `src/app/robots.ts` and `src/app/sitemap.ts` list published slugs. Canonical URLs use `NEXT_PUBLIC_APP_URL`. Unconfigured deploys serve demo pages at `/p/demo` and `/r/demo`. Production still needs this branch deployed.

**M7. Dead and leftover UI.**  
`src/app/dashboard/[section]/page.tsx` is a “Coming in development” stub. Static routes win, so it only serves unknown sections. `template_catalog` seeds 14 templates (`20261221000000_initial_schema.sql:270-285`); the UI hardcodes four (`src/components/template-gallery.tsx:11-16`). Resume CSS still defines unused theme classes (`globals.css:67-80`).

**M8. Accessibility and mobile gaps.**  
Landing nav is `hidden` below `md` with no replacement menu (`src/app/page.tsx:18`). Hero headline and tagline use `whitespace-nowrap` (`page.tsx:30-31`). Resume preview dialog has no focus trap (`resume-manager.tsx:419`). Header menu is a `<details>` without Escape handling (`dashboard-shell.tsx:60-66`). Several controls are 10px type (`profile-editor.tsx:19`). Contrast of `#8a5d8f` on cream is unverified.

**M9. Auth product gaps.**  
No password reset, email change, or account deletion. Signup Google OAuth is missing (`src/app/signup/page.tsx` has no Google form; login does, `login/page.tsx:32`). `handle_new_user` writes `contact_email`, not `email` (`20261221000000_initial_schema.sql:247-251`); the editor later copies `user.email` if the profile email is empty (`profile-editor.tsx:55`).

**M10. Client-side data access and `any`.**  
Profile, resume, and website editors talk to Supabase from the browser with the anon key and RLS. Public pages disable `@typescript-eslint/no-explicit-any` (`src/app/p/[slug]/page.tsx:1`, `src/app/r/[slug]/page.tsx:1`). Browser and server clients are untyped (`src/lib/supabase/client.ts:11`, `server.ts:14`) despite generated `database.types.ts`.

**M11. `save_master_profile` deletes and reinserts child rows.**  
Each save wipes experiences, educations, projects, and skills (`20261221030000_...sql:60-82`). Row IDs change. Resume documents keep their own JSON copies, so existing resumes do not break, but any future foreign key to those IDs would.

**M12. CI and dependency hygiene.**  
CI now runs `npm ci`, lint, typecheck, unit tests, and build. The remaining PostCSS advisories were in Next 15.5.31’s nested `postcss@8.4.31`. The platform branch overrides PostCSS to 8.5.35 and keeps Next on 15.5.31. `npm audit` reports 0 vulnerabilities. Next 16 remains an optional later upgrade.

### Low

**L1.** Unused schema: `resume_sections`, `certifications` table, `media_assets`, `subscription_accounts`, `ai_generation_logs`, storage bucket `career-assets`. Skills are stored both as `profiles.skills` and `public.skills`.

**L2.** Anon column grants include internal `id` on published resumes and websites (`20261221040000_restrict_public_snapshot_column_access.sql:3-8`). Drafts and `password_hash` are not granted to anon.

**L3.** Public RLS lets anon list every published resume/portfolio, not only a known slug (`20261221050000_refine_public_snapshot_policies.sql:3-8`). Slugs include a random suffix (`resume-manager.tsx:380`).

**L4.** `PrintButton` label is “Download PDF”; it calls `window.print()` (`src/components/print-button.tsx:9-12`).

**L5.** Demo persona is inconsistent: landing hero is Alex Kim (`src/components/hero-showcase.tsx:25`); workspace demo is Alex Morgan (`profile-editor.tsx:23-24`).

**L6.** `website-builder.tsx:322` writes `theme_configuration: { theme }` using React state `theme`, not the selected `template` argument.

**L7.** Website load sync writes on every editor open (`website-builder.tsx:96`), including while the site is already public.

**L8.** No automated browser tests. Auth, RLS, and publish flows need a configured Supabase project.

**L9.** `eslint` resolved to 9.39.5; install warned that ESLint 9 is no longer supported.

**L10.** Root `middleware.ts` and `src/middleware.ts` both exist. Harmless today because Next compiles the `src` file; confusing for later auth work.

## What is in good shape

- Owner-only RLS on private tables in the `20261221*` series.
- Public reads use a cookie-free anon client (`src/lib/supabase/public-server.ts`).
- Public resume pages select `public_content`, not editor `content` (`src/app/r/[slug]/page.tsx:24-29`).
- Public portfolio pages select `published_snapshot` (`src/app/p/[slug]/page.tsx:25-29`).
- Column grants after `20261221040000` keep `draft_content`, `password_hash`, and resume `content` off the anon role.
- Auth callback checks `next` is a same-origin path (`src/app/auth/callback/route.ts:12-16`).
- External links on public pages allow only `http`/`https`.
- Lint, `tsc`, and production build currently pass.
- Local Lighthouse scores are recorded in `docs/perf.md`.

## Out of scope for this audit run

No Supabase project was available, so signup, RLS, publish/unpublish, and PDF print were not clicked through. Re-test those after production credentials exist.
