"use client";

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
  const wash = tone && tone !== "surface" ? "bg-paper-2" : "bg-surface";
  return (
    <div className={cn("rounded-sheet border border-hairline", wash, className)} {...props}>
      {children}
    </div>
  );
}
