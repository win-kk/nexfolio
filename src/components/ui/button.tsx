"use client";

import type { ButtonHTMLAttributes, ComponentProps } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useUiTier } from "@/components/ui/tier";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm";

const marketingVariants: Record<Variant, string> = {
  primary: "border border-transparent bg-accent text-surface hover:bg-accent-ink",
  secondary: "border border-ink bg-transparent text-ink hover:bg-paper-2",
  ghost: "border border-transparent bg-transparent text-ink-2 hover:bg-paper-2",
  danger: "border border-transparent bg-transparent text-danger hover:bg-accent-tint",
};

const appVariants: Record<Variant, string> = {
  primary: "border border-transparent bg-ink text-paper hover:bg-ink-2",
  secondary: "border border-ink bg-transparent text-ink hover:bg-paper-2",
  ghost: "border border-transparent bg-transparent text-ink hover:bg-paper-2",
  danger: "border border-transparent bg-transparent text-danger hover:bg-accent-tint",
};

const sizes: Record<Size, string> = {
  md: "min-h-10 px-5 py-2.5 text-sm",
  sm: "min-h-10 px-4 py-2 text-[0.8125rem]",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
  tier = "marketing",
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  tier?: "marketing" | "app";
} = {}) {
  const app = tier === "app";
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-pill font-medium transition disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-hairline disabled:bg-paper-2 disabled:text-ink disabled:shadow-none",
    (app ? appVariants : marketingVariants)[variant],
    sizes[size],
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const tier = useUiTier();
  return (
    <button
      className={buttonClass({ variant, size, className, tier })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
};

export function ButtonLink({ variant = "primary", size = "md", className, ...props }: ButtonLinkProps) {
  const tier = useUiTier();
  return <Link className={buttonClass({ variant, size, className, tier })} {...props} />;
}
