# AI groundedness eval

Mode: demo
Cases: 20 (10 job descriptions × sparse/rich profiles)
Passed: 20
Failed: 0
Empty profile refused: yes

Each case checks that matched skills exist on the profile and that summaries, gap notes, and resume edits do not introduce years or metrics missing from the source profile.

Live model runs need `AI_GATEWAY_API_KEY` or Vercel OIDC and `npx tsx scripts/eval-ai-groundedness.ts --live`.
This run used demo responses because no live eval flag or gateway credentials were used.
