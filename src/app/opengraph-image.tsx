import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/lib/og-card";
import { SITE_DESCRIPTION, SITE_TAGLINE } from "@/lib/site";

export const alt = "Nexfolio — Your Career. Your Next.";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <OgCard eyebrow="Career workspace" title={SITE_TAGLINE} subtitle={SITE_DESCRIPTION} />,
    size,
  );
}
