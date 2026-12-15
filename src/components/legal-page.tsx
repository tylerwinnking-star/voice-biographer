import type { ReactNode } from "react";
import SiteNav from "@/components/site-nav";
import SiteFooter from "@/components/site-footer";

export default function LegalPage({
  title,
  updated,
  draft = true,
  children,
}: {
  title: string;
  updated: string;
  draft?: boolean; // privacy and terms are drafts pending legal review
  children: ReactNode;
}) {
  return (
    <>
      <SiteNav />
      <main id="main" tabIndex={-1} className="flex-1 bg-cream pt-28 pb-24">
        <article className="mx-auto max-w-3xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-clay">
            {draft ? "Draft · " : ""}Last updated {updated}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">{title}</h1>
          <div className="mt-10 space-y-8 leading-relaxed text-ink/85 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ink [&_h3]:mt-5 [&_h3]:font-semibold [&_h3]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-3 [&_ul]:mt-3 [&_ul]:space-y-1.5">
            {children}
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
