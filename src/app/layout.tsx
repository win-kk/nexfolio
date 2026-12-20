import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexfolio — Your Career. Your Next.",
  description: "Build your career profile once. Create tailored resumes and a portfolio that grows with you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
