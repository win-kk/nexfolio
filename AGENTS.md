# Nexfolio repository instructions

For V2 product direction and AI-assisted implementation rules, read docs/v2/README.md and all linked specification files before product changes.

Mandatory:
- Preserve existing working functionality and inspect code before editing.
- Use feature branches and pull requests; never commit directly to main.
- Do not merge, deploy, change production settings, or run destructive production actions without explicit owner approval.
- Follow docs/v2/AGENTS.md, docs/v2/ARCHITECTURE.md, and docs/v2/QA_ACCEPTANCE.md.
- Keep private data private; enforce server-side ownership and RLS; publication is private by default.
- Never fabricate career facts in AI output.
- Do not claim tests passed unless actually run.
