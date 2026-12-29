import { AI_MODEL, RESUME_TAILOR_FEATURE } from "@/lib/ai/model";
import { resumeTailorOutputSchema, resumeTailorRequestSchema } from "@/lib/ai/schemas";
import { getAiSession, loadAccountProfile } from "@/lib/ai/session";
import { DEMO_SAMPLE_PROFILE, isEmptyProfile, normalizeProfile, normalizeResume } from "@/lib/ai/profile";
import { emptyProfileRefusal, sanitizeResumeTailor } from "@/lib/ai/guardrails";
import { buildDemoResumeTailor } from "@/lib/ai/demo";
import { hasGatewayAuth, streamResumeTailor } from "@/lib/ai/generate";
import { sampleFallbackEvent, sampleResumeTailor } from "@/lib/ai/fallback";
import { ndjsonStream, writeDemoProgress } from "@/lib/ai/stream";
import { assertWithinQuota, logAiUsage } from "@/lib/ai/usage";
import type { ResumeTailorResult } from "@/lib/ai/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send a JSON body with a job description and resume." }, { status: 400 });
  }

  const parsed = resumeTailorRequestSchema.safeParse(body);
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
      const resume = normalizeResume(parsed.data.resume, profile);
      await writeDemoProgress(write, ["Reading the demo resume…", "Drafting grounded sample edits…"]);
      const result = sanitizeResumeTailor(buildDemoResumeTailor(parsed.data.jobDescription, profile, resume), profile, resume);
      write({ type: "result", mode: "demo", model: null, result });
      return;
    }

    if (!session.supabase || !session.userId) {
      write({ type: "error", message: "Sign in to tailor a resume.", status: 401 });
      return;
    }

    await assertWithinQuota(session);
    const profile = await loadAccountProfile(session.userId, session.supabase);
    if (isEmptyProfile(profile)) {
      const result = emptyProfileRefusal("resume tailoring") as ResumeTailorResult;
      await logAiUsage(session, { feature: RESUME_TAILOR_FEATURE, model: AI_MODEL, status: "refused" });
      write({ type: "result", mode: "live", model: AI_MODEL, result });
      return;
    }

    let resumeSource = parsed.data.resume;
    if (parsed.data.resumeId) {
      const { data, error } = await session.supabase
        .from("resumes")
        .select("id, content")
        .eq("id", String(parsed.data.resumeId))
        .eq("user_id", session.userId)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        write({ type: "error", message: "That resume could not be found.", status: 404 });
        return;
      }
      resumeSource = data.content;
    }

    const resume = normalizeResume(resumeSource, profile);
    if (!resume.summary && resume.experiences.length === 0 && resume.projects.length === 0) {
      const result: ResumeTailorResult = {
        edits: [],
        refused: true,
        refusalReason: "This resume has no summary, experience, or project text to tailor.",
      };
      await logAiUsage(session, { feature: RESUME_TAILOR_FEATURE, model: AI_MODEL, status: "refused" });
      write({ type: "result", mode: "live", model: AI_MODEL, result });
      return;
    }

    if (!hasGatewayAuth()) {
      await logAiUsage(session, { feature: RESUME_TAILOR_FEATURE, model: AI_MODEL, status: "unavailable" });
      write(sampleFallbackEvent(RESUME_TAILOR_FEATURE, new Error("AI Gateway is not configured for this environment."), sampleResumeTailor(parsed.data.jobDescription, profile, resume)));
      return;
    }

    write({ type: "progress", message: "Reading this resume and your saved profile…" });
    let streamError: unknown;
    try {
      const stream = streamResumeTailor(profile, resume, parsed.data.role, parsed.data.jobDescription, (error) => {
        streamError = error;
      });
      for await (const partial of stream.partialOutputStream) {
        write({ type: "partial", partial });
      }

      const output = resumeTailorOutputSchema.parse(await stream.output);
      const usage = await stream.usage;
      const result = sanitizeResumeTailor(output, profile, resume);
      await logAiUsage(session, {
        feature: RESUME_TAILOR_FEATURE,
        model: AI_MODEL,
        status: result.refused ? "refused" : "completed",
        inputTokens: usage?.inputTokens ?? 0,
        outputTokens: usage?.outputTokens ?? 0,
      });
      write({ type: "result", mode: "live", model: AI_MODEL, result });
    } catch (cause) {
      await logAiUsage(session, { feature: RESUME_TAILOR_FEATURE, model: AI_MODEL, status: "unavailable" });
      write(sampleFallbackEvent(RESUME_TAILOR_FEATURE, streamError ?? cause, sampleResumeTailor(parsed.data.jobDescription, profile, resume)));
    }
  });
}
