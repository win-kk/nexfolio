import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your Nexfolio session and demo data.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
