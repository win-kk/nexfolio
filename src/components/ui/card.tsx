"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { useUiTier } from "@/components/ui/tier";

export function Card({
  className,
  tone,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  tone?: "surface" | "pink" | "blue" | "yellow" | "green" | "purple";
}) {
  const tier = useUiTier();
  const marketingTones = {
    surface: "bg-surface",
    pink: "bg-accent",
    blue: "bg-accent-2",
    yellow: "bg-highlight",
    green: "bg-green",
    purple: "bg-purple",
  };

  if (tier === "app") {
    return (
      <div className={cn("rounded-[12px] border border-hairline bg-white", className)} {...props}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn("rounded-[22px] border-2 border-ink bg-surface shadow-hard", marketingTones[tone ?? "surface"], className)} {...props}>
      {children}
    </div>
  );
}
