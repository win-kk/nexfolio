/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PortfolioDocument } from "@/components/portfolio-document";
import { demoPortfolioContent } from "@/lib/demo-content";
import { getPublicPortfolio, portfolioDisplayName, portfolioHeadline } from "@/lib/public-publications";
import { recordPortfolioView } from "@/lib/record-portfolio-view";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const website = await getPublicPortfolio(slug);
  if (!website) {
    return { title: "Portfolio not found", robots: { index: false, follow: false } };
  }

  const name = portfolioDisplayName(website);
  const headline = portfolioHeadline(website);
  const title = headline ? `${name} — ${headline}` : name;
  const description = headline || `${name} portfolio on ${SITE_NAME}`;
  const url = absoluteUrl(`/p/${website.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "profile" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    if (slug !== "demo") notFound();
    return (
      <main id="main" className="min-h-screen">
        <PortfolioDocument content={demoPortfolioContent} theme="editorial" />
      </main>
    );
  }

  const website = await getPublicPortfolio(slug);
  if (!website) notFound();
  if (website.slug !== slug) redirect(`/p/${website.slug}`);

  try {
    await recordPortfolioView(website.slug);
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
