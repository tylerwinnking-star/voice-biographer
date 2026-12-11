"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Re-fetches server data every few seconds while a call is underway.
export default function AutoRefresh({ active, intervalMs = 5000 }: { active: boolean; intervalMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [active, intervalMs, router]);
  return null;
}
