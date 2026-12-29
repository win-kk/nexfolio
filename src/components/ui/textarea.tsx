"use client";

import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { useUiTier } from "@/components/ui/tier";

export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: {
  label: string;
  error?: string;
  hint?: string;
} & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const tier = useUiTier();
  const inputId = id ?? props.name;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  const fieldClass = tier === "app"
    ? "mt-2 min-h-28 w-full rounded-[10px] border border-hairline bg-white px-3.5 py-2.5 text-base text-ink outline-none placeholder:text-[#9b9488] disabled:cursor-not-allowed disabled:opacity-60"
    : "mt-2 min-h-28 w-full rounded-[16px] border-[1.5px] border-ink bg-surface px-4 py-3 text-base text-ink outline-none placeholder:text-[#9b9488] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <label className="block text-label font-bold text-ink" htmlFor={inputId}>
      {label}
      <textarea
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(fieldClass, error && "border-danger", className)}
        {...props}
      />
      {hint && !error ? (
        <span id={`${inputId}-hint`} className="mt-1.5 block text-label font-medium text-muted">
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${inputId}-error`} className="mt-1.5 block text-label font-medium text-danger" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
