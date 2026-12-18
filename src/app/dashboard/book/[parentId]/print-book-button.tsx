"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// "Download book (PDF)": opens the browser's print window, where "Save as PDF" makes the file. The page's print
// stylesheet (globals.css, "Book") lays it out as a book. The tab title becomes the suggested file name.
export default function PrintBookButton({
  fileName,
  disabled,
  autoPrint,
}: {
  fileName: string;
  disabled?: boolean;
  autoPrint?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const started = useRef(false);

  function printBook() {
    const previous = document.title;
    document.title = fileName;
    window.addEventListener("afterprint", () => (document.title = previous), { once: true });
    window.print();
  }

  // Arriving from the dashboard's "Download book (PDF)" link (?download=1): print once the fonts are ready, then drop
  // the flag from the address so a refresh doesn't print again.
  useEffect(() => {
    if (!autoPrint || disabled || started.current) return;
    started.current = true;
    router.replace(pathname, { scroll: false });
    document.fonts.ready.then(() => setTimeout(printBook, 250));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrint, disabled]);

  return (
    <button
      type="button"
      onClick={printBook}
      disabled={disabled}
      className="min-h-11 rounded-md bg-clay px-5 font-semibold text-white hover:bg-clay-dark disabled:cursor-not-allowed disabled:opacity-60"
    >
      Download book (PDF)
    </button>
  );
}
