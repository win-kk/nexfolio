# Supabase setup

Nexfolio keeps its public browser demo independent from Supabase. The authenticated workspace becomes available after a project is configured.

The live schema is the `20261221*` migration series in `supabase/migrations/`. Apply those files in filename order. Do not apply any other series.

## 1. Create a project

1. Create a Supabase project at https://supabase.com/dashboard.
2. Open **Project Settings → API**.
3. Copy the Project URL and the publishable/anon key.
4. In Vercel, open the Nexfolio project → **Settings → Environment Variables**.
5. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Add `NEXT_PUBLIC_APP_URL` with the deployed Nexfolio URL (for example, your Vercel production URL); signup and Google OAuth use it for callback redirects.
7. Add `SUPABASE_SERVICE_ROLE_KEY` as a server-only Vercel variable. Account deletion fails closed without it.
8. Add `VIEW_HASH_SECRET` as a server-only Vercel variable. Portfolio view counting skips until it is set.
9. For local live AI, add `AI_GATEWAY_API_KEY` to `.env.local`. Vercel deployments use OIDC and do not need that key.
10. Add the same values to `.env.local` only if you later run the project locally, using `http://localhost:3000` for `NEXT_PUBLIC_APP_URL` there.

The public anon key is designed for browser applications. Row Level Security (RLS) is mandatory. Never put a service-role key in client code or a `NEXT_PUBLIC_*` variable.

## 2. Create the database

In the Supabase SQL editor, apply every file in `supabase/migrations/` in ascending filename order:

1. `20261221000000_initial_schema.sql`
2. `20261221010000_security_performance_hardening.sql`
3. `20261221020000_align_application_and_atomic_profile_save.sql`
4. `20261221030000_portfolio_publications_and_profile_date_handling.sql`
5. `20261221040000_restrict_public_snapshot_column_access.sql`
6. `20261221050000_refine_public_snapshot_policies.sql`
7. `20261229010000_profile_date_present_and_normalization.sql`
8. `20261229020000_publication_privacy_and_portfolio_sync.sql`
9. `20261229030000_media_uploads_and_published_asset_reads.sql`
10. `20261229040000_vanity_slugs_and_redirects.sql`
11. `20261229050000_portfolio_view_counts.sql`
12. `20261229190000_ai_usage_insert_policy.sql`

If later timestamped migrations are present, apply those next, still in filename order.

A fresh apply creates:

- one master profile per user
- structured experience, education, and project records
- multiple independent resumes
- one `website_publications` row per user for portfolio drafts and published snapshots
- owner-only RLS policies
- public-read policies for published resume and portfolio snapshots
- an empty-profile signup trigger

The generated TypeScript schema in `src/lib/supabase/database.types.ts` matches this series.

## 3. Configure authentication

In **Authentication → URL Configuration**, set the Site URL to the deployed Nexfolio URL. Ensure `NEXT_PUBLIC_APP_URL` matches that URL. Add the production URL and required Vercel preview URLs to allowed redirect URLs. Enable the sign-in providers you intend to support. Until custom SMTP is configured, keep the Supabase mailer on autoconfirm so local and early deploys can sign in without a confirmation email. Turn confirmation on only after SMTP is ready.

## 4. Load sample data (local only)

`supabase/seed.sql` inserts one sample account with the same Alex Morgan career history used by the browser demo: profile, experience, education, projects, skills, two resumes, and a published portfolio.

1. Apply every migration first.
2. Open the **local** or development project's SQL editor. Do not run this file on production.
3. Paste and run `supabase/seed.sql`.
4. Sign in with `alex.morgan@example.com` and password `nexfolio-local-demo`.

The script is idempotent for that sample user id. Re-running it replaces the sample rows. Public URLs after a successful load:

- `/p/alex-morgan`
- `/r/alex-morgan-resume`

If you use the Supabase CLI locally, `supabase db reset` applies migrations and then `supabase/seed.sql`.

## Implementation boundary

Email/password sign-in, signup, Google OAuth initiation, and the auth callback UI/routes already exist in the repository. Session refresh runs in `src/middleware.ts`. The master Profile editor loads and saves the authenticated user’s profile, experience, and education records through `save_master_profile`. Resume creation, editing, deletion, profile refresh, and independent content snapshots persist in Supabase. The one-per-user portfolio is stored in `website_publications`. Public resume and portfolio routes read only explicitly published snapshots through a cookie-free anonymous server client.

These features still require a configured Supabase project and end-to-end testing before production use.

## Privacy model

- Profiles and career history are private and owner-only.
- A resume is public only when `is_public = true` and it has a non-null slug.
- A portfolio is public only when `website_publications.visibility = 'public'` and it has a non-null slug.
- Public pages read `resumes.public_content` and `website_publications.published_snapshot`, never private profile tables.
- Anonymous clients cannot select resume `content`, portfolio `draft_content`, or `password_hash`.
- Published resume snapshots omit email, location, and website unless the owner opted in. The database rewrites `public_content` on publish so this does not depend on the browser.
- Profile edits refresh `website_publications.draft_content` and, when the site is public, `published_snapshot`.
- Unpublishing a resume sets `is_public = false`. Unpublishing a portfolio sets `visibility = 'private'` and clears the snapshot. Public routes must stop returning the document.
- Career images stay in the private `career-assets` bucket. Owners can write their own folder. Anonymous readers can fetch an object only when a published snapshot references that path.
- Portfolio views store a daily visitor hash, never a raw IP. Only the owner can read the count.
