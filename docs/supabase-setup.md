# Supabase setup

> **Correction (see [ARCHITECTURE.md](ARCHITECTURE.md) and [AUDIT.md](AUDIT.md)):** the live app uses the `20261221000000`–`20261221050000` migrations. Do not apply `0001`–`0006` on a new project, and do not apply both series. The steps below that mention `0001`–`0006` are outdated.

Nexfolio keeps its public browser demo independent from Supabase. The authenticated workspace becomes available after a project is configured.

## 1. Create a project

1. Create a Supabase project at https://supabase.com/dashboard.
2. Open **Project Settings → API**.
3. Copy the Project URL and the publishable/anon key.
4. In Vercel, open the Nexfolio project → **Settings → Environment Variables**.
5. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Add `NEXT_PUBLIC_APP_URL` with the deployed Nexfolio URL (for example, your Vercel production URL); signup and Google OAuth use it for callback redirects.
7. Add the same values to `.env.local` only if you later run the project locally, using `http://localhost:3000` for `NEXT_PUBLIC_APP_URL` there.

The public anon key is designed for browser applications. Row Level Security (RLS) is mandatory. Never put a service-role key in client code or a `NEXT_PUBLIC_*` variable.

## 2. Create the database

In Supabase, open **SQL Editor → New query** and run the SQL migrations in `supabase/migrations/` in ascending version order. Run `0001_initial_schema.sql` through `0006_public_resume_content_snapshots.sql` in sequence. The additional `20261221000000_initial_schema.sql` migration is a supplemental schema foundation for future platform capabilities; apply it last when setting up a new project. Do not reorder migrations.

The migration creates one master profile per user, structured experience/education/project records, multiple independent resumes, one portfolio website per user, owner-only RLS policies, explicit public-read policies for published documents, and an empty-profile signup trigger.

## 3. Configure authentication

In **Authentication → URL Configuration**, set the Site URL to the deployed Nexfolio URL. Ensure `NEXT_PUBLIC_APP_URL` matches that URL. Add the production URL and required Vercel preview URLs to allowed redirect URLs. Enable the sign-in providers you intend to support. Configure SMTP before relying on email confirmation for real users.

## Implementation boundary

Email/password sign-in, signup, Google OAuth initiation, and the auth callback UI/routes already exist in the repository. This foundation adds the durable database schema and session-refresh middleware. The master Profile editor loads and saves the authenticated user’s profile, experience, and education records through an atomic database function. Resume creation, editing, deletion, profile refresh, and independent content snapshots persist in Supabase. The one-per-user portfolio is also stored in Supabase, with an explicit Save changes action. Database triggers keep profile-linked website fields and career sections synchronized immediately when the master profile changes, while preserving custom website copy and projects. The profile-first workspace gate checks the authenticated account rather than relying only on browser-local state. Public resume and portfolio routes now read only explicitly published content. Public pages use a cookie-free anonymous server client. Public resume reads are restricted to a separate section-filtered JSON snapshot; anonymous database access cannot select private resume editor JSON or internal owner metadata. Public resumes include a print-to-PDF action. These features still require a configured Supabase project and end-to-end testing before production use.

## Privacy model

- Profiles and career history are private and owner-only.
- A resume is public only when `is_public = true` and it has a non-null slug.
- A website is public only when `is_public = true` and it has a non-null slug.
- Public pages read dedicated resume/website content snapshots, never private profile tables directly. Portfolio snapshots are minimized to rendered fields and omit internal owner IDs, row IDs, and timestamps. Public resumes use a separate sanitized snapshot and column-level grants so anonymous clients cannot read private editor content. Disabled sections are also scrubbed from stored public JSON, not merely hidden by the page renderer.
- Unpublishing sets `is_public = false`; public routes must stop returning the document.
