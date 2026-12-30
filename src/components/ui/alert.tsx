"use client";

import { cn } from "@/lib/cn";

export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "danger" | "warning";
  children: React.ReactNode;
}) {
  const tones = {
    info: "border-hairline bg-surface text-ink",
    success: "border-[#c5d7c2] bg-[#f3f7f1] text-success",
    danger: "border-[#e4c8c8] bg-[#fbf4f4] text-danger",
    warning: "border-hairline bg-paper-2 text-ink",
  };

  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn("rounded-sheet border px-3 py-2.5 text-sm leading-6", tones[tone])}
    >
      {children}
    </p>
  );
}
