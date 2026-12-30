"use client";

import { cn } from "@/lib/cn";

export function Badge({
  className,
  tone = "surface",
  children,
}: {
  className?: string;
  tone?: "surface" | "pink" | "yellow" | "green" | "blue";
  children: React.ReactNode;
}) {
  const tones = {
    surface: "bg-paper",
    pink: "bg-accent-tint text-accent-ink",
    yellow: "bg-paper-2",
    green: "bg-[#dce8d8] text-success",
    blue: "bg-paper-2",
  };

  return (
    <span className={cn("inline-flex items-center rounded-pill border border-hairline px-2.5 py-1 text-label font-medium text-ink", tones[tone], className)}>
      {children}
    </span>
  );
}
