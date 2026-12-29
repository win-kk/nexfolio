# Nexfolio QA

Browser tests and the production smoke checklist. ROADMAP items: 1.8, 2.10, 2.11.

## Automated suite

Playwright lives in `e2e/`. CI runs the **non-env** suite on every pull request: no Supabase credentials, so the app stays in the browser demo.

```bash
npm ci
npx playwright install --with-deps chromium
npm run test:e2e
```

That command builds and starts the app locally when `PLAYWRIGHT_BASE_URL` is unset. Use `http://localhost:3000` for local runs. `/demo` redirects with the request host, and a `127.0.0.1` visit can drop the demo cookie.

### What the non-env suite covers

- Landing renders and CTAs route to `/signup`, `/login`, and `/demo` on desktop and at 375px
- Demo: create/save profile, unlock resumes, create a resume, open preview
- Demo website builder preview
- Signed-out `/dashboard` opens the demo when Supabase env is missing
- Print route shows the not-found page in the unconfigured demo (print is account-only)
- Missing `/p/[slug]` and `/r/[slug]` return HTTP 404 and stay out of `sitemap.xml`
- axe-core checks on landing, auth, and dashboard home. Auth and dashboard home fail CI on serious/critical violations. Existing landing color-contrast findings are recorded and do not fail CI.
- axe-core scans of profile, resumes, website, templates, and assistant are recorded under `test-results/a11y-*.json` and do not fail CI
- Visual smoke screenshots under `test-results/visual/`

### Env-gated suite (real Supabase)

Auth, signed-out dashboard redirects, print, and publish/unpublish run only when the target deploy has Supabase configured. They are skipped otherwise.

Against a Vercel preview or production URL:

```bash
PLAYWRIGHT_BASE_URL=https://<preview-or-production-host> npx playwright test
```

The suite detects a configured deploy by requesting signed-out `/dashboard` and expecting a redirect to `/login`.

Optional account reuse:

```bash
E2E_USER_EMAIL=you@example.com E2E_USER_PASSWORD='...' \
PLAYWRIGHT_BASE_URL=https://<preview-or-production-host> npx playwright test --grep @env
```

If those variables are omitted, the suite signs up a unique `example.com` address. If the project requires email confirmation, signup stops after the “check your email” message and publish tests skip until a confirmed `E2E_USER_EMAIL` is provided.

To run the env-gated suite against a local server, put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the environment, leave `PLAYWRIGHT_BASE_URL` unset, and run `npm run test:e2e`.

GitHub Actions does not store Supabase secrets for this suite. Run the env-gated job from a machine that can reach the preview.

## Manual production smoke (ROADMAP 1.8)

Use [https://nexfolio-plum.vercel.app](https://nexfolio-plum.vercel.app) after Supabase env and migrations are in place.

1. Open `/signup`. Confirm there is no missing-credentials banner. Create a test account, or sign in if confirmation email is required.
2. Open `/dashboard` signed out. Confirm the redirect to `/login?next=/dashboard`.
3. Open `/demo`. Confirm the Demo badge and that edits stay labeled as demo.
4. Sign in. Save a master profile with name, headline, skills, and one experience or education row. Use `MM/YYYY` dates.
5. Confirm Resumes and Website unlock.
6. Create a resume, open preview, then Export PDF / the print route. Confirm the document renders and Download PDF is present.
7. Publish the resume. Copy `/r/[slug]`. Open that URL in a signed-out window. Confirm the resume renders.
8. Unpublish the resume. Reload `/r/[slug]` signed out. Confirm the not-found page.
9. Create or edit the portfolio, save, then publish. Copy `/p/[slug]`. Open it signed out. Confirm the portfolio renders.
10. Unpublish the portfolio. Reload `/p/[slug]` signed out. Confirm the not-found page.
11. Request a password reset from `/forgot-password` and confirm the success message. Completing the email link is a staging check.
12. Sign out. Confirm `/dashboard` redirects to login again.

Record the date, deploy URL, test account email, public slugs, and pass/fail for steps 7–10.

## Accessibility notes (ROADMAP 2.10)

CI fails on serious or critical axe violations for login, signup, forgot-password, and the demo dashboard home. Landing still has accent color-contrast findings; those are written to the CI artifact. Profile, resume studio, website builder, templates, and assistant findings are also artifacts instead of merge blockers.
