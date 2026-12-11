"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Fades/slides children in once they scroll into view. Motion is disabled via CSS for prefers-reduced-motion.
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const inView = () => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    };
    // Fallback for direct anchor links (e.g. /#pricing) where no intersection change is reported.
    const check = () => inView() && el.classList.add("is-visible");
    check();
    const timer = setTimeout(check, 300);
    window.addEventListener("hashchange", check);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      window.removeEventListener("hashchange", check);
    };
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ ["--reveal-delay" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}
