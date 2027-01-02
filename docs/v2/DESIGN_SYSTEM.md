# Design system — Nexfolio V2

## 1. Creative direction
Create a distinctive **career publication meets focused workspace**. It should feel confident, human, useful, and welcoming to every career stage.

Avoid generic AI SaaS dashboards, excessive gradients, glassmorphism, dense admin tables, and loud student-only styling.

The existing Refined Editorial system is a useful foundation. Evolve it; do not discard it without a visual audit.

## 2. Brand character
Confident, not corporate. Editorial, not old-fashioned. Friendly, not childish. Premium-feeling while the core product remains accessible. Calm in high-focus editing workflows.

## 3. Visual foundations
Start from existing tokens in docs/DESIGN.md and tailwind.config.ts. Audit before changing values.
- Warm paper / soft neutral surfaces.
- Deep ink for primary text and navigation.
- One warm accent for primary actions and emphasis.
- Secondary accents only for semantic states, tags, and data visualisation.
- Display serif paired with readable sans.
- Monospaced micro-labels only for metadata.
- Hairline dividers, generous spacing, restrained shadows.
- Consistent icon family and stroke weight.

Do not reintroduce old navy/slate overrides or create a competing design system.

## 4. Three coordinated experiences

### Marketing
Clear one-sentence value proposition and one primary CTA. Show profile → resume / cover letter / opportunity → portfolio. Use real screenshots or clearly labelled demo data. Explain privacy and AI guardrails. No claims implying unavailable features.

### Workspace
Desktop: persistent sidebar, clear title, contextual actions, readable content width.
Mobile: compact top bar and accessible navigation drawer; never squeeze a desktop sidebar onto a phone.
Keep main actions visible without covering content. Use progressive disclosure. Forms need save state, retry, labels, and keyboard access. Tables become cards or labelled scroll regions, never page-level overflow.

### Public portfolio and documents
Portfolio feels like an intentional personal website. Resume remains print-ready and ATS-conscious. Contact visibility is explicit. Themes change typography, spacing, layout, and component treatment — not only colour.

## 5. Responsive rules
Test at 320, 360, 375, 390, 430, 768, 1024, 1280, and 1440 CSS px.
- No horizontal page overflow.
- Tap targets at least 44 × 44 CSS px.
- Body text generally 15–17px.
- Labels readable; do not rely on tiny uppercase text.
- Consistent spacing and max-widths.
- Respect mobile safe areas.
- Keyboard-only use, visible focus, reduced motion, and 200% zoom.
- Dialogs fit viewport and remain scrollable.
- Sticky navigation does not obscure anchors or focused controls.

## 6. Key screen redesigns
1. Landing: universal positioning, workflow story, example outputs, privacy trust, demo CTA.
2. Dashboard: actionable overview, not a marketing page.
3. Profile: modular sections, completion guidance, evidence links, import/export.
4. Resume studio: template selection, editing, live preview, tailoring diff.
5. Cover letter studio: editor + context panel + evidence checklist.
6. Opportunities: board/table toggle, filters, next-action reminders, linked documents.
7. Portfolio builder: visibility, theme preview, media, disclosure.
8. Career AI: task-oriented workspace with evidence and editable suggestions.
9. Settings: account, privacy, export/delete, integrations, language.

## 7. Interaction and content
- Explicit save or clear autosave status and retry.
- Never show success before server confirmation.
- Disable publish while loading, saving, stale, or invalid.
- Destructive actions require confirmation.
- Errors explain what happened and next action.
- Empty states may show examples but never silently insert demo content into accounts.
- Every control needs labels, focus, keyboard behaviour, and accessible status announcements.

## 8. Internationalisation
Design for English and Thai. Avoid fixed widths that break with Thai wrapping. Use locale-aware dates/numbers. App UI language is independent from resume language. Never machine-translate user-authored career facts without explicit action.
