import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Assistant",
  description: "Match a job description and review resume edits grounded in your saved profile.",
};

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  return children;
}
