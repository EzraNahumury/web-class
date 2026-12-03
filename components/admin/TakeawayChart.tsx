"use client";

import { motion } from "motion/react";
import { TAKEAWAY_OPTIONS, type FarewellResponse } from "@/types";

const barTone: Record<string, string> = {
  "Tekanan Belajar": "bg-terracotta",
  Kerjasama: "bg-olive",
  Bahagia: "bg-terracotta",
  "Tanggung Jawab": "bg-olive",
  Keluarga: "bg-terracotta",
};

interface TakeawayChartProps {
  responses: FarewellResponse[];
}

/**
 * Bar chart of Field 04 ("What I Take With Me"). Field 04 is multi-select, so
 * a response can add to several bars; percentages are of the responder count.
 */
export function TakeawayChart({ responses }: TakeawayChartProps) {
  const total = responses.length;
  const data = TAKEAWAY_OPTIONS.map((opt) => ({
    label: opt,
    value: responses.filter((r) => r.takeaway.includes(opt)).length,
  }));
  const max = Math.max(1, ...data.map((d) => d.value));

  if (total === 0) {
    return (
      <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
        Belum ada data untuk digrafikkan.
      </p>
    );
  }

  return (
    <div className="pb-20">
      <p className="mb-8 font-serif text-lg italic text-charcoal-soft">
        &ldquo;What I Take With Me&rdquo; — dari {total}{" "}
        {total === 1 ? "responden" : "responden"} (boleh pilih lebih dari satu)
      </p>

      <div className="flex flex-col gap-6">
        {data.map((d, i) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <div key={d.label}>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="font-sans text-sm text-charcoal">
                  {d.label}
                </span>
                <span className="font-serif text-sm tabular-nums text-charcoal-soft">
                  {d.value}
                  <span className="ml-2 text-xs opacity-70">{pct}%</span>
                </span>
              </div>
              <div className="h-8 w-full overflow-hidden rounded-full border border-line bg-paper">
                <motion.div
                  className={`flex h-full items-center justify-end rounded-full ${
                    barTone[d.label] ?? "bg-charcoal"
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(d.value / max) * 100}%` }}
                  transition={{
                    duration: 0.8,
                    delay: i * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
