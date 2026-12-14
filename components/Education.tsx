"use client";

import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { education } from "@/content/site";
import { formatMonth, getBcaProgress, type BcaProgress } from "@/lib/bca-progress";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const n = (v: number) => v.toLocaleString("en-US");

function statusLine(p: BcaProgress) {
  if (p.phase === "before") return `Begins ${formatMonth(p.start)} · ${n(p.daysUntilStart)} days to go`;
  if (p.phase === "after") return `Expected completion date (${formatMonth(p.end)}) has passed`;
  return `Year ${p.currentYearIndex + 1} of ${p.years.length} · in progress`;
}

function Counter({ to, run }: { to: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !run) return;
    if (reduce) {
      el.textContent = to.toFixed(1);
      return;
    }
    const c = animate(0, to, { duration: 1.8, ease: EASE, onUpdate: (v) => (el.textContent = v.toFixed(1)) });
    return () => c.stop();
  }, [to, run, reduce]);
  return <span ref={ref}>0.0</span>;
}

export function Education() {
  const [p, setP] = useState<BcaProgress | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  const vizRef = useRef<HTMLDivElement>(null);
  const inView = useInView(vizRef, { once: true, margin: "0px 0px -15% 0px" });

  // Calculated in the browser from the current date, and refreshed hourly while the page is open.
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setToday(now);
      setP(getBcaProgress(now, education.start, education.end));
    };
    update();
    const id = window.setInterval(update, 60 * 60 * 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const run = inView && !!p;

  return (
    <section id="education" aria-labelledby="education-title" className="section border-t border-[var(--color-line)]">
      <div className="shell">
        <div className="grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="05">Education</SectionLabel>
            <MaskText id="education-title" lines={["Bachelor of", "Computer Applications"]} lineClassName={["", "italic"]} className="t-h2 mt-8" />
            <Reveal delay={0.15} className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-[1.02rem]">
              <span className="font-semibold">{education.university}</span>
              <span className="muted" aria-hidden>
                /
              </span>
              <span className="muted">September 2026 – September 2030</span>
            </Reveal>
          </div>
          <div className="col-span-4 md:col-span-4 md:col-start-9 md:self-end">
            <ul className="border-t border-[var(--color-line)]">
              {education.honours.map((h, i) => (
                <li key={h} className="border-b border-[var(--color-line)]">
                  <Reveal delay={0.1 + i * 0.08} className="flex items-baseline gap-4 py-4">
                    <span className="font-serif text-[1.6rem] italic leading-none text-accent">{i === 0 ? "No.1" : "4 yrs"}</span>
                    <span className="text-[0.95rem] font-semibold">{h}</span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Progress */}
        <div ref={vizRef} className="mt-20 md:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <p className="t-label muted">Programme calendar elapsed</p>
              <p className="t-num mt-3 font-serif text-[clamp(5rem,13vw,11rem)] leading-[0.8] tracking-[-0.03em]" aria-live="polite">
                {p ? <Counter to={p.percent} run={run} /> : <span className="opacity-20">0.0</span>}
                <span className="text-[0.45em] italic text-accent">%</span>
              </p>
            </div>
            <div className="min-h-[3.5rem] md:text-right">
              <p className="text-[1rem] font-semibold">{p ? statusLine(p) : " "}</p>
              <p className="muted t-num mt-1 text-[0.9rem]">
                {p && today ? (
                  <>
                    Today, {dayFmt.format(today)} · Day {n(p.daysElapsed)} of {n(p.totalDays)}
                  </>
                ) : (
                  " "
                )}
              </p>
            </div>
          </div>

          <div className="relative mt-12">
            {/* Today marker */}
            {p && p.phase === "during" && (
              <motion.div
                aria-hidden
                className="absolute -top-7 z-10 hidden h-[calc(1rem+1.75rem+6px)] md:block"
                initial={{ left: "0%", opacity: 0 }}
                animate={run ? { left: `${p.percent}%`, opacity: 1 } : {}}
                transition={{ duration: 1.8, ease: EASE }}
              >
                <span className="t-label absolute -top-1 left-0 -translate-x-1/2 whitespace-nowrap text-accent-ink">Today</span>
                <span className="absolute bottom-0 left-0 top-5 w-[2px] -translate-x-1/2 bg-accent" />
              </motion.div>
            )}

            <ol className="grid grid-cols-1 gap-y-8 md:grid-cols-4 md:gap-y-0">
              {(p?.years ?? Array.from({ length: 4 }, () => null)).map((y, i) => {
                const status = y?.status ?? "upcoming";
                return (
                  <li key={i} className={`relative ${i > 0 ? "md:border-l md:border-[var(--color-line)]" : ""}`}>
                    <div className="relative h-3 overflow-hidden bg-ink/[0.07] md:h-4">
                      <motion.div
                        className={`absolute inset-y-0 left-0 w-full origin-left ${status === "current" ? "bg-accent" : "bg-ink"}`}
                        initial={{ scaleX: 0 }}
                        animate={run && y ? { scaleX: y.percent / 100 } : {}}
                        transition={{ duration: 1.1, ease: EASE, delay: 0.15 + i * 0.25 }}
                      />
                    </div>
                    <div className={`pt-5 md:pr-4 ${i > 0 ? "md:pl-4" : ""}`}>
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-serif text-[1.7rem] leading-none">Year {i + 1}</p>
                        <span
                          className={`t-label rounded-full px-2.5 py-1 ${
                            status === "current" ? "bg-accent-ink text-paper" : status === "past" ? "bg-ink text-paper" : "border border-[var(--color-line)] muted"
                          }`}
                        >
                          {status === "current" ? "Now" : status === "past" ? "Past" : "Ahead"}
                        </span>
                      </div>
                      <p className="muted t-num mt-2 text-[0.85rem]">
                        {y ? `${formatMonth(y.start)} – ${formatMonth(y.end)}` : " "}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="muted mt-10 max-w-[40rem] border-t border-[var(--color-line)] pt-5 text-[0.82rem] leading-relaxed">
            Calculated live from today&apos;s date against the programme calendar (September 2026 to September 2030). It
            shows how much time has passed, not credits or semesters completed.
          </p>
        </div>
      </div>
    </section>
  );
}
