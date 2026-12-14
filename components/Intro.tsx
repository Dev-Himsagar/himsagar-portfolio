"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { intro } from "@/content/site";
import { Reveal, Rule, SectionLabel } from "./motion";

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  // Colour (not opacity) so even "unread" words keep 3:1 contrast as large text.
  const color = useTransform(progress, range, ["#8a847a", "#151412"]);
  return (
    <span className="relative">
      <motion.span style={{ color }}>{children}</motion.span>{" "}
    </span>
  );
}

function ScrollParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  if (reduce) return <p className="text-[clamp(1.6rem,3.1vw,3rem)] leading-[1.18] tracking-[-0.025em]">{text}</p>;
  return (
    <p ref={ref} className="text-[clamp(1.6rem,3.1vw,3rem)] leading-[1.18] tracking-[-0.025em]">
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  );
}

const facts = [
  { k: "Based in", v: "Kathmandu, Nepal" },
  { k: "Working at", v: "GrowMailers" },
  { k: "Studying", v: "BCA, Purbanchal University" },
  { k: "Learning", v: "Front-end, automation, MCP" },
];

export function Intro() {
  const [lead, ...rest] = intro.paragraphs;
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="shell">
        <div className="grid-12 gap-y-12">
          <div className="col-span-4 md:col-span-3">
            <SectionLabel index="01">About</SectionLabel>
            <h2 id="about-title" className="sr-only">About Himsagar</h2>
            <Reveal className="mt-10 hidden max-w-[15rem] md:block" delay={0.2}>
              <p className="font-serif text-[2rem] leading-none">
                हिमसागर
              </p>
              <p className="muted mt-3 text-[0.82rem] leading-relaxed">
                <em className="font-serif text-[1.05rem] not-italic text-ink">Him</em>, snow.{" "}
                <em className="font-serif text-[1.05rem] not-italic text-ink">Sagar</em>, ocean. The point field at the top
                of this page is a small sketch of my name.
              </p>
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-9">
            <ScrollParagraph text={lead} />
            <div className="mt-14 grid gap-8 md:grid-cols-2 md:gap-[var(--gutter)]">
              {rest.map((p, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <p className="muted max-w-[30rem] text-[1.02rem] leading-[1.7]">{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <Rule className="mt-20 md:mt-28" />
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {facts.map((f, i) => (
            <Reveal key={f.k} delay={i * 0.06} className={`py-6 pr-4 ${i > 0 ? "md:border-l md:border-[var(--color-line)] md:pl-6" : ""} ${i % 2 === 1 ? "border-l border-[var(--color-line)] pl-4 md:pl-6" : ""}`}>
              <dt className="t-label muted">{f.k}</dt>
              <dd className="mt-2 text-[0.98rem] font-semibold tracking-tight">{f.v}</dd>
            </Reveal>
          ))}
        </dl>
        <Rule />
      </div>
    </section>
  );
}
