import type { ReactNode } from "react";

// Hand-drawn touches for the homepage: an underline, two arrows, and a handwritten note (Caveat). Keep them few.

// A loose marker underline, sized to the word it sits under.
export function HandUnderline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 24" preserveAspectRatio="none" fill="none" className={className} aria-hidden>
      <path d="M4 15.5c38-6.5 92-10 151-8.2 21 .6 39 2.2 61 5" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M22 20.5c46-4.4 101-5.6 160-2.4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

// A curved arrow that swoops down and to the right.
export function ArrowDownRight({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M6 8c14 1 30 8 36 22 3 7 3.5 14 2.5 22" />
      <path d="M36.5 45.5l8 8.5 7-9.5" />
    </svg>
  );
}

// A curved arrow that swoops up and to the left.
export function ArrowUpLeft({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M58 56c-15-1-31-8-37-22-3-7-3.5-14-2.5-22" />
      <path d="M11 19.5l7.5-8.5 7.5 9" />
    </svg>
  );
}

export function HandNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-hand text-[1.75rem] leading-tight font-semibold ${className}`}>{children}</p>;
}
