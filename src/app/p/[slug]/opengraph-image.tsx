import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/lib/og-card";
import { getPublicPortfolio, portfolioDisplayName, portfolioHeadline } from "@/lib/public-publications";

export const alt = "Nexfolio portfolio";
export const size = ogSize;
export const contentType = "image/png";

type ImageProps = { params: Promise<{ slug: string }> };

export default async function PortfolioOpenGraphImage({ params }: ImageProps) {
  const { slug } = await params;
  const portfolio = await getPublicPortfolio(slug);
  const title = portfolio ? portfolioDisplayName(portfolio) : "Portfolio";
  const subtitle = portfolio ? portfolioHeadline(portfolio) || "Published with Nexfolio" : "This portfolio is not public.";

  return new ImageResponse(<OgCard eyebrow="Portfolio" title={title} subtitle={subtitle} />, size);
}
