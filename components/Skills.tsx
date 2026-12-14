"use client";

import { AnimatePresence, motion, useInView } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { levelLabels, skillGroups, type Skill, type SkillLevel } from "@/content/skills";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";

const ALL = skillGroups.flatMap((g) => g.skills);
const byId = Object.fromEntries(ALL.map((s) => [s.id, s])) as Record<string, Skill>;

function LevelMark({ level, className = "" }: { level: SkillLevel; className?: string }) {
  return (
    <span aria-hidden className={`relative inline-block h-[9px] w-[9px] shrink-0 rounded-full border border-current ${className}`}>
      {level === "practical" && <span className="absolute inset-0 rounded-full bg-current" />}
      {level === "working" && <span className="absolute inset-y-0 left-0 w-1/2 rounded-l-full bg-current" />}
    </span>
  );
}

export function Skills() {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -30% 0px" });
  const [active, setActive] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [lines, setLines] = useState<{ id: string; d: string }[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });

  // Demonstrate the interaction once, until the visitor takes over.
  useEffect(() => {
    if (inView && !touched) setActive("emaildesign");
  }, [inView, touched]);

  const related = useMemo(() => new Set(active ? byId[active].related : []), [active]);

  const measure = useCallback(() => {
    const el = wrap.current;
    if (!el || !active || window.innerWidth < 1024) return setLines([]);
    const b = el.getBoundingClientRect();
    setBox({ w: b.width, h: b.height });
    const point = (id: string, which: "dot" | "end") => {
      const n = el.querySelector<HTMLElement>(`[data-skill="${id}"] [data-${which === "dot" ? "anchor" : "end"}]`);
      if (!n) return null;
      const r = n.getBoundingClientRect();
      return { x: (which === "dot" ? r.left + r.width / 2 : r.right + 12) - b.left, y: r.top + r.height / 2 - b.top };
    };
    const aDot = point(active, "dot");
    if (!aDot) return setLines([]);
    setLines(
      byId[active].related
        .map((id) => {
          const tDot = point(id, "dot");
          if (!tDot) return null;
          // Same column: loop out to the left of the markers.
          if (Math.abs(tDot.x - aDot.x) < 40) {
            const off = 36;
            return { id, d: `M ${aDot.x} ${aDot.y} C ${aDot.x - off} ${aDot.y}, ${tDot.x - off} ${tDot.y}, ${tDot.x} ${tDot.y}` };
          }
          // Across columns: from the end of the left word to the marker of the right one, so no text is crossed.
          const leftId = tDot.x > aDot.x ? active : id;
          const s0 = point(leftId, "end")!;
          const e0 = tDot.x > aDot.x ? tDot : aDot;
          const dx = e0.x - s0.x;
          return { id, d: `M ${s0.x} ${s0.y} C ${s0.x + dx * 0.5} ${s0.y}, ${e0.x - dx * 0.5} ${e0.y}, ${e0.x - 8} ${e0.y}` };
        })
        .filter(Boolean) as { id: string; d: string }[],
    );
  }, [active]);

  useEffect(() => {
    measure();
    // Re-measure once the active word has finished its small shift.
    const t = window.setTimeout(measure, 550);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const pick = (id: string) => {
    setTouched(true);
    setActive(id);
  };

  const current = active ? byId[active] : null;

  return (
    <section id="skills" aria-labelledby="skills-title" className="section border-t border-[var(--color-line)]">
      <div className="shell">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="06">Skills &amp; exploration</SectionLabel>
            <MaskText id="skills-title" lines={["What I work with,", "and what I’m learning."]} lineClassName={["", "italic"]} className="t-h2 mt-8" />
          </div>
          <Reveal className="col-span-4 md:col-span-5" delay={0.15}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.85rem]" aria-label="Legend">
              {(Object.keys(levelLabels) as SkillLevel[]).map((l) => (
                <li key={l} className="flex items-center gap-2">
                  <LevelMark level={l} />
                  {levelLabels[l]}
                </li>
              ))}
            </ul>
            <p className="muted mt-4 text-[0.9rem] leading-relaxed">No scores, just an honest label for each. Hover or tap a skill to see what it connects to.</p>
          </Reveal>
        </div>

        <div ref={wrap} className="relative mt-16 md:mt-24" onPointerLeave={() => touched && setActive(null)}>
          <svg className="pointer-events-none absolute inset-0 hidden overflow-visible lg:block" width={box.w} height={box.h} aria-hidden>
            <AnimatePresence>
              {lines.map((l) => (
                <motion.path
                  key={`${active}-${l.id}`}
                  d={l.d}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.8 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              ))}
            </AnimatePresence>
          </svg>

          <div className="grid gap-14 md:grid-cols-3 md:gap-[var(--gutter)]">
            {skillGroups.map((g, gi) => (
              <Reveal key={g.key} delay={gi * 0.1}>
                <div className="flex items-baseline gap-3 border-b border-[var(--color-line)] pb-4">
                  <span className="font-serif text-[1.4rem] italic text-accent">{g.index}</span>
                  <h3 className="t-label">{g.name}</h3>
                </div>
                <ul className="mt-4">
                  {g.skills.map((s) => {
                    const isActive = active === s.id;
                    const isRelated = related.has(s.id);
                    const dim = active && !isActive && !isRelated;
                    return (
                      <li key={s.id} data-skill={s.id}>
                        <button
                          type="button"
                          onPointerEnter={(e) => e.pointerType === "mouse" && pick(s.id)}
                          onFocus={() => pick(s.id)}
                          onClick={() => pick(s.id)}
                          aria-pressed={isActive}
                          aria-describedby="skill-detail"
                          className={`group flex w-full items-center gap-3 py-1.5 text-left font-serif text-[clamp(1.75rem,2.7vw,2.6rem)] leading-[1.08] tracking-[-0.015em] transition-[color,opacity,transform] duration-500 ${
                            isActive ? "translate-x-2 text-accent" : dim ? "opacity-25" : ""
                          }`}
                        >
                          <span data-anchor className="inline-flex">
                            <LevelMark level={s.level} className={isActive ? "text-accent" : "text-ink"} />
                          </span>
                          <span data-end>{s.name}</span>
                          <span className="sr-only">, {levelLabels[s.level]}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            ))}
          </div>

          <div id="skill-detail" aria-live="polite" className="mt-14 grid min-h-[7.5rem] gap-6 border-y border-[var(--color-line)] py-6 md:grid-cols-[1fr_2fr_1.4fr]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current?.id ?? "none"}
                className="contents"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {current ? (
                  <>
                    <div>
                      <p className="font-serif text-[1.7rem] leading-none">{current.name}</p>
                      <p className="t-label mt-3 flex items-center gap-2 text-accent-ink">
                        <LevelMark level={current.level} />
                        {levelLabels[current.level]}
                      </p>
                    </div>
                    <p className="text-[1.02rem] leading-relaxed">{current.note}</p>
                    <p className="muted text-[0.9rem] leading-relaxed">
                      <span className="t-label mr-2 text-ink">Connects to</span>
                      {current.related.map((r) => byId[r].name).join(", ")}
                    </p>
                  </>
                ) : (
                  <p className="muted text-[0.95rem] md:col-span-3">
                    Pick any skill. Most of my work happens where these overlap.
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
