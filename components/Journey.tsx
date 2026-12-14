"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { journey } from "@/content/site";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";

export function Journey() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.55", "end 0.55"] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-milestone]");
    if (!items) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.milestone));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const m = journey.milestones[active];

  return (
    <section id="journey" aria-labelledby="journey-title" className="section border-t border-[var(--color-line)]">
      <div className="shell">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="02">The journey</SectionLabel>
            <MaskText id="journey-title" lines={[...journey.title]} lineClassName={["", "italic"]} className="t-h2 mt-8" />
          </div>
          <Reveal className="col-span-4 md:col-span-4 md:col-start-9" delay={0.2}>
            <blockquote className="border-l border-accent pl-5">
              <p className="font-serif text-[1.35rem] leading-[1.25] italic">&ldquo;{journey.quote}&rdquo;</p>
            </blockquote>
          </Reveal>
        </div>

        <div className="grid-12 mt-20 md:mt-32">
          {/* Sticky numeral (desktop) */}
          <div className="col-span-4 hidden md:col-span-5 md:block">
            <div className="sticky top-[18vh]">
              <div className="relative h-[clamp(10rem,19vw,19rem)] overflow-hidden" aria-hidden>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={active}
                    className="t-num absolute left-0 top-0 block font-serif text-[clamp(10rem,22vw,22rem)] italic leading-[0.8] text-accent"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.9, ease: EASE }}
                  >
                    0{active + 1}
                  </motion.span>
                </AnimatePresence>
              </div>
              <ul className="mt-10 space-y-1" aria-label="Milestones">
                {journey.milestones.map((ms, i) => (
                  <li key={ms.key} className="flex items-baseline gap-4">
                    <span className={`t-label t-num w-6 transition-colors duration-500 ${i === active ? "text-accent-ink" : "muted"}`}>0{i + 1}</span>
                    <span className={`text-[0.95rem] font-semibold transition-all duration-500 ${i === active ? "translate-x-1 text-ink" : "text-muted"}`}>
                      {ms.label}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="t-label muted mt-10">
                Now reading: <span className="text-ink">{m.period}</span>
              </p>
            </div>
          </div>

          {/* Milestones */}
          <ol ref={listRef} className="relative col-span-4 md:col-span-7 md:col-start-6">
            <span aria-hidden className="absolute bottom-0 left-[5px] top-2 w-px bg-[var(--color-line)] md:left-[7px]" />
            <motion.span aria-hidden style={{ scaleY: line }} className="absolute bottom-0 left-[5px] top-2 w-px origin-top bg-ink md:left-[7px]" />
            {journey.milestones.map((ms, i) => (
              <li key={ms.key} data-milestone={i} className="relative pb-24 pl-10 last:pb-4 md:min-h-[62vh] md:pb-0 md:pl-16">
                <span
                  aria-hidden
                  className={`absolute left-0 top-2 h-[11px] w-[11px] rounded-full border transition-colors duration-500 md:h-[15px] md:w-[15px] ${i <= active ? "border-accent bg-accent" : "border-ink/40 bg-paper"}`}
                />
                <Reveal>
                  <p className="t-label muted flex gap-3">
                    <span className="t-num text-accent-ink md:hidden">0{i + 1}</span>
                    <span>{ms.label}</span>
                    <span aria-hidden>·</span>
                    <span>{ms.period}</span>
                  </p>
                  <h3 className="mt-5 font-serif text-[clamp(2.4rem,4.4vw,4.2rem)] leading-[0.98] tracking-[-0.02em]">{ms.title}</h3>
                  <p className="muted mt-6 max-w-[34rem] text-[1.04rem] leading-[1.72]">{ms.body}</p>
                </Reveal>
                <Reveal delay={0.15} className="mt-10 flex items-end gap-5 border-t border-[var(--color-line)] pt-5">
                  <span className="t-num font-serif text-[clamp(2.6rem,4vw,3.6rem)] leading-none">{ms.figure.value}</span>
                  <span className="t-label muted pb-1.5">{ms.figure.caption}</span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
