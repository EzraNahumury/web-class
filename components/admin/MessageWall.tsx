"use client";

import { motion } from "motion/react";
import { TEXT_STEPS } from "@/components/form/steps";
import type { FarewellResponse } from "@/types";

/** A warm, varied accent per card for a lively but cohesive reading wall. */
const ACCENTS = ["#b87962", "#85866b", "#9c6b8e", "#6f8f7d", "#d8a24a", "#c07b53"];

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface MessageWallProps {
  responses: FarewellResponse[];
  /** Which free-text field to show: "message" (Pesan) or "impression" (Kesan). */
  field: "impression" | "message";
}

/**
 * A quote wall of one free-text field across every responder — a masonry of
 * cards (CSS columns) so the messages flow naturally and are pleasant to read.
 */
export function MessageWall({ responses, field }: MessageWallProps) {
  const step = TEXT_STEPS.find((s) => s.key === field)!;
  const title = field === "message" ? "Pesan" : "Kesan";

  const items = responses
    .map((r) => ({ id: r.id, text: (r[field] ?? "").trim(), date: r.created_at }))
    .filter((x) => x.text.length > 0);

  if (items.length === 0) {
    return (
      <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
        Belum ada {title.toLowerCase()}.
      </p>
    );
  }

  return (
    <div className="pb-20">
      <div className="mb-8">
        <p className="eyebrow mb-2 text-terracotta">{title}</p>
        <h2 className="font-serif text-3xl italic leading-tight text-charcoal">
          {step.heading}
        </h2>
        <p className="mt-2 max-w-xl font-sans text-sm text-charcoal-soft">
          {step.description}
        </p>
      </div>

      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {items.map((item, i) => {
          const accent = ACCENTS[i % ACCENTS.length];
          return (
            <motion.figure
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: Math.min(i * 0.05, 0.5),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mb-5 break-inside-avoid rounded-[var(--radius-card)] border border-line bg-paper p-6 shadow-soft"
              style={{ borderTop: `3px solid ${accent}` }}
            >
              <span
                aria-hidden
                className="block font-serif text-5xl leading-none"
                style={{ color: accent }}
              >
                &ldquo;
              </span>
              <blockquote className="mt-1 whitespace-pre-wrap font-serif text-lg leading-relaxed text-charcoal">
                {item.text}
              </blockquote>
              <figcaption className="mt-4 flex items-center justify-between border-t border-line pt-3 font-sans text-xs text-charcoal-soft/70">
                <span className="tabular-nums">
                  Responden {String(i + 1).padStart(2, "0")}
                </span>
                <time>{formatDate(item.date)}</time>
              </figcaption>
            </motion.figure>
          );
        })}
      </div>
    </div>
  );
}
