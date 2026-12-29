import { AI_DAILY_LIMIT, AI_HOURLY_LIMIT } from "@/lib/ai/model";
import type { getAiSession } from "@/lib/ai/session";

type LiveSession = Extract<Awaited<ReturnType<typeof getAiSession>>, { mode: "live" }>;

export async function assertWithinQuota(session: LiveSession) {
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [{ count: hourly, error: hourlyError }, { count: daily, error: dailyError }] = await Promise.all([
    session.supabase.from("ai_generation_logs").select("id", { count: "exact", head: true }).eq("user_id", session.userId).gte("created_at", hourAgo),
    session.supabase.from("ai_generation_logs").select("id", { count: "exact", head: true }).eq("user_id", session.userId).gte("created_at", dayAgo),
  ]);

  if (hourlyError) throw hourlyError;
  if (dailyError) throw dailyError;

  if ((hourly ?? 0) >= AI_HOURLY_LIMIT || (daily ?? 0) >= AI_DAILY_LIMIT) {
    const error = new Error("You have reached the AI usage limit. Try again later.");
    (error as Error & { status: number }).status = 429;
    throw error;
  }
}

export async function logAiUsage(session: LiveSession, input: {
  feature: string;
  model: string;
  status: string;
  inputTokens?: number;
  outputTokens?: number;
}) {
  const { error } = await session.supabase.from("ai_generation_logs").insert({
    user_id: session.userId,
    feature: input.feature,
    model: input.model,
    status: input.status,
    input_tokens: input.inputTokens ?? 0,
    output_tokens: input.outputTokens ?? 0,
  });
  if (error) {
    console.error("Could not log AI usage", error.message);
  }
}
