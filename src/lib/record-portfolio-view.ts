import { headers } from "next/headers";
import { createPublicClient } from "@/lib/supabase/public-server";
import { hashPortfolioVisitor, utcDayStamp } from "@/lib/view-hash";

export async function recordPortfolioView(slug: string) {
  const secret = process.env.VIEW_HASH_SECRET;
  if (!secret) return;

  try {
    const headerStore = await headers();
    const forwarded = headerStore.get("x-forwarded-for") ?? "";
    const ip = forwarded.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "unknown";
    const userAgent = headerStore.get("user-agent") ?? "unknown";
    const visitorHash = hashPortfolioVisitor({
      secret,
      ip,
      userAgent,
      slug,
      day: utcDayStamp(),
    });
    const supabase = createPublicClient();
    await supabase.rpc("record_portfolio_view", { p_slug: slug, p_visitor_hash: visitorHash });
  } catch {
    // Public pages still render if counting is unavailable.
  }
}
