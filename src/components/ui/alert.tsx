"use client";

import { cn } from "@/lib/cn";
import { useUiTier } from "@/components/ui/tier";

export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "danger" | "warning";
  children: React.ReactNode;
}) {
  const tier = useUiTier();
  const marketingTones = {
    info: "border-ink bg-accent-2/40 text-ink",
    success: "border-success bg-[#e7f3e4] text-success",
    danger: "border-danger bg-[#f8e8e8] text-danger",
    warning: "border-ink bg-highlight/70 text-ink",
  };
  const appTones = {
    info: "border-hairline bg-white text-ink",
    success: "border-[#cfe3cb] bg-[#f4faf2] text-success",
    danger: "border-[#e7c8c8] bg-[#fdf6f6] text-danger",
    warning: "border-hairline bg-[#fffdf6] text-ink",
  };

  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "px-3 py-2.5 text-sm leading-6",
        tier === "app" ? "rounded-[10px] border" : "rounded-[16px] border-2",
        (tier === "app" ? appTones : marketingTones)[tone],
      )}
    >
      {children}
    </p>
  );
}
