"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { Button } from "@/components/ui/Button";
import { Flourish } from "@/components/decor/Ornaments";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};

export function ThankYou() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div
          variants={rise}
          className="mx-auto mb-8 flex h-14 w-14 items-center justify-center rounded-full border border-olive/40 bg-paper text-olive"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
            <motion.path
              d="M5 12.5 10 17.5 19 7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.5, ease: "easeInOut" }}
            />
          </svg>
        </motion.div>

        <motion.p variants={rise} className="eyebrow mb-6">
          Your memory has been saved
        </motion.p>

        <motion.h1
          variants={rise}
          className="font-serif text-5xl font-medium leading-[1.05] tracking-tight text-charcoal sm:text-6xl"
        >
          Thank You for Being
          <br />
          <span className="italic text-terracotta">Part of This Story.</span>
        </motion.h1>

        <motion.div variants={rise} className="my-8 flex justify-center">
          <Flourish className="h-4 w-32 text-olive/70" />
        </motion.div>

        <motion.p
          variants={rise}
          className="mx-auto max-w-lg font-sans text-lg leading-relaxed text-charcoal-soft"
        >
          Every answer is a little piece of our journey. Thank you for sharing
          yours. Whatever comes next, a part of this story will always belong to
          us.
        </motion.p>

        <motion.div variants={rise} className="mt-12">
          <Link href="/">
            <Button variant="outline">
              <span aria-hidden>&larr;</span> Back to the beginning
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </main>
  );
}
