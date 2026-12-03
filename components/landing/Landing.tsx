"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { Button } from "@/components/ui/Button";
import { Flourish } from "@/components/decor/Ornaments";

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const chapters = [
  { no: "01", title: "A Little Reflection", sub: "Looking back, a little deeper" },
  { no: "02", title: "Your Impression", sub: "What made this journey special" },
  { no: "03", title: "A Message to Remember", sub: "A few words to leave behind" },
  { no: "04", title: "What I Take With Me", sub: "The thing this journey gave you" },
];

export function Landing() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 sm:px-10">
      {/* Masthead */}
      <header className="flex items-center justify-between border-b border-line py-6">
        <span className="eyebrow">One Last Chapter</span>
        <span className="font-serif text-sm italic text-charcoal-soft">
          PB · Perpisahan Kelas
        </span>
      </header>

      {/* Hero */}
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="flex flex-1 flex-col justify-center py-16 sm:py-24"
      >
        <motion.p
          variants={rise}
          className="eyebrow mb-8 flex items-center gap-3"
        >
          <span aria-hidden className="h-px w-8 bg-terracotta" />
          A Collection of Our Memories
        </motion.p>

        <motion.h1
          variants={rise}
          className="font-serif text-6xl font-medium leading-[0.95] tracking-tight text-charcoal sm:text-8xl"
        >
          One Last
          <br />
          <span className="italic text-terracotta">Chapter.</span>
        </motion.h1>

        <motion.div variants={rise} className="relative mt-10 max-w-xl">
          <p className="font-sans text-lg leading-relaxed text-charcoal-soft">
            Every journey leaves a story. Before we turn the page, let&rsquo;s
            remember the moments that made this one special.
          </p>
          <span className="annotation absolute -right-2 -top-10 hidden text-xl sm:block">
            a little space to remember us
          </span>
        </motion.div>

        <motion.div
          variants={rise}
          className="mt-12 flex flex-col items-start gap-5 sm:flex-row sm:items-center"
        >
          <Link href="/reflect">
            <Button>
              Start Remembering
              <span aria-hidden>&rarr;</span>
            </Button>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-charcoal-soft/80">
            A short form to collect our memories, impressions, messages, and
            everything we gathered along the way.
          </p>
        </motion.div>
      </motion.section>

      {/* Contents — the four chapters */}
      <motion.section
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className="border-t border-line py-14"
      >
        <motion.div
          variants={rise}
          className="mb-8 flex items-center justify-between"
        >
          <h2 className="font-serif text-2xl italic text-charcoal">
            In this chapter
          </h2>
          <Flourish className="h-4 w-24 text-olive/70" />
        </motion.div>

        <ol className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line sm:grid-cols-2">
          {chapters.map((c) => (
            <motion.li
              key={c.no}
              variants={rise}
              className="flex items-baseline gap-5 bg-cream px-6 py-6"
            >
              <span className="font-serif text-3xl text-terracotta/80">
                {c.no}
              </span>
              <span>
                <span className="block font-sans text-base font-medium text-charcoal">
                  {c.title}
                </span>
                <span className="block font-serif text-lg italic text-charcoal-soft">
                  {c.sub}
                </span>
              </span>
            </motion.li>
          ))}
        </ol>
      </motion.section>

      <footer className="border-t border-line py-8 text-center">
        <p className="font-serif text-lg italic text-charcoal-soft">
          Whatever comes next, a part of this story will always belong to us.
        </p>
      </footer>
    </main>
  );
}
