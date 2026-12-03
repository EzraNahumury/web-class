import type { FarewellResponse } from "@/types";

/** Trigger a client-side file download from a string blob. */
function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function stamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportJson(rows: FarewellResponse[]) {
  download(
    `farewell-responses-${stamp()}.json`,
    JSON.stringify(rows, null, 2),
    "application/json"
  );
}

/** Escape a value for CSV (RFC 4180). */
function csvCell(value: string): string {
  const needsQuote = /[",\n\r]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuote ? `"${escaped}"` : escaped;
}

export function exportCsv(rows: FarewellResponse[]) {
  const headers = [
    "id",
    "created_at",
    "takeaway",
    "deep_question_prompt",
    "deep_question",
    "impression",
    "message",
  ];
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.created_at,
        r.takeaway.join("; "),
        r.deep_question_prompt ?? "",
        r.deep_question,
        r.impression,
        r.message,
      ]
        .map((v) => csvCell(String(v ?? "")))
        .join(",")
    );
  }
  // Prepend BOM so Excel reads UTF-8 correctly.
  download(
    `farewell-responses-${stamp()}.csv`,
    "﻿" + lines.join("\r\n"),
    "text/csv;charset=utf-8"
  );
}
