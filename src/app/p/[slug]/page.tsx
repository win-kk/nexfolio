/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound, redirect } from "next/navigation";
import { resolvePublicSlug } from "@/lib/public-slug";
import { recordPortfolioView } from "@/lib/record-portfolio-view";
import { createPublicClient } from "@/lib/supabase/public-server";
import { PortfolioDocument } from "@/components/portfolio-document";
import { demoPortfolioContent } from "@/lib/demo-content";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type PageProps = { params: Promise<{ slug: string }> };

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    if (slug !== "demo") notFound();
    return (
      <main id="main" className="min-h-screen">
        <PortfolioDocument content={demoPortfolioContent} theme="modern" />
      </main>
    );
  }

  const resolved = await resolvePublicSlug("portfolio", slug);
  if (!resolved) notFound();
  if (resolved !== slug) redirect(`/p/${resolved}`);

  try {
    const supabase = createPublicClient();
    const { data: website } = await supabase
      .from("website_publications")
      .select("title,theme,published_snapshot,visibility")
      .eq("slug", resolved)
      .eq("visibility", "public")
      .maybeSingle();

    if (!website) notFound();
    await recordPortfolioView(resolved);
    const content: Record<string, any> = website.published_snapshot ?? {};

    return (
      <main id="main" className="min-h-screen">
        <PortfolioDocument
          content={{
            ...content,
            title: content.title || website.title,
            showFooter: content.showFooter !== false,
          }}
          theme={website.theme ?? content.theme}
        />
      </main>
    );
  } catch {
    notFound();
  }
}
