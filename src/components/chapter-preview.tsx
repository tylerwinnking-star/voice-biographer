export default function ChapterPreview() {
  return (
    // Styled as a printed page at a large size: off-white paper with a second sheet behind it, a running head and a
    // page number.
    <div className="relative">
      <div className="absolute inset-0 translate-x-1 translate-y-2 rotate-[0.8deg] sm:translate-x-2.5 sm:translate-y-3 sm:rotate-[1.4deg] rounded-sm bg-[#f1eadb] shadow-[0_2px_10px_rgba(30,22,18,0.18)]" aria-hidden />
      <article className="relative flex flex-col rounded-sm bg-[#fffdf8] text-ink shadow-[0_1px_2px_rgba(30,22,18,0.14),0_14px_36px_-10px_rgba(30,22,18,0.35)] lg:-rotate-[0.5deg]">
      <div className="flex-1 px-7 py-10 sm:px-14 sm:py-14">
        <p className="flex justify-between gap-4 border-b border-ink/15 pb-3 font-serif text-sm text-muted">
          <span>Chapter 4 · From a Tuesday call</span>
          <span className="hidden sm:inline" aria-hidden>In Their Voice</span>
        </p>
        <h3 className="mt-8 font-serif text-4xl leading-tight font-medium text-balance sm:text-5xl">
          Two More, Then Supper
        </h3>
        <div className="mt-7 space-y-5 font-serif text-[1.125rem] leading-[1.7] text-ink/90 sm:text-[1.1875rem]">
          <p>
            <span className="float-left mt-1.5 mr-2.5 font-serif text-6xl leading-[0.8] font-medium text-clay-dark">I</span>
            was nine when Dad bought me my first glove, a Rawlings, stiff as a board. Every night that winter he worked
            neatsfoot oil into the pocket, tied a ball in with the laces, and slid it under my mattress. I can still
            smell it: oil, leather, and a little of his Pall Malls. Come summer we&rsquo;d be out in the backyard at
            dusk. &ldquo;Keep your eye on it, Ray,&rdquo; he&rsquo;d say. &ldquo;Two more, then supper.&rdquo; It was
            never two more.
          </p>
          <p>
            The last time was that April, before he got sick. He couldn&rsquo;t throw hard anymore, so he lobbed it to
            me, nice and easy, like I was the one who might break. He said it one last time, two more, then supper. And
            for once, it was only two.
          </p>
        </div>
        <blockquote className="mt-8 border-l-2 border-clay/70 pl-5 font-serif text-2xl leading-snug text-ink">
          &ldquo;I&rsquo;d give anything to lose that ball in the dark one more time.&rdquo;
        </blockquote>
        <p className="mt-10 text-center font-serif text-sm text-muted" aria-hidden>
          47
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 px-7 py-4 text-sm text-muted sm:px-14">
        <span>Call recording</span>
        <span aria-hidden>·</span>
        <span>Written chapter</span>
        <span aria-hidden>·</span>
        <span>Printed book with the One-Year Pass</span>
      </div>
    </article>
    </div>
  );
}
