"use client";

import { motion } from "motion/react";
import { TAKEAWAY_OPTIONS, type FarewellResponse } from "@/types";

interface TakeawayChartProps {
  responses: FarewellResponse[];
}

/** A warm but varied categorical palette, one hue per bar. */
const BAR_COLORS = [
  "#b87962", // terracotta
  "#d8a24a", // amber
  "#85866b", // olive
  "#6f8f7d", // sage
  "#9c6b8e", // mauve
  "#c07b53", // clay
  "#7d8aa5", // slate blue
];

// SVG coordinate space — scaled responsively via viewBox (meet = round dots).
const W = 760;
const H = 380;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 28;
const PAD_B = 74;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;
const BASELINE = PAD_T + PLOT_H;
const TICKS = [0, 25, 50, 75, 100];

const yForPct = (p: number) => PAD_T + PLOT_H * (1 - p / 100);

/**
 * Vertical bar + trend-line chart of Field 04 ("What I Take With Me").
 * Field 04 is multi-select, so one response can add to several bars; each bar's
 * height is the share of responders that picked it (Y axis = 0–100%). The line
 * traces those percentages across categories.
 */
export function TakeawayChart({ responses }: TakeawayChartProps) {
  const total = responses.length;

  if (total === 0) {
    return (
      <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
        Belum ada data untuk digrafikkan.
      </p>
    );
  }

  const data = TAKEAWAY_OPTIONS.map((opt, i) => {
    const value = responses.filter((r) => r.takeaway.includes(opt)).length;
    const pct = Math.round((value / total) * 100);
    const band = PLOT_W / TAKEAWAY_OPTIONS.length;
    const cx = PAD_L + band * (i + 0.5);
    const barW = band * 0.46;
    return {
      label: opt,
      value,
      pct,
      cx,
      barW,
      x: cx - barW / 2,
      yTop: yForPct(pct),
      color: BAR_COLORS[i % BAR_COLORS.length],
    };
  });

  const linePath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${d.cx} ${d.yTop}`)
    .join(" ");
  const lineDelay = data.length * 0.08 + 0.2;

  return (
    <div className="pb-20">
      <p className="mb-6 font-serif text-lg italic text-charcoal-soft">
        &ldquo;What I Take With Me&rdquo; — dari {total} responden (boleh pilih
        lebih dari satu)
      </p>

      <div className="rounded-[var(--radius-card)] border border-line bg-paper p-4 shadow-soft sm:p-6">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label='Grafik batang persentase jawaban "What I Take With Me"'
          className="h-auto w-full"
        >
          {/* Gridlines + % axis */}
          {TICKS.map((t) => {
            const y = yForPct(t);
            return (
              <g key={t}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="#e6e1d6"
                  strokeWidth={1}
                  strokeDasharray={t === 0 ? undefined : "3 4"}
                />
                <text
                  x={PAD_L - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-charcoal-soft/70 font-sans"
                  fontSize={11}
                >
                  {t}%
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => (
            <motion.rect
              key={`bar-${d.label}`}
              x={d.x}
              width={d.barW}
              rx={6}
              fill={d.color}
              initial={{ y: BASELINE, height: 0 }}
              animate={{ y: d.yTop, height: BASELINE - d.yTop }}
              transition={{
                duration: 0.7,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          ))}

          {/* Trend line */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="#292923"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: lineDelay, ease: "easeInOut" }}
          />

          {/* Vertices + value labels */}
          {data.map((d, i) => (
            <g key={`pt-${d.label}`}>
              <motion.circle
                cx={d.cx}
                cy={d.yTop}
                r={4}
                fill="#ffffff"
                stroke="#292923"
                strokeWidth={2}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: lineDelay + i * 0.08 }}
              />
              <motion.text
                x={d.cx}
                y={d.yTop - 12}
                textAnchor="middle"
                className="fill-charcoal font-serif"
                fontSize={14}
                initial={{ opacity: 0, y: d.yTop - 4 }}
                animate={{ opacity: 1, y: d.yTop - 12 }}
                transition={{ duration: 0.4, delay: i * 0.08 + 0.3 }}
              >
                {d.pct}%
                <tspan
                  className="fill-charcoal-soft/70"
                  fontSize={10}
                >{`  (${d.value})`}</tspan>
              </motion.text>
            </g>
          ))}

          {/* Category labels */}
          {data.map((d) => (
            <text
              key={`lbl-${d.label}`}
              x={d.cx}
              y={BASELINE + 18}
              textAnchor="end"
              transform={`rotate(-18 ${d.cx} ${BASELINE + 18})`}
              className="fill-charcoal font-sans"
              fontSize={12}
            >
              {d.label}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
