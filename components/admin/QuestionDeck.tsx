"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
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
 * A question game: the deep questions each participant wrote, as covered cards
 * showing only a shuffled number. Click a number to reveal its question. Once
 * read, "Eliminasi" removes it so it can't come up again — play until the deck
 * is empty. "Reset" brings every question back, reshuffled, from the start.
 */
export function QuestionDeck({ responses }: QuestionDeckProps) {
  const [seed, setSeed] = useState(0);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [eliminated, setEliminated] = useState<Record<string, boolean>>({});

  // The full shuffled order. Numbers are assigned from this, so each card keeps
  // its number as others are eliminated.
  const deck = useMemo(() => {
    const questions = responses
      .map((r) => ({ id: r.id, question: r.deep_question.trim() }))
      .filter((x) => x.question.length > 0);
    return shuffle(questions).map((q, i) => ({
      ...q,
      number: String(i + 1).padStart(2, "0"),
    }));
    // seed participates so "Reset" reshuffles; responses so new ones join.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses, seed]);

  const visible = deck.filter((x) => !eliminated[x.id]);

  function reset() {
    setOpen({});
    setEliminated({});
    setSeed((s) => s + 1);
  }

  function eliminate(id: string) {
    setEliminated((e) => ({ ...e, [id]: true }));
  }

  if (deck.length === 0) {
    return (
      <p className="py-20 text-center font-serif text-xl italic text-charcoal-soft">
        Belum ada pertanyaan yang dikirim.
      </p>
    );
  }

  const done = visible.length === 0;

  return (
    <div className="pb-20">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-serif text-lg italic text-charcoal-soft">
          {done
            ? "Semua pertanyaan sudah dimainkan 🎉"
            : `${visible.length} dari ${deck.length} pertanyaan tersisa — klik angkanya untuk membuka`}
        </p>
        <Button variant="outline" onClick={reset} className="px-4 py-2 text-xs">
          Reset
        </Button>
      </div>

      {done ? (
        <div className="flex flex-col items-center gap-5 py-20 text-center">
          <p className="max-w-md font-serif text-2xl italic text-charcoal">
            Deck habis. Semua {deck.length} pertanyaan sudah keluar.
          </p>
          <Button onClick={reset} className="px-6 py-2.5 text-sm">
            Main lagi
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {visible.map((item, i) => {
              const isOpen = !!open[item.id];
              return (
                <motion.div
                  key={`${item.id}-${seed}`}
                  layout
                  className="[perspective:1200px]"
                  initial={{ opacity: 0, scale: 0.85, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6, y: -8 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(i * 0.05, 0.6),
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
                      onClick={() =>
                        setOpen((o) => ({ ...o, [item.id]: true }))
                      }
                      aria-label={`Buka pertanyaan ${item.number}`}
                      className="absolute inset-0 flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-line bg-paper shadow-soft transition-colors hover:border-terracotta/50 [backface-visibility:hidden]"
                    >
                      <span className="eyebrow mb-2 text-[0.6rem]">
                        Pertanyaan
                      </span>
                      <span className="font-serif text-5xl tabular-nums text-charcoal">
                        {item.number}
                      </span>
                    </button>

                    {/* Reveal: the question */}
                    <div className="absolute inset-0 flex flex-col rounded-[var(--radius-card)] border border-terracotta/40 bg-paper p-5 shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      <span className="eyebrow mb-2 text-[0.6rem] text-terracotta">
                        No. {item.number}
                      </span>
                      <p className="flex-1 overflow-auto whitespace-pre-wrap font-serif text-base italic leading-snug text-charcoal">
                        {item.question}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => eliminate(item.id)}
                          className="rounded-full bg-terracotta px-3 py-1 font-sans text-[0.68rem] font-medium text-cream transition-opacity hover:opacity-90"
                        >
                          Eliminasi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpen((o) => ({ ...o, [item.id]: false }))
                          }
                          className="eyebrow text-[0.62rem] text-charcoal-soft underline-offset-4 transition-colors hover:text-charcoal hover:underline"
                        >
                          Tutup
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
