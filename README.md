# Nexfolio

**Your Career. Your Next.**

Nexfolio is a career workspace for building a master profile, tailoring multiple resumes, and publishing a one-page portfolio.

## What works today

- **Public demo:** explore the workspace without signing in. Demo edits are stored in this browser only.
- **Master profile:** manage personal details, summary, skills, experience, education, projects, certifications, languages, and links.
- **Resume studio:** create and duplicate independent resumes from four supported layouts (Professional, Modern, Minimal, and Executive), tailor content and section visibility, change layouts without losing content, and refresh from the master profile. With Supabase configured, resumes can also be published/unpublished and printed/exported to PDF.
- **Template gallery:** select a supported resume layout and open the resume studio with that template preselected.
- **Portfolio website:** edit a one-page portfolio, choose a theme, save it, and preview it. With Supabase configured, you can publish or unpublish a public link.
- **Career assistant prototype:** compare a job description with known skills using transparent local keyword matching. It is not an AI model and does not make hiring predictions.

## Requires a configured Supabase project

The public demo works without credentials. To enable account-backed features, configure Supabase and apply the database migrations. Authenticated users can then save their profile, resumes, and portfolio across sessions and devices.

See [Supabase setup](docs/supabase-setup.md) for environment variables, migrations, authentication redirect URLs, and privacy details.

## Not implemented yet

- AI-provider integration and generated career recommendations
- Media uploads, portfolio analytics, and multi-page websites
- Advanced resume design controls and a template marketplace
- Payments and subscription processing

Do not treat prototype features as production services.

## Stack

- Next.js App Router and TypeScript
- React and Tailwind CSS
- Lucide icons
- Supabase Auth, Postgres, and Row Level Security (optional)

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Leave the Supabase variables blank to use the browser-only demo.

## Quality checks

```bash
npm run lint
npm run build
```

GitHub Actions runs both checks for pull requests and pushes to `main`. The repository does not currently include automated browser tests, so real authentication, database publishing, and device-specific behavior still require end-to-end verification against a configured Supabase project.
