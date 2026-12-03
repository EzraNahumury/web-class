"use client";

import { useAutoResize } from "@/hooks/useAutoResize";
import { cn } from "@/utils/cn";

interface TextareaProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  error?: string;
  autoFocus?: boolean;
  /** aria-describedby target text, read by screen readers. */
  describedBy?: string;
}

export function Textarea({
  id,
  value,
  onChange,
  placeholder,
  maxLength = 2000,
  error,
  autoFocus,
  describedBy,
}: TextareaProps) {
  const { ref } = useAutoResize(value);
  const countId = `${id}-count`;
  const errorId = `${id}-error`;

  return (
    <div className="w-full">
      <div
        className={cn(
          "group relative rounded-[var(--radius-card)] border bg-paper/80 transition-colors duration-300",
          error
            ? "border-terracotta"
            : "border-line focus-within:border-charcoal"
        )}
      >
        <textarea
          id={id}
          ref={ref}
          value={value}
          autoFocus={autoFocus}
          maxLength={maxLength}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [error ? errorId : null, countId, describedBy]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="block w-full resize-none bg-transparent px-5 py-4 font-serif text-xl leading-relaxed text-charcoal placeholder:text-charcoal-soft/45 placeholder:italic focus:outline-none"
        />
      </div>

      <div className="mt-2 flex items-start justify-between gap-4">
        <p
          id={errorId}
          role={error ? "alert" : undefined}
          className={cn(
            "text-sm text-terracotta transition-opacity",
            error ? "opacity-100" : "opacity-0"
          )}
        >
          {error || "placeholder"}
        </p>
        <span
          id={countId}
          className="shrink-0 pt-0.5 text-xs tabular-nums text-charcoal-soft/50"
        >
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
}
