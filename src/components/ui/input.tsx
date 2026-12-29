import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
};

const fieldClass =
  "mt-2 w-full rounded-[16px] border-[1.5px] border-ink bg-surface px-4 py-3 text-base text-ink outline-none placeholder:text-[#9b9488] disabled:cursor-not-allowed disabled:opacity-60";

export function Input({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? props.name;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <label className="block text-label font-bold text-ink" htmlFor={inputId}>
      {label}
      <input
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
