import type { Metadata } from "next";
import TemplateGallery from "@/components/template-gallery";

export const metadata: Metadata = {
  title: "Templates",
  description: "Choose a resume layout for your next application.",
};

export default function TemplatesPage() {
  return <TemplateGallery />;
}
