"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

export const EASE = [0.16, 1, 0.3, 1] as const;
const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;

type RevealProps = HTMLMotionProps<"div"> & { delay?: number; y?: number };

/** Fade-up on first view. For body text and small groups. */
export function Reveal({ delay = 0, y = 18, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

const TAGS = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p, div: motion.div } as const;

type MaskTextProps = {
  lines: ReactNode[];
  as?: keyof typeof TAGS;
  className?: string;
  lineClassName?: string[];
  delay?: number;
  stagger?: number;
  /** Animate on mount instead of on first view (hero). */
  immediate?: boolean;
  id?: string;
};

/**
 * Headline lines rise from behind a baseline mask.
 * The trigger sits on the heading itself: the masked lines start fully clipped, so they can't be observed directly.
 */
export function MaskText({
  lines,
  as = "h2",
  className,
  lineClassName = [],
  delay = 0,
  stagger = 0.09,
  immediate = false,
  id,
}: MaskTextProps) {
  const Tag = TAGS[as];
  const parent = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } };
  const child = { hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 1.1, ease: EASE } } };
  return (
    <Tag
      className={className}
      id={id}
      variants={parent}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: VIEWPORT })}
    >
      {lines.map((line, i) => (
        <span key={i} className={`mask-line ${lineClassName[i] ?? ""}`}>
          <motion.span variants={child}>{line}</motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** A hairline that draws from left to right on first view. */
export function Rule({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      aria-hidden
      className={`rule ${className}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 1.4, ease: EASE, delay }}
    />
  );
}

/** Section eyebrow: "(03) The journey". */
export function SectionLabel({ index, children, className = "" }: { index: string; children: ReactNode; className?: string }) {
  return (
    <p className={`t-label eyebrow ${className}`}>
      <span className="t-num">({index})</span>
      <span>{children}</span>
    </p>
  );
}
