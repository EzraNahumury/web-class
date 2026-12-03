/**
 * The pool of reflective "deep questions" shown in Step 01.
 *
 * Configuration:
 *  - QUESTION_MODE "random"  -> a random question is chosen per visitor.
 *  - QUESTION_MODE "fixed"   -> every visitor sees FIXED_QUESTION_INDEX.
 *
 * All questions are intentionally positive and non-sensitive. They must not
 * lead toward trauma, family problems, personal conflict, or painful memories.
 */

export const DEEP_QUESTIONS = [
  "Jika kamu bisa mengulang satu momen selama PB, momen apa yang ingin kamu alami sekali lagi?",
  "Apa hal sederhana selama PB yang ternyata akan paling kamu rindukan?",
  "Jika perjalanan PB kita adalah sebuah cerita, bagian mana yang paling berkesan bagimu?",
  "Apa satu hal yang baru kamu sadari tentang dirimu setelah melewati perjalanan PB?",
  "Jika suatu hari kita bertemu kembali, kenangan apa yang ingin kamu ceritakan?",
  "Apa hal kecil dari teman-teman selama PB yang mungkin tidak mereka sadari, tetapi sangat berarti bagimu?",
  "Apa satu pelajaran yang ingin kamu bawa dari perjalanan ini ke tahap kehidupan berikutnya?",
] as const;

export type QuestionMode = "random" | "fixed";

/** Switch between a per-visitor random question and a single shared one. */
export const QUESTION_MODE: QuestionMode = "random";

/** Used only when QUESTION_MODE === "fixed". */
export const FIXED_QUESTION_INDEX = 0;

/** Pick the deep question to present, honoring the configured mode. */
export function pickDeepQuestion(): string {
  if (QUESTION_MODE === "fixed") {
    return DEEP_QUESTIONS[FIXED_QUESTION_INDEX] ?? DEEP_QUESTIONS[0];
  }
  const index = Math.floor(Math.random() * DEEP_QUESTIONS.length);
  return DEEP_QUESTIONS[index];
}
