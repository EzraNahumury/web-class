"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import type { FarewellResponse } from "@/types";

/** Fisher–Yates shuffle (non-mutating). */
function shuffle<T>(input: T[]): T[] {
  const a = [...input];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface QuestionDeckProps {
  responses: FarewellResponse[];
}

/**
 * A deck of the deep questions each participant wrote. Cards start covered,
 * showing only a shuffled number. Click a number to reveal its question; click
 * "Tutup" to cover it again. "Acak ulang" reshuffles the numbering.
 */
export function QuestionDeck({ responses }: QuestionDeckProps) {
  const [seed, setSeed] = useState(0);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const deck = useMemo(() => {
    const questions = responses
      .map((r) => ({ id: r.id, question: r.deep_question.trim() }))
      .filter((x) => x.question.length > 0);
    return shuffle(questions);
    // seed participates so "Acak ulang" reshuffles; responses so new ones join.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses, seed]);

  function reshuffle() {
    setOpen({});
    setSeed((s) => s + 1);
  }

  if (deck.length === 0) {
    return (
      <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
        Belum ada pertanyaan yang dikirim.
      </p>
    );
  }

  return (
    <div className="pb-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-serif text-lg italic text-charcoal-soft">
          {deck.length} pertanyaan — klik angkanya untuk membuka
        </p>
        <Button
          variant="outline"
          onClick={reshuffle}
          className="px-4 py-2 text-xs"
        >
          Acak ulang
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {deck.map((item, i) => {
          const isOpen = !!open[item.id];
          const number = String(i + 1).padStart(2, "0");
          return (
            <motion.div
              key={`${item.id}-${seed}`}
              className="[perspective:1200px]"
              initial={{ opacity: 0, scale: 0.85, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: i * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <motion.div
                className="relative h-48 w-full [transform-style:preserve-3d]"
                animate={{ rotateY: isOpen ? 180 : 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Cover: the shuffled number */}
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [item.id]: true }))}
                  aria-label={`Buka pertanyaan ${number}`}
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-line bg-paper shadow-soft transition-colors hover:border-terracotta/50 [backface-visibility:hidden]"
                >
                  <span className="eyebrow mb-2 text-[0.6rem]">Pertanyaan</span>
                  <span className="font-serif text-5xl tabular-nums text-charcoal">
                    {number}
                  </span>
                </button>

                {/* Reveal: the question */}
                <div className="absolute inset-0 flex flex-col rounded-[var(--radius-card)] border border-terracotta/40 bg-paper p-5 shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <span className="eyebrow mb-2 text-[0.6rem] text-terracotta">
                    No. {number}
                  </span>
                  <p className="flex-1 overflow-auto whitespace-pre-wrap font-serif text-base italic leading-snug text-charcoal">
                    {item.question}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setOpen((o) => ({ ...o, [item.id]: false }))
                    }
                    className="eyebrow mt-3 self-end text-[0.62rem] text-charcoal-soft underline-offset-4 transition-colors hover:text-charcoal hover:underline"
                  >
                    Tutup
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
