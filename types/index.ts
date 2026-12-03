/**
 * Shared domain types for the Digital Farewell Book.
 */

/** The five allowed values for the "takeaway" field (Field 04). */
export const TAKEAWAY_OPTIONS = [
  "Tekanan Belajar",
  "Kerjasama",
  "Bahagia",
  "Tanggung Jawab",
  "Keluarga",
] as const;

export type Takeaway = (typeof TAKEAWAY_OPTIONS)[number];

/** Payload posted from the reflection form to POST /api/responses. */
export interface ResponseInput {
  deep_question: string;
  /** The exact reflective question (Field 01) shown to this visitor. */
  deep_question_prompt?: string;
  impression: string;
  message: string;
  /** One or more selected values (Field 04 is multi-select). */
  takeaway: Takeaway[];
  /** Optional honeypot field — must be empty for a real submission. */
  website?: string;
}

/** A single stored response row (as returned to the admin dashboard). */
export interface FarewellResponse {
  id: string;
  deep_question: string;
  /** The reflective question that was asked (null for older rows). */
  deep_question_prompt: string | null;
  impression: string;
  message: string;
  takeaway: Takeaway[];
  created_at: string;
}
