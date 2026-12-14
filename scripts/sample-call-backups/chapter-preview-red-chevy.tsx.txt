export default function ChapterPreview() {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-[#fffdf8] shadow-2xl shadow-espresso/10 ring-1 ring-ink/5">
      {/* Book spine edge */}
      <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-dune to-transparent" aria-hidden />
      <div className="flex-1 px-7 py-8 sm:px-10 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-clay">Chapter 4 · From a Tuesday call</p>
        <h3 className="mt-3 font-serif text-3xl leading-tight font-semibold text-balance sm:text-4xl">
          The Red Chevy and the Summer of &rsquo;68
        </h3>
        <div className="mt-6 space-y-4 font-serif text-[1.05rem] leading-relaxed text-ink/85">
          <p>
            <span className="float-left mr-2 mt-1 font-serif text-5xl leading-[0.8] font-semibold text-clay">I</span>
            bagged groceries at Hartley&rsquo;s all that spring, every Saturday and most afternoons. When I had four
            hundred dollars folded up in a coffee can, I walked down to Russ Miller&rsquo;s lot and bought the red Chevy.
            It had a crack in the dash and a radio that only played one station, and I thought it was the finest thing
            on four wheels.
          </p>
          <p>
            The first place I drove was home. I pulled up out front and leaned on that horn until Mother came out on
            the porch, drying her hands on her apron. She took one look at me behind the wheel and laughed so hard she
            had to sit right down on the steps.
          </p>
        </div>
        <blockquote className="mt-6 border-l-2 border-clay pl-5 font-serif text-xl leading-snug text-ink italic">
          &ldquo;Well, Walter, I guess you&rsquo;re a grown man now.&rdquo;
        </blockquote>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 bg-sand/60 px-7 py-4 text-xs font-medium text-muted sm:px-10">
        <span>Private family podcast</span>
        <span aria-hidden>·</span>
        <span>Written chapter</span>
        <span aria-hidden>·</span>
        <span>Hardcover book</span>
      </div>
    </article>
  );
}
