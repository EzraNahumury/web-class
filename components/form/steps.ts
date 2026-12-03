import type { Takeaway } from "@/types";

/** Metadata for the three free-text steps (Field 01–03). */
export interface TextStep {
  key: "deep_question" | "impression" | "message";
  label: string;
  heading: string;
  description: string;
  placeholder: string;
}

export const TEXT_STEPS: TextStep[] = [
  {
    key: "deep_question",
    label: "01 / A Deep Question",
    heading: "Tulis satu pertanyaan reflektifmu.",
    description:
      "Buat satu pertanyaan reflektif yang bermakna untuk direnungkan teman-teman. Jaga tetap positif — hindari hal yang terlalu pribadi atau menyakitkan.",
    placeholder:
      "Tulis pertanyaanmu di sini... (contoh: Momen PB apa yang ingin kamu ulang?)",
  },
  {
    key: "impression",
    label: "02 / Your Impression",
    heading: "What made this journey special?",
    description:
      "Ceritakan kesanmu selama menjalani PB. Apa yang paling membekas dalam ingatanmu?",
    placeholder: "Hal yang paling berkesan selama PB adalah...",
  },
  {
    key: "message",
    label: "03 / A Message to Remember",
    heading: "Leave a little message.",
    description:
      "Jika ada satu pesan yang ingin kamu sampaikan untuk teman-teman atau perjalanan PB kita, tuliskan di sini.",
    placeholder: "Untuk teman-teman, terima kasih karena...",
  },
];

export const TAKEAWAY_STEP = {
  label: "04 / What I Take With Me",
  heading: "What did this journey give you?",
  description:
    "Setiap perjalanan memberikan sesuatu yang berbeda. Pilih semua hal yang paling berarti buatmu selama PB — boleh lebih dari satu.",
};

/** Editorial-numbered options for Field 04 (single selection). */
export const TAKEAWAY_CARDS: { no: string; value: Takeaway; note: string }[] = [
  { no: "01", value: "Tekanan Belajar", note: "Belajar menahan dan bertahan" },
  { no: "02", value: "Kerjasama", note: "Melangkah bersama, bukan sendiri" },
  { no: "03", value: "Bahagia", note: "Tawa kecil yang berarti" },
  { no: "04", value: "Tanggung Jawab", note: "Memikul bagian masing-masing" },
  { no: "05", value: "Keluarga", note: "Rumah yang kita temukan di sini" },
];

export const TOTAL_STEPS = TEXT_STEPS.length + 1; // 3 text + 1 takeaway
