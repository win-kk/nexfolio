import { cn } from "@/lib/cn";

export function Alert({
  tone = "info",
  children,
}: {
  tone?: "info" | "success" | "danger" | "warning";
  children: React.ReactNode;
}) {
  const tones = {
    info: "border-ink bg-accent-2/40 text-ink",
    success: "border-success bg-[#e7f3e4] text-success",
    danger: "border-danger bg-[#f8e8e8] text-danger",
    warning: "border-ink bg-highlight/70 text-ink",
  };

  return (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={cn("rounded-[16px] border-2 px-3 py-2.5 text-sm leading-6", tones[tone])}
    >
      {children}
    </p>
  );
}
