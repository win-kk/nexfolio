import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Card({
  className,
  tone,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  tone?: "surface" | "pink" | "blue" | "yellow" | "green" | "purple";
}) {
  const tones = {
    surface: "bg-surface",
    pink: "bg-accent",
    blue: "bg-accent-2",
    yellow: "bg-highlight",
    green: "bg-green",
    purple: "bg-purple",
  };

  return (
    <div className={cn("rounded-[22px] border-2 border-ink bg-surface shadow-hard", tones[tone ?? "surface"], className)} {...props}>
      {children}
    </div>
  );
}
