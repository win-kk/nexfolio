"use client";

import { cn } from "@/lib/cn";
import { useUiTier } from "@/components/ui/tier";

export function Badge({
  className,
  tone = "surface",
  children,
}: {
  className?: string;
  tone?: "surface" | "pink" | "yellow" | "green" | "blue";
  children: React.ReactNode;
}) {
  const tier = useUiTier();
  const tones = {
    surface: "bg-white",
    pink: "bg-accent/20",
    yellow: "bg-highlight/50",
    green: "bg-green/40",
    blue: "bg-accent-2/40",
  };
  const marketingTones = {
    surface: "bg-surface",
    pink: "bg-accent",
    yellow: "bg-highlight",
    green: "bg-green",
    blue: "bg-accent-2",
  };

  if (tier === "app") {
    return (
      <span className={cn("inline-flex items-center rounded-pill border border-hairline px-2.5 py-1 text-label font-semibold text-ink", tones[tone], className)}>
        {children}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center rounded-pill border-[1.5px] border-ink px-2.5 py-1 text-label font-bold text-ink", marketingTones[tone], className)}>
      {children}
    </span>
  );
}
