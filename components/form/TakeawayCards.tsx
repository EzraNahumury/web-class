"use client";

import { motion } from "motion/react";
import type { Takeaway } from "@/types";
import { TAKEAWAY_CARDS } from "@/components/form/steps";
import { cn } from "@/utils/cn";

interface TakeawayCardsProps {
  value: Takeaway[];
  onToggle: (value: Takeaway) => void;
  error?: string;
}

export function TakeawayCards({ value, onToggle, error }: TakeawayCardsProps) {
  return (
    <div
      role="group"
      aria-label="Hal yang aku dapat selama PB (boleh pilih lebih dari satu)"
      aria-describedby={error ? "takeaway-error" : undefined}
      className="grid gap-3"
    >
      {TAKEAWAY_CARDS.map((card) => {
        const selected = value.includes(card.value);
        return (
          <motion.button
            key={card.value}
            type="button"
            role="checkbox"
            aria-checked={selected}
            onClick={() => onToggle(card.value)}
            whileTap={{ scale: 0.99 }}
            className={cn(
              "group flex items-center gap-5 rounded-[var(--radius-card)] border px-5 py-4 text-left transition-all duration-300",
              selected
                ? "border-terracotta bg-paper shadow-soft"
                : "border-line bg-paper/60 hover:border-charcoal-soft/40 hover:bg-paper"
            )}
          >
            <span
              className={cn(
                "font-serif text-2xl tabular-nums transition-colors",
                selected ? "text-terracotta" : "text-charcoal-soft/50"
              )}
            >
              {card.no}
            </span>

            <span className="flex-1">
              <span className="block font-sans text-base font-medium text-charcoal">
                {card.value}
              </span>
              <span className="block font-serif text-base italic text-charcoal-soft">
                {card.note}
              </span>
            </span>

            <span
              aria-hidden
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all duration-300",
                selected
                  ? "border-terracotta bg-terracotta text-cream"
                  : "border-line text-transparent group-hover:border-charcoal-soft/40"
              )}
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
                <path
                  d="M3 8.5 6.5 12 13 4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
