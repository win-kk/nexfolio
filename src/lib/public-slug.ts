import { createPublicClient } from "@/lib/supabase/public-server";

export async function resolvePublicSlug(kind: "portfolio" | "resume", slug: string): Promise<string | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("resolve_public_slug", { p_kind: kind, p_slug: slug });
  if (error) return slug;
  return typeof data === "string" && data ? data : null;
}
