import type { Metadata } from "next";
import WebsiteBuilder from "@/components/website-builder";

export const metadata: Metadata = {
  title: "Website",
  description: "Edit and publish your Nexfolio portfolio.",
};

export default function WebsitePage() {
  return <WebsiteBuilder />;
}
