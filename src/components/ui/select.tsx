import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Select({
  label,
  error,
  hint,
  id,
  className,
  children,
  ...props
}: {
  label: string;
  error?: string;
  hint?: string;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  const inputId = id ?? props.name;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <label className="block text-label font-bold text-ink" htmlFor={inputId}>
      {label}
      <select
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={cn(
          "mt-2 w-full rounded-[16px] border-[1.5px] border-ink bg-surface px-4 py-3 text-base text-ink outline-none disabled:cursor-not-allowed disabled:opacity-60",
          error && "border-danger",
          className,
        )}
        {...props}
      >
        {children}
      </select>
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
