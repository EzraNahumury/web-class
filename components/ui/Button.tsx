"use client";

import { forwardRef } from "react";
import { cn } from "@/utils/cn";

type Variant = "primary" | "ghost" | "outline";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-medium tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta";

const variants: Record<Variant, string> = {
  primary:
    "bg-charcoal text-cream shadow-soft hover:bg-terracotta hover:shadow-lift hover:-translate-y-0.5",
  outline:
    "border border-line bg-transparent text-charcoal hover:border-charcoal hover:bg-cream-deep",
  ghost: "bg-transparent text-charcoal-soft hover:text-charcoal",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", loading, className, children, disabled, ...rest },
    ref
  ) {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], className)}
        {...rest}
      >
        {loading && (
          <span
            aria-hidden
            className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  }
);
