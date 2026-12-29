import type { Metadata } from "next";
import { Fraunces, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const resume = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-resume",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nexfolio — Your Career. Your Next.",
  description: "Build your career profile once. Create tailored resumes and a portfolio that grows with you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${resume.variable}`}>
      <body className="bg-paper font-sans text-ink antialiased">
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
