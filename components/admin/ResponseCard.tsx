"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { FarewellResponse } from "@/types";
import { TEXT_STEPS, TAKEAWAY_STEP } from "@/components/form/steps";

const takeawayTone: Record<string, string> = {
  "Tekanan Belajar": "text-terracotta border-terracotta/40",
  Kerjasama: "text-olive border-olive/40",
  Bahagia: "text-terracotta border-terracotta/40",
  "Tanggung Jawab": "text-olive border-olive/40",
  Keluarga: "text-terracotta border-terracotta/40",
};

const STEP = Object.fromEntries(TEXT_STEPS.map((s) => [s.key, s]));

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

/** One numbered field: label (with step number), the question, the answer. */
function Field({
  label,
  question,
  children,
}: {
  label: string;
  question?: string | null;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="eyebrow mb-1 text-[0.62rem]">{label}</p>
      {question && (
        <p className="mb-2 font-serif text-base italic leading-snug text-charcoal-soft">
          {question}
        </p>
      )}
      {children}
    </div>
  );
}

function Answer({ value }: { value: string }) {
  return (
    <p className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-charcoal">
      {value}
    </p>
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
        <time className="font-sans text-xs text-charcoal-soft/70">
          {formatDate(response.created_at)}
        </time>
      </header>

      <div className="grid gap-5">
        <Field label={STEP.deep_question.label}>
          <p className="whitespace-pre-wrap font-serif text-lg italic leading-relaxed text-charcoal">
            {response.deep_question}
          </p>
        </Field>

        <div className="rule" />
        <Field
          label={STEP.impression.label}
          question={STEP.impression.description}
        >
          <Answer value={response.impression} />
        </Field>

        <div className="rule" />
        <Field label={STEP.message.label} question={STEP.message.description}>
          <Answer value={response.message} />
        </Field>

        <div className="rule" />
        <Field label={TAKEAWAY_STEP.label} question={TAKEAWAY_STEP.description}>
          <div className="flex flex-wrap gap-2">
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
          </div>
        </Field>
      </div>
    </motion.article>
  );
}
