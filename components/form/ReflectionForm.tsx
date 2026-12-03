"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { TakeawayCards } from "@/components/form/TakeawayCards";
import { Flourish } from "@/components/decor/Ornaments";
import {
  TEXT_STEPS,
  TAKEAWAY_STEP,
  TOTAL_STEPS,
} from "@/components/form/steps";
import { EXAMPLE_QUESTIONS } from "@/lib/questions";
import { validateResponse } from "@/lib/validation";
import type { Takeaway } from "@/types";

type TextKey = "deep_question" | "impression" | "message";

const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -40 : 40,
    transition: { duration: 0.3, ease: "easeIn" },
  }),
};

export function ReflectionForm() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);

  const [answers, setAnswers] = useState<Record<TextKey, string>>({
    deep_question: "",
    impression: "",
    message: "",
  });
  const [takeaway, setTakeaway] = useState<Takeaway[]>([]);
  const [website, setWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isTakeawayStep = step === TEXT_STEPS.length;
  const currentText = !isTakeawayStep ? TEXT_STEPS[step] : null;
  const isLast = step === TOTAL_STEPS - 1;

  const progress = useMemo(
    () => Math.round(((step + 1) / TOTAL_STEPS) * 100),
    [step]
  );

  function setAnswer(key: TextKey, value: string) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function toggleTakeaway(value: Takeaway) {
    setTakeaway((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
    if (errors.takeaway) setErrors((prev) => ({ ...prev, takeaway: "" }));
  }

  /** Validate just the field on the current step. */
  function validateStep(): boolean {
    if (currentText) {
      const value = answers[currentText.key].trim();
      if (value.length < 2) {
        setErrors((prev) => ({
          ...prev,
          [currentText.key]: "Tuliskan sedikit saja sebelum lanjut, ya.",
        }));
        return false;
      }
      return true;
    }
    if (takeaway.length === 0) {
      setErrors((prev) => ({
        ...prev,
        takeaway: "Pilih minimal satu hal yang kamu dapat selama PB.",
      }));
      return false;
    }
    return true;
  }

  function goNext() {
    if (!validateStep()) return;
    if (isLast) {
      void submit();
      return;
    }
    setDirection(1);
    setStep((s) => s + 1);
  }

  function goBack() {
    if (step === 0) return;
    setDirection(-1);
    setStep((s) => s - 1);
    setSubmitError(null);
  }

  async function submit() {
    setSubmitError(null);

    const payload = {
      deep_question: answers.deep_question,
      impression: answers.impression,
      message: answers.message,
      takeaway,
      website,
    };

    const local = validateResponse(payload);
    if (!local.ok) {
      applyFieldErrors(local.errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 201) {
        try {
          sessionStorage.setItem("fb_submitted", "1");
        } catch {
          /* storage may be unavailable; navigation still works */
        }
        router.push("/thank-you");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        applyFieldErrors(data.fields);
      } else {
        setSubmitError(
          data.error ?? "Terjadi kesalahan. Silakan coba lagi sebentar lagi."
        );
      }
    } catch {
      setSubmitError(
        "Tidak dapat terhubung. Periksa koneksi dan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  }

  /** Map server/local field errors back to their step and jump there. */
  function applyFieldErrors(fieldErrors: Record<string, string>) {
    setErrors(fieldErrors);
    const order: string[] = [...TEXT_STEPS.map((s) => s.key), "takeaway"];
    const firstBad = order.findIndex((k) => fieldErrors[k]);
    if (firstBad >= 0 && firstBad !== step) {
      setDirection(firstBad < step ? -1 : 1);
      setStep(firstBad);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-6 sm:px-8">
      {/* Top bar */}
      <header className="flex items-center justify-between py-6">
        <Link
          href="/"
          className="font-sans text-xs uppercase tracking-[0.18em] text-charcoal-soft transition-colors hover:text-charcoal"
        >
          &larr; Home
        </Link>
        <span className="font-serif text-sm italic text-charcoal-soft">
          One Last Chapter
        </span>
      </header>

      {/* Progress */}
      <div className="mb-10">
        <div className="mb-3 flex items-end justify-between">
          <span className="eyebrow">
            Step {String(step + 1).padStart(2, "0")}
          </span>
          <span className="font-serif text-sm text-charcoal-soft">
            {String(step + 1).padStart(2, "0")} &mdash;{" "}
            {String(TOTAL_STEPS).padStart(2, "0")}
          </span>
        </div>
        <div className="h-px w-full bg-line">
          <motion.div
            className="h-px bg-terracotta"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Step content */}
      <div className="flex flex-1 flex-col">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex flex-col"
          >
            <p className="eyebrow mb-4">
              {currentText ? currentText.label : TAKEAWAY_STEP.label}
            </p>
            <h1 className="font-serif text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
              {currentText ? currentText.heading : TAKEAWAY_STEP.heading}
            </h1>
            <p className="mt-4 max-w-xl font-sans text-base leading-relaxed text-charcoal-soft">
              {currentText ? currentText.description : TAKEAWAY_STEP.description}
            </p>

            <div className="mt-9">
              {currentText ? (
                <>
                  <Textarea
                    id={currentText.key}
                    value={answers[currentText.key]}
                    onChange={(v) => setAnswer(currentText.key, v)}
                    placeholder={currentText.placeholder}
                    error={errors[currentText.key]}
                    autoFocus
                  />
                  {currentText.key === "deep_question" && (
                    <div className="mt-5">
                      <p className="eyebrow mb-2 text-[0.62rem]">
                        Butuh inspirasi? Klik untuk pakai, lalu ubah
                      </p>
                      <div className="flex flex-col gap-2">
                        {EXAMPLE_QUESTIONS.map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => setAnswer("deep_question", ex)}
                            className="rounded-[var(--radius-card)] border border-line bg-paper/60 px-4 py-2.5 text-left font-serif text-sm italic text-charcoal-soft transition-colors hover:border-terracotta/50 hover:text-charcoal"
                          >
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <TakeawayCards
                    value={takeaway}
                    onToggle={toggleTakeaway}
                    error={errors.takeaway}
                  />
                  {errors.takeaway && (
                    <p
                      id="takeaway-error"
                      role="alert"
                      className="mt-3 text-sm text-terracotta"
                    >
                      {errors.takeaway}
                    </p>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Honeypot: hidden from humans, visible to naive bots. */}
      <div aria-hidden className="absolute left-[-9999px] top-0 h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {submitError && (
        <p
          role="alert"
          className="mt-6 rounded-[var(--radius-card)] border border-terracotta/40 bg-terracotta/5 px-4 py-3 text-sm text-terracotta"
        >
          {submitError}
        </p>
      )}

      {/* Navigation */}
      <nav className="sticky bottom-0 mt-10 flex items-center justify-between gap-4 border-t border-line bg-cream/90 py-6 backdrop-blur-sm">
        <Button
          variant="ghost"
          onClick={goBack}
          disabled={step === 0 || submitting}
          className={step === 0 ? "invisible" : ""}
        >
          <span aria-hidden>&larr;</span> Back
        </Button>

        <div className="flex items-center gap-4">
          <Flourish className="hidden h-3 w-16 text-olive/50 sm:block" />
          <Button onClick={goNext} loading={submitting}>
            {isLast
              ? submitting
                ? "Sending..."
                : "Send Memory"
              : "Continue"}
            {!isLast && <span aria-hidden>&rarr;</span>}
          </Button>
        </div>
      </nav>
    </main>
  );
}
