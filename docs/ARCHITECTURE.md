# Nexfolio architecture

Next.js 15 App Router, React 19, Tailwind 3, optional Supabase. App code lives under `src/`. There is no separate API server. Browser clients talk to Supabase with the anon key; RLS is the authorization layer.

## Runtime map

| Path | Role |
| --- | --- |
| `src/app/page.tsx` | Marketing landing |
| `src/app/login/page.tsx`, `signup/page.tsx` | Auth forms |
| `src/app/auth/actions.ts` | Server actions: password sign-in, signup, Google OAuth, sign-out |
| `src/app/auth/callback/route.ts` | OAuth / email code exchange |
| `src/app/dashboard/**` | Workspace. Configured deploys send signed-out visitors to `/login` unless the demo cookie is set. |
| `src/app/api/ai/**` | Server AI routes for job match and resume tailoring. Keys stay on the server. |
| `src/lib/ai/**` | Model constant, profile grounding, guardrails, demo samples, rate limits, and usage logs. |
| `src/app/p/[slug]/page.tsx` | Public portfolio |
| `src/app/r/[slug]/page.tsx` | Public resume |
| `src/app/dashboard/resumes/[id]/print/page.tsx` | Owner print view; redirects to `/login` if signed out |
| `src/app/dashboard/settings/page.tsx` | Account media, vanity slugs, export, delete, sign-out |
| `src/app/api/career-assets/[...path]/route.ts` | Serves a career-assets object when the caller is the owner or the object is referenced by published content |
| `src/app/api/account/export/route.ts` | Authenticated JSON export of the signed-in account |
| `src/components/*` | Editors and shell |
| `src/hooks/use-demo-state.ts` | `localStorage` demo persistence |
| `src/lib/supabase/*` | Browser, cookie server, and public anon clients |
| `src/middleware.ts` | Session refresh. This is the only middleware file. |
| `src/app/robots.ts`, `sitemap.ts` | Crawl rules and published public slugs |
| `src/app/opengraph-image.tsx` and public OG routes | Dynamic share images |
| `next.config.ts` | Security headers, image formats, blocking metadata for crawlers |

## Data flow

```
Visitor
  ├─ no Supabase env  → demo mode, localStorage keys nexfolio-demo-*
  └─ Supabase env
        ├─ signed out → same demo UI (dashboard stays open)
        └─ signed in  → browser Supabase client + RLS
              ├─ profiles / experiences / educations / projects
              ├─ resumes.content (private JSON document)
              └─ website_publications.draft_content

Publish resume  → sanitized resumes.public_content + slug + is_public
Publish site    → website_publications.published_snapshot + visibility=public
Public reader   → createPublicClient() (no cookies) → /r/[slug] or /p/[slug]
```

Demo and account modes share the same editors. Each editor sets `accountMode` after `auth.getUser()` succeeds (`src/components/profile-editor.tsx:50-54`, `resume-manager.tsx:151-155`, `website-builder.tsx:50-52`).

Profile save uses RPC `save_master_profile` (`profile-editor.tsx:168`). Resume and website writes are direct table updates from the browser.

## Auth flow

1. Login/signup forms post to server actions in `src/app/auth/actions.ts`.
2. Password sign-in calls `signInWithPassword`, then redirects to `/dashboard`.
3. Signup stores `first_name` / `last_name` in user metadata and sets `emailRedirectTo` to `${NEXT_PUBLIC_APP_URL}/auth/callback`.
4. Google OAuth starts only from the login page (`signInWithGoogle`).
5. `/auth/callback` exchanges `code` for a session. `next` must be a same-origin path (`callback/route.ts:12-16`).
6. Sign-out is a server action used from Settings (`src/app/dashboard/settings/page.tsx:30`).
7. Trigger `on_auth_user_created` inserts `profiles` and `subscription_accounts` (`20261221000000_initial_schema.sql:239-266`).

There is no password-reset route.

## Middleware

`src/middleware.ts` is the only middleware file. Next.js compiles it because the app directory is `src/app`.

It refreshes the session with `supabase.auth.getUser()` when env vars exist. `getUser()` is used instead of `getClaims()` so the Auth server validates the session and a revoked token cannot keep a stale cookie alive. Middleware does not protect `/dashboard`. If env vars are missing, it returns `NextResponse.next()`.

## Schema: which migrations are authoritative

`supabase/migrations/` contains one series: `20261221000000` onward. Apply every file in filename order on a new project. The live tables match `src/lib/supabase/database.types.ts`. Setup steps are in `docs/supabase-setup.md`.

### `20261221*` tables the app uses

- `profiles` — one row per user. Skills, certifications, languages, social links as `text[]` after `20261221020000`.
- `experiences`, `educations`, `projects` — owner career history. Dates are `date` after alignment migrations. `Present` saves as a null end date with `experiences.is_current = true`.
- `resumes` — `content` (private editor JSON), `public_content` (published snapshot), `slug`, `is_public`, `template`.
- `website_publications` — one site per user (`user_id` unique). `draft_content`, `published_snapshot`, `slug`, `visibility`, `theme`.
- `profiles.avatar_path` and `projects.image_path` — storage paths in the private `career-assets` bucket.
- `media_assets` — owner metadata for uploaded images.
- `publication_slug_redirects` — previous portfolio and resume slugs.
- `portfolio_view_counts` — owner-readable view totals. `portfolio_view_dedup` stores daily visitor hashes only.

### Tables present but unused by UI

`skills`, `certifications`, `resume_sections`, `template_catalog`, `subscription_accounts`.

`ai_generation_logs` stores per-user AI usage. Signed-in routes insert a row after each live request and count recent rows for hourly and daily quotas.

`save_master_profile` also rewrites `public.skills` (`20261221030000_...sql:79-82`). The UI reads `profiles.skills`.

### RLS summary (`20261221*` after `20261221050000`)

| Table | Authenticated | Anon |
| --- | --- | --- |
| profiles, experiences, educations, skills, projects, certifications | Owner CRUD | No access |
| resumes | Owner CRUD | `SELECT` published rows; columns limited to `id, name, target_role, template, slug, is_public, public_content, updated_at` |
| website_publications | Owner CRUD | `SELECT` public rows with snapshot; columns limited to `id, title, slug, visibility, theme, published_snapshot, published_at, created_at, updated_at` |
| template_catalog | Read active | Read active |
| subscription_accounts | Owner read | None |
| ai_generation_logs | Owner read and insert | None |
| media_assets + `career-assets` | Owner folder | Read objects referenced by a published snapshot |
| publication_slug_redirects | Owner read/write | Resolve via `resolve_public_slug` only |
| portfolio_view_counts | Owner read | Increment via `record_portfolio_view` |
| portfolio_view_dedup | None | None |

Public policies are anon-only (`20261221050000`). Public pages use `createPublicClient()` so a signed-in visitor does not query through the authenticated role (`src/lib/supabase/public-server.ts:4-16`).

`draft_content`, resume `content`, and `password_hash` are not granted to anon. `20261229020000` reasserts those column grants.

## Publishing pipeline

**Resume**

1. Owner edits `resumes.content` in `ResumeManager`.
2. Publish builds `public_content` in the browser (`makePublicResumeDocument`), sets `slug` and `is_public`. Contact fields stay empty unless `includeContact` is true.
3. A database trigger rewrites `public_content` from the private editor document so anonymous readers cannot receive unsanitized JSON.
4. `/r/[slug]` loads `public_content` where `is_public = true` and shows contact only when `includeContact` is true.
5. Unpublish sets `is_public = false` and `public_content = null`.

**Portfolio**

1. Owner edits `website_publications.draft_content`.
2. Publish saves, then copies `draft_content` into `published_snapshot` and sets `visibility = 'public'` (`website-builder.tsx:117-126`).
3. `/p/[slug]` resolves the current slug, including redirects from `publication_slug_redirects`, then reads `published_snapshot` where `visibility = 'public'`.
4. Unpublish sets `visibility = 'private'` and clears the snapshot. Old slugs then 404.
5. A published page records one daily view per hashed visitor when `VIEW_HASH_SECRET` is set. Raw IPs are not stored.

After `20261229020000`, profile, experience, education, and project changes refresh `website_publications.draft_content`. If the site is public, the same payload is written to `published_snapshot`. Custom title, headline, about, theme, section selection, and custom projects stay in place.

## Environment variables

From `.env.example`:

| Variable | Used by app? |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes |
| `NEXT_PUBLIC_APP_URL` | Yes, OAuth, email redirects, and canonical URLs |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes, server-only account deletion |
| `VIEW_HASH_SECRET` | Yes, hashes portfolio visitors; counting skips if unset |
| `AI_PROVIDER_API_KEY` | No. Live AI uses Vercel AI Gateway. |
| `AI_GATEWAY_API_KEY` | Local live AI only. Vercel deployments use OIDC. Never expose this to the browser. |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | No |

Empty Supabase URL/key keeps the public demo working and disables account features. Unconfigured deploys still serve `/p/demo` and `/r/demo` as public showcase pages.

## Platform headers and SEO

`next.config.ts` sets CSP, HSTS on HTTPS hosts, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `frame-ancestors 'none'`. CSP allows self-hosted assets, `/api/career-assets` images, HTTPS image URLs used by public portfolios, and Supabase HTTPS/WSS including storage image URLs. The assistant page talks only to same-origin `/api/ai` routes. AI Gateway calls stay on the server, so the browser CSP does not allow Gateway hosts. Canonical URLs, Open Graph tags, `robots.txt`, and the sitemap use `NEXT_PUBLIC_APP_URL`.

## CI

`.github/workflows/ci.yml`: Node 22, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` on PRs and `main`.

## Clients

- `src/lib/supabase/client.ts` — browser client; throws if env is missing.
- `src/lib/supabase/server.ts` — cookie client for server components and actions.
- `src/lib/supabase/public-server.ts` — anon client, `server-only`, no session persistence.
- `src/lib/supabase/admin.ts` — service-role client, `server-only`. Used only for account deletion.

None of the three pass the generated `Database` generic.
