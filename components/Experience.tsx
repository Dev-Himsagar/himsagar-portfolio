"use client";

import { motion, useInView } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { experience, site } from "@/content/site";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";

type LaneKey = (typeof experience.lanes)[number]["key"];
const laneIndex = (k: LaneKey) => experience.lanes.findIndex((l) => l.key === k);
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function SystemMap() {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -20% 0px" });
  const [path, setPath] = useState<string>("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [focusLane, setFocusLane] = useState<LaneKey | null>(null);
  const [note, setNote] = useState<{ title: string; note: string } | null>(null);

  const measure = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const pts = [...el.querySelectorAll<HTMLElement>("[data-node]")]
      .sort((a, b) => Number(a.dataset.node) - Number(b.dataset.node))
      .map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
    if (pts.length < 2) return;
    // Runs along the top of each occupied cell (above its items), then turns down/up the next column's border.
    let d = `M ${pts[0].x - 48} ${pts[0].y} L ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      if (Math.abs(a.y - b.y) < 1) {
        d += ` L ${b.x} ${b.y}`;
        continue;
      }
      const s = Math.sign(b.y - a.y);
      const r = Math.min(14, Math.abs(b.y - a.y) / 2);
      d += ` L ${b.x - r} ${a.y} Q ${b.x} ${a.y} ${b.x} ${a.y + s * r} L ${b.x} ${b.y - s * r} Q ${b.x} ${b.y} ${b.x + r} ${b.y}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${box.width} ${last.y}`;
    setPath(d);
    setSize({ w: box.width, h: box.height });
  }, []);

  useIsoLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  const dim = (lane: LaneKey) => (focusLane && focusLane !== lane ? "opacity-25" : "opacity-100");

  return (
    <div className="relative mt-20 hidden lg:block">
      <div
        ref={wrap}
        className="relative grid grid-cols-[11rem_repeat(5,minmax(0,1fr))]"
        onPointerLeave={() => { setFocusLane(null); setNote(null); }}
      >
        {/* Stage headers */}
        <div />
        {experience.stages.map((s, i) => (
          <div key={s.name} className="border-l border-[var(--color-line-dark)] px-5 pb-8">
            <p className="t-label muted t-num">0{i + 1}</p>
            <p className="mt-2 font-serif text-[1.9rem] leading-none">{s.name}</p>
          </div>
        ))}

        {/* Lanes */}
        {experience.lanes.map((lane) => (
          <div key={lane.key} className="contents">
            <button
              type="button"
              onPointerEnter={() => setFocusLane(lane.key)}
              onFocus={() => setFocusLane(lane.key)}
              onBlur={() => setFocusLane(null)}
              className={`border-t border-[var(--color-line-dark)] py-6 pr-4 text-left transition-opacity duration-500 ${dim(lane.key)}`}
            >
              <span className="t-label block">{lane.name}</span>
            </button>
            {experience.stages.map((s) => {
              const here = s.lane === lane.key;
              return (
                <div
                  key={s.name}
                  onPointerEnter={() => here && setFocusLane(lane.key)}
                  className={`relative min-h-[9.5rem] border-l border-t border-[var(--color-line-dark)] px-5 py-6 transition-opacity duration-500 ${dim(lane.key)}`}
                >
                  {here && (
                    <>
                      <span data-node={experience.stages.indexOf(s)} aria-hidden className="absolute -left-[5px] top-[22px] z-10 block h-[9px] w-[9px] rounded-full bg-paper" />
                      <ul className="space-y-1.5 pl-1 pt-5">
                        {s.items.map((it, k) => (
                          <motion.li
                            key={it.title}
                            initial={{ opacity: 0, x: -8 }}
                            animate={inView ? { opacity: 1, x: 0 } : {}}
                            transition={{ duration: 0.8, ease: EASE, delay: 0.4 + laneIndex(lane.key) * 0.05 + experience.stages.indexOf(s) * 0.18 + k * 0.05 }}
                          >
                            <button
                              type="button"
                              onPointerEnter={() => setNote(it)}
                              onFocus={() => { setNote(it); setFocusLane(lane.key); }}
                              className="group flex gap-2.5 text-left text-[0.95rem] font-medium leading-snug text-paper/85 transition-colors hover:text-paper focus-visible:text-paper"
                            >
                              <span aria-hidden className="mt-[0.62em] block h-px w-3 shrink-0 bg-current opacity-40 transition-all duration-500 group-hover:w-5 group-hover:bg-accent group-hover:opacity-100" />
                              <span>{it.title}</span>
                            </button>
                          </motion.li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {/* Signal path */}
        {path && (
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width={size.w} height={size.h} aria-hidden>
            <path d={path} fill="none" stroke="rgb(238 233 223 / 0.12)" strokeWidth="1" />
            <motion.path
              d={path}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
              initial={{ pathLength: 0 }}
              animate={inView ? { pathLength: 1 } : {}}
              transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.3 }}
            />
          </svg>
        )}
        {path && inView && (
          <span
            aria-hidden
            className="signal pointer-events-none absolute left-0 top-0 h-2 w-2 rounded-full bg-accent shadow-[0_0_0_4px_rgb(212_71_27/0.25)]"
            style={{ offsetPath: `path("${path}")` }}
          />
        )}
      </div>

      {/* Caption bar */}
      <div className="mt-6 flex min-h-[3.5rem] items-center gap-6 border-t border-[var(--color-line-dark)] pt-5" aria-live="polite">
        <span className="t-label muted">Detail</span>
        <p className="text-[0.95rem]">
          {note ? (
            <>
              <span className="font-semibold">{note.title}</span>
              <span className="muted"> — {note.note}</span>
            </>
          ) : (
            <span className="muted">Hover or tab through any item. The line traces how a piece of work moves between the three sides of the role.</span>
          )}
        </p>
      </div>
    </div>
  );
}

function StackedMap() {
  return (
    <ol className="relative mt-16 lg:hidden">
      <span aria-hidden className="absolute bottom-6 left-[4px] top-3 w-px bg-accent/60" />
      {experience.stages.map((s, i) => {
        const lane = experience.lanes.find((l) => l.key === s.lane)!;
        return (
          <li key={s.name} className="relative pb-12 pl-9 last:pb-0">
            <span aria-hidden className="absolute left-0 top-2.5 h-[9px] w-[9px] rounded-full bg-paper" />
            <Reveal>
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-serif text-[2rem] leading-none">
                  <span className="t-num muted mr-3 text-[1rem] not-italic">0{i + 1}</span>
                  {s.name}
                </p>
                <span className="t-label muted text-right">{lane.short}</span>
              </div>
              <ul className="mt-5 divide-y divide-[var(--color-line-dark)] border-y border-[var(--color-line-dark)]">
                {s.items.map((it) => (
                  <li key={it.title} className="py-3">
                    <p className="text-[0.98rem] font-semibold">{it.title}</p>
                    <p className="muted mt-0.5 text-[0.88rem] leading-snug">{it.note}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="dark section">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="03">Experience</SectionLabel>
          <p className="t-label muted">
            <a href={site.company.url} target="_blank" rel="noopener noreferrer" className="link text-paper">
              {experience.company}
            </a>
            <span className="mx-3" aria-hidden>
              ·
            </span>
            {experience.since}
          </p>
        </div>

        <div className="grid-12 mt-10 gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <MaskText id="experience-title" lines={["Where design", "meets delivery."]} lineClassName={["", "italic"]} className="t-h2" />
            <Reveal delay={0.15}>
              <p className="mt-8 text-[1.05rem] font-semibold tracking-tight">{experience.role}</p>
            </Reveal>
          </div>
          <div className="col-span-4 md:col-span-5">
            <Reveal delay={0.1}>
              <p className="muted text-[1.04rem] leading-[1.72]">{experience.summary}</p>
            </Reveal>
            <Reveal delay={0.2} className="mt-8 border-t border-[var(--color-line-dark)] pt-6">
              <p className="t-label muted">The role in one line</p>
              <p className="mt-3 font-serif text-[1.6rem] leading-[1.15]">
                {experience.oneLiner.map((l, i) => (
                  <span key={l} className={`block ${i === 1 ? "italic text-accent" : ""}`}>
                    {l}
                  </span>
                ))}
              </p>
            </Reveal>
          </div>
        </div>

        <SystemMap />
        <StackedMap />
      </div>
    </section>
  );
}
