import { JOB_MATCH_FEATURE, AI_MODEL } from "@/lib/ai/model";
import { jobMatchRequestSchema, jobMatchOutputSchema } from "@/lib/ai/schemas";
import { getAiSession, loadAccountProfile } from "@/lib/ai/session";
import { DEMO_SAMPLE_PROFILE, isEmptyProfile, normalizeProfile } from "@/lib/ai/profile";
import { emptyProfileRefusal, sanitizeJobMatch } from "@/lib/ai/guardrails";
import { buildDemoJobMatch } from "@/lib/ai/demo";
import { hasGatewayAuth, streamJobMatch } from "@/lib/ai/generate";
import { sampleFallbackEvent, sampleJobMatch } from "@/lib/ai/fallback";
import { ndjsonStream, writeDemoProgress } from "@/lib/ai/stream";
import { assertWithinQuota, logAiUsage } from "@/lib/ai/usage";
import type { JobMatchResult } from "@/lib/ai/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a JSON body with a job description." }, { status: 400 });
  }

  const parsed = jobMatchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Paste a job description of at least 20 characters." }, { status: 400 });
  }

  const session = await getAiSession();
  if (session.mode === "signed_out") {
    return Response.json({ error: "Sign in or open the demo to use the assistant." }, { status: 401 });
  }

  return ndjsonStream(async (write) => {
    if (session.mode === "demo") {
      const profile = parsed.data.demoProfile ? normalizeProfile(parsed.data.demoProfile) : DEMO_SAMPLE_PROFILE;
      await writeDemoProgress(write, ["Reading the demo profile…", "Comparing saved skills with the job description…"]);
      const result = sanitizeJobMatch(buildDemoJobMatch(parsed.data.jobDescription, profile), profile);
      write({ type: "result", mode: "demo", model: null, result });
      return;
    }

    if (!session.supabase || !session.userId) {
      write({ type: "error", message: "Sign in to run a live job match.", status: 401 });
      return;
    }

    await assertWithinQuota(session);
    const profile = await loadAccountProfile(session.userId, session.supabase);
    if (isEmptyProfile(profile)) {
      const result = emptyProfileRefusal("job match") as JobMatchResult;
      await logAiUsage(session, { feature: JOB_MATCH_FEATURE, model: AI_MODEL, status: "refused" });
      write({ type: "result", mode: "live", model: AI_MODEL, result });
      return;
    }

    if (!hasGatewayAuth()) {
      await logAiUsage(session, { feature: JOB_MATCH_FEATURE, model: AI_MODEL, status: "unavailable" });
      write(sampleFallbackEvent(JOB_MATCH_FEATURE, new Error("AI Gateway is not configured for this environment."), sampleJobMatch(parsed.data.jobDescription, profile)));
      return;
    }

    write({ type: "progress", message: "Reading your saved profile…" });
    let streamError: unknown;
    try {
      const stream = streamJobMatch(profile, parsed.data.role, parsed.data.jobDescription, (error) => {
        streamError = error;
      });
      for await (const partial of stream.partialOutputStream) {
        write({ type: "partial", partial });
      }

      const output = jobMatchOutputSchema.parse(await stream.output);
      const usage = await stream.usage;
      const result = sanitizeJobMatch(output, profile);
      await logAiUsage(session, {
        feature: JOB_MATCH_FEATURE,
        model: AI_MODEL,
        status: result.refused ? "refused" : "completed",
        inputTokens: usage?.inputTokens ?? 0,
        outputTokens: usage?.outputTokens ?? 0,
      });
      write({ type: "result", mode: "live", model: AI_MODEL, result });
    } catch (cause) {
      await logAiUsage(session, { feature: JOB_MATCH_FEATURE, model: AI_MODEL, status: "unavailable" });
      write(sampleFallbackEvent(JOB_MATCH_FEATURE, streamError ?? cause, sampleJobMatch(parsed.data.jobDescription, profile)));
    }
  });
}
