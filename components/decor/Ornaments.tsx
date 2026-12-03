/**
 * Small, hand-drawn-feeling SVG ornaments used sparingly across the book.
 * All are decorative (aria-hidden) and inherit `currentColor`.
 */

export function Flourish({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 16"
      fill="none"
      className={className}
      role="presentation"
    >
      <path
        d="M2 8c18-7 34 6 52 0 16-5 34-6 64 0"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="60" cy="8" r="2" fill="currentColor" />
    </svg>
  );
}

export function CornerMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      role="presentation"
    >
      <path d="M1 12V1h11" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function Sprig({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 60"
      fill="none"
      className={className}
      role="presentation"
    >
      <path
        d="M12 59V3"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {[14, 24, 34, 44].map((y) => (
        <g key={y}>
          <path
            d={`M12 ${y}c-5-2-8-6-8-10`}
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d={`M12 ${y + 4}c5-2 8-6 8-10`}
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
