export default function ChapterPreview() {
  return (
    // Styled as a printed page: off-white paper, a thin rule, a running head and a page number.
    <article className="flex flex-col rounded-sm border border-ink/10 bg-[#fffdf8] text-ink shadow-[0_1px_2px_rgba(30,22,18,0.12),0_6px_20px_rgba(30,22,18,0.10)]">
      <div className="flex-1 px-7 py-9 sm:px-12 sm:py-12">
        <p className="border-b border-ink/15 pb-3 font-serif text-sm text-muted">Chapter 4 · From a Tuesday call</p>
        <h3 className="mt-7 font-serif text-3xl leading-tight font-medium text-balance sm:text-4xl">
          Two More, Then Supper
        </h3>
        <div className="mt-6 space-y-4 font-serif text-[1.05rem] leading-relaxed text-ink/85">
          <p>
            <span className="float-left mt-1 mr-2 font-serif text-5xl leading-[0.8] font-medium text-ink">I</span>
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
        <blockquote className="mt-7 border-l-2 border-ink/30 pl-5 font-serif text-xl leading-snug text-ink">
          &ldquo;I&rsquo;d give anything to lose that ball in the dark one more time.&rdquo;
        </blockquote>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 px-7 py-4 text-sm text-muted sm:px-12">
        <span>Call recording</span>
        <span aria-hidden>·</span>
        <span>Written chapter</span>
        <span aria-hidden>·</span>
        <span>Printed book coming soon</span>
      </div>
    </article>
  );
}
