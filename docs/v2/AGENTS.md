# AI coding-agent instructions — Nexfolio V2

These rules apply to Cursor, Codex, Claude Code, Copilot agents, and other coding assistants.

## Required reading
Read repository AGENTS.md, docs/v2/README.md, PRODUCT_SPEC.md, DESIGN_SYSTEM.md, ARCHITECTURE.md, AI_RULES.md, ROADMAP.md, QA_ACCEPTANCE.md, then inspect relevant code, tests, migrations, and docs.

## Operating mode
- Work in small, reviewable vertical slices.
- Inspect existing implementation before editing; old docs may be stale.
- Before editing, state goal, current behaviour, proposed behaviour, files, data impact, and tests.
- Prefer existing components, hooks, actions, types, and utilities.
- Preserve working features and backward compatibility.
- Never replace framework, auth, database, or hosting without a written case and explicit approval.
- Use feature branches and PRs; never commit directly to main.
- Do not merge, deploy, change production settings, or run destructive production operations without owner approval.
- Do not add dependencies unless necessary; explain security and maintenance impact.
- Do not create mock UI that pretends to persist or call AI.
- Never hardcode personal sample data into account mode.
- Keep demo and account data paths separate.

## Engineering
- TypeScript, lint, tests, and production build must pass.
- Validate user input server-side.
- Enforce ownership and RLS for persisted objects.
- Use additive migrations; never edit an applied migration.
- Update generated database types after schema changes.
- Keep secrets server-only.
- Handle loading, empty, error, retry, and success states.
- Avoid any; explain unavoidable exceptions.
- Do not suppress errors to make a build pass.
- Preserve accessibility, keyboard support, visible focus, and reduced motion.
- Support English/Thai text expansion and locale-aware dates.
- No inert UI controls.

## Design
Follow docs/v2/DESIGN_SYSTEM.md. Audit existing Refined Editorial before changing tokens. Mobile is first-class, not shrunk desktop. Avoid generic AI SaaS patterns. Broad desktop redesigns must be coherent and reviewed.

## AI
Follow docs/v2/AI_RULES.md. Never invent career facts. AI drafts require review and explicit acceptance. Show evidence and missing information. Provider failures must be explicit. Send minimum necessary profile data.

## Completion report
Report: what changed; user-visible behaviour; files/migrations; tests actually run and results; tests not run and why; security/privacy impact; limitations and next step.

A feature is not complete merely because it compiles. Use QA_ACCEPTANCE.md as the release gate.
