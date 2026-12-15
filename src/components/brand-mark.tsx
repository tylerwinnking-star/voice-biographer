// The small mark beside the wordmark: a phone handset with two sound waves, drawn as a single line.
export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M8.6 5.2h3.9l2 5.1-2.6 1.6a11.5 11.5 0 0 0 5.9 5.9l1.6-2.6 5.1 2v3.9a2.1 2.1 0 0 1-2.2 2.1C13.2 22.6 7.6 17 6.5 7.4a2.1 2.1 0 0 1 2.1-2.2z" />
      <path d="M20.2 4.6c3.8.5 6.7 3.4 7.2 7.2" />
      <path d="M19.8 8.9c1.6.3 2.8 1.5 3.1 3.1" />
    </svg>
  );
}
