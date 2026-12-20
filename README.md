# Nexfolio

**Your Career. Your Next.**

Nexfolio is an open, interactive career-management portfolio project. Visitors can explore the product and try its demo workspace without creating an account or paying.

## Public demo goals

- Public landing page and workspace; no login wall.
- Interactive master career profile editor.
- Multiple resume versions and template selection.
- Portfolio website editor and visitor preview.
- AI-assistant prototype with transparent limitations until a protected provider is configured.
- Sample data only; never enter sensitive personal information in the public demo.

## Product principles

- One master career profile as the source of truth.
- Resume versions select and tailor information from that profile.
- Content and visual templates remain separate.
- Platform-provided templates only; no community marketplace.
- No custom domains or payment processing in the portfolio demo.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Lucide icons
- Supabase packages are retained for future backend work, but the public demo does not require Supabase credentials.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Current status

The public marketing site and workspace UI are deployed on Vercel. Some workspace tools are interactive prototypes and currently use browser state or preview-only behavior. Durable cross-device storage, real publishing, authenticated accounts, PDF rendering, and live AI provider integration are not yet complete. Do not treat preview controls as production services.
