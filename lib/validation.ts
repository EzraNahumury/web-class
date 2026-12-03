import { TAKEAWAY_OPTIONS, type ResponseInput, type Takeaway } from "@/types";

/** Field length limits — generous for prose, bounded against abuse. */
export const LIMITS = {
  deep_question: { min: 2, max: 2000 },
  impression: { min: 2, max: 2000 },
  message: { min: 2, max: 2000 },
} as const;

/**
 * Collapse control characters and trim. We keep newlines (users write
 * paragraphs) but strip other C0/C1 control chars that have no business in
 * free text. This is defensive normalization, not HTML escaping — rendering
 * is handled safely by React on output.
 */
export function sanitizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export function isValidTakeaway(value: unknown): value is Takeaway {
  return (
    typeof value === "string" &&
    (TAKEAWAY_OPTIONS as readonly string[]).includes(value)
  );
}

/**
 * Field 04 is multi-select: accept a non-empty array whose every entry is an
 * allowed value. Duplicates are collapsed; order is preserved.
 */
export function normalizeTakeaway(value: unknown): Takeaway[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const seen = new Set<string>();
  const out: Takeaway[] = [];
  for (const item of value) {
    if (!isValidTakeaway(item)) return null;
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out.length ? out : null;
}

export interface ValidationResult {
  ok: boolean;
  /** Field-keyed, human-friendly error messages. */
  errors: Record<string, string>;
  /** Cleaned, validated payload (only present when ok === true). */
  data?: {
    deep_question: string;
    deep_question_prompt: string;
    impression: string;
    message: string;
    takeaway: Takeaway[];
  };
}

/**
 * Validate and sanitize a raw submission. Runs identically on the client
 * (for instant feedback) and on the server (as the source of truth).
 */
export function validateResponse(raw: Partial<ResponseInput>): ValidationResult {
  const errors: Record<string, string> = {};

  const deep_question = sanitizeText(raw.deep_question);
  // Metadata: the prompt shown for Field 01. Not user-authored, so no length
  // error — just sanitize and cap it.
  const deep_question_prompt = sanitizeText(raw.deep_question_prompt).slice(
    0,
    300
  );
  const impression = sanitizeText(raw.impression);
  const message = sanitizeText(raw.message);
  const takeaway = normalizeTakeaway(raw.takeaway);

  const textFields = [
    ["deep_question", deep_question, "Refleksi ini"] as const,
    ["impression", impression, "Kesan ini"] as const,
    ["message", message, "Pesan ini"] as const,
  ];

  for (const [key, value, label] of textFields) {
    const limit = LIMITS[key as keyof typeof LIMITS];
    if (value.length < limit.min) {
      errors[key] = `${label} belum terisi. Tuliskan sedikit saja, ya.`;
    } else if (value.length > limit.max) {
      errors[key] = `Terlalu panjang — maksimal ${limit.max} karakter.`;
    }
  }

  if (!takeaway) {
    errors.takeaway = "Pilih minimal satu hal yang kamu dapat selama PB.";
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    data: ok
      ? {
          deep_question,
          deep_question_prompt,
          impression,
          message,
          takeaway: takeaway as Takeaway[],
        }
      : undefined,
  };
}
