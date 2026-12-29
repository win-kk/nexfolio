import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/lib/og-card";
import { getPublicResume, resumeDisplayName, resumeHeadline } from "@/lib/public-publications";

export const alt = "Nexfolio resume";
export const size = ogSize;
export const contentType = "image/png";

type ImageProps = { params: Promise<{ slug: string }> };

export default async function ResumeOpenGraphImage({ params }: ImageProps) {
  const { slug } = await params;
  const resume = await getPublicResume(slug);
  const title = resume ? resumeDisplayName(resume) : "Resume";
  const subtitle = resume ? resumeHeadline(resume) || "Published with Nexfolio" : "This resume is not public.";

  return new ImageResponse(<OgCard eyebrow="Resume" title={title} subtitle={subtitle} />, size);
}
