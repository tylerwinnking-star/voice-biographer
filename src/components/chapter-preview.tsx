export default function ChapterPreview() {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-[#fffdf8] shadow-2xl shadow-espresso/10 ring-1 ring-ink/5">
      {/* Book spine edge */}
      <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-dune to-transparent" aria-hidden />
      <div className="flex-1 px-7 py-8 sm:px-10 sm:py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-clay">Chapter 4 · From a Tuesday call</p>
        <h3 className="mt-3 font-serif text-3xl leading-tight font-semibold text-balance sm:text-4xl">
          Two More, Then Supper
        </h3>
        <div className="mt-6 space-y-4 font-serif text-[1.05rem] leading-relaxed text-ink/85">
          <p>
            <span className="float-left mr-2 mt-1 font-serif text-5xl leading-[0.8] font-semibold text-clay">I</span>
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
        <blockquote className="mt-6 border-l-2 border-clay pl-5 font-serif text-xl leading-snug text-ink italic">
          &ldquo;I&rsquo;d give anything to lose that ball in the dark one more time.&rdquo;
        </blockquote>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 bg-sand/60 px-7 py-4 text-xs font-medium text-muted sm:px-10">
        <span>Call recording</span>
        <span aria-hidden>·</span>
        <span>Written chapter</span>
        <span aria-hidden>·</span>
        <span>Printed book coming soon</span>
      </div>
    </article>
  );
}
