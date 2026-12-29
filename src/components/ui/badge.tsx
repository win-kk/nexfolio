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
    surface: "bg-surface",
    pink: "bg-accent",
    yellow: "bg-highlight",
    green: "bg-green",
    blue: "bg-accent-2",
  };

  return (
    <span className={cn("inline-flex items-center rounded-pill border-[1.5px] border-ink px-2.5 py-1 text-label font-bold text-ink", tones[tone], className)}>
      {children}
    </span>
  );
}
