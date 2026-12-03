"use client";

import { motion } from "motion/react";
import type { FarewellResponse } from "@/types";

const takeawayTone: Record<string, string> = {
  "Tekanan Belajar": "text-terracotta border-terracotta/40",
  Kerjasama: "text-olive border-olive/40",
  Bahagia: "text-terracotta border-terracotta/40",
  "Tanggung Jawab": "text-olive border-olive/40",
  Keluarga: "text-terracotta border-terracotta/40",
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

interface ResponseCardProps {
  response: FarewellResponse;
  index: number;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="eyebrow mb-1.5 text-[0.62rem]">{label}</p>
      <p className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-charcoal">
        {value}
      </p>
    </div>
  );
}

export function ResponseCard({ response, index }: ResponseCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.03, 0.3) }}
      className="rounded-[var(--radius-card)] border border-line bg-paper p-6 shadow-soft sm:p-8"
    >
      <header className="mb-5 flex items-center justify-between gap-4 border-b border-line pb-4">
        <span className="font-serif text-2xl text-charcoal-soft/50 tabular-nums">
          {String(index + 1).padStart(3, "0")}
        </span>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {response.takeaway.map((t) => (
            <span
              key={t}
              className={`rounded-full border px-3 py-1 font-sans text-xs font-medium ${
                takeawayTone[t] ?? "text-charcoal border-line"
              }`}
            >
              {t}
            </span>
          ))}
          <time className="font-sans text-xs text-charcoal-soft/70">
            {formatDate(response.created_at)}
          </time>
        </div>
      </header>

      <div className="grid gap-5">
        <Field label="A Little Reflection" value={response.deep_question} />
        <div className="rule" />
        <Field label="Your Impression" value={response.impression} />
        <div className="rule" />
        <Field label="A Message to Remember" value={response.message} />
      </div>
    </motion.article>
  );
}
