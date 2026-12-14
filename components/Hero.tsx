"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { site } from "@/content/site";
import { ArrowButton } from "./ArrowButton";
import { EASE } from "./motion";
import { SnowSea } from "./sea/SnowSea";

type NameProps = { x1: MotionValue<number>; x2: MotionValue<number>; ghost?: boolean };

/** The name, set once for the solid layer and once for the outline "ghost" drawn over the portrait. */
function NameLines({ x1, x2, ghost = false }: NameProps) {
  const Tag = ghost ? "div" : "h1";
  return (
    <Tag
      aria-hidden={ghost || undefined}
      aria-label={ghost ? undefined : site.name}
      className={`t-display pointer-events-none select-none text-[22vw] md:text-[17vw] lg:absolute lg:inset-0 lg:text-[length:var(--name)] ${ghost ? "hero-ghost hidden lg:block" : "relative"}`}
    >
      <span className="mask-line lg:absolute lg:left-[var(--edge)] lg:top-[var(--name-top)]">
        <motion.span className="block" style={{ x: x1 }}>
          <span className="hero-rise block" style={{ animationDelay: "0.1s" }}>
            {site.firstName}
          </span>
        </motion.span>
      </span>
      <span className="mask-line pl-[12vw] lg:absolute lg:left-[calc(var(--edge)+min(13vw,220px))] lg:top-[calc(var(--name-top)+var(--name)*0.8)] lg:pl-0">
        <motion.span className="block italic" style={{ x: x2 }}>
          <span className="hero-rise block" style={{ animationDelay: "0.22s" }}>
            {site.lastName}
          </span>
        </motion.span>
      </span>
    </Tag>
  );
}

function Portrait({ available, scrollY }: { available: boolean; scrollY: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const imgY = useTransform(scrollY, [0, 1], ["0%", "12%"]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * -14);
    my.set(((e.clientY - r.top) / r.height - 0.5) * -14);
  };

  return (
    <motion.figure
      className="relative z-10 order-1 md:order-2 lg:absolute lg:left-[var(--p-left)] lg:top-[var(--p-top)] lg:h-[var(--p-h)] lg:w-[var(--p-w)]"
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 1.5, ease: EASE, delay: 0.45 }}
    >
      <div
        className="portrait-frame aspect-[4/5] w-full lg:aspect-auto lg:h-full"
        onPointerMove={onMove}
        onPointerLeave={() => { mx.set(0); my.set(0); }}
      >
        <motion.div
          className="absolute inset-[-8%]"
          style={{ x: mx, y: reduce ? 0 : imgY, translateY: my }}
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: EASE, delay: 0.45 }}
        >
          {available ? (
            <Image
              src={site.portrait.src}
              alt={site.portrait.alt}
              fill
              priority
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 62vw, 100vw"
              className="object-cover"
              style={{ objectPosition: site.portrait.focus }}
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,#3b352e_0%,#1c1a17_72%)]" />
          )}
        </motion.div>
        <figcaption className="absolute inset-x-4 bottom-4 z-10 flex items-end justify-between text-paper">
          <span className="t-label">Fig. 01</span>
          <span className="t-label text-right text-paper/80">{available ? site.name : "Portrait — coming soon"}</span>
        </figcaption>
      </div>
    </motion.figure>
  );
}

export function Hero({ portraitAvailable }: { portraitAvailable: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -140]);
  const x2 = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} id="top" className="hero overflow-hidden pt-28 lg:pt-0" aria-label="Introduction">
      <SnowSea className="sea-mask pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[34%] opacity-70 lg:h-[50%] lg:opacity-100" />

      {/* Meta row */}
      <motion.div
        className="shell flex items-start justify-between gap-6 lg:absolute lg:inset-x-0 lg:top-[104px]"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.1 }}
      >
        <p className="t-label eyebrow max-w-[16rem] sm:max-w-none">{site.role}</p>
        <p className="t-label muted hidden text-right sm:block">
          {site.location}
          <br />
          <span className="t-num">{site.coordinates}</span>
        </p>
      </motion.div>

      <div className="shell relative mt-8 lg:static lg:mt-0 lg:max-w-none lg:p-0">
        <NameLines x1={x1} x2={x2} />
        <div className="mt-8 flex flex-col gap-10 md:mt-10 md:grid md:grid-cols-[1fr_1.3fr] md:items-end md:gap-10 md:pb-24 lg:contents">
          {/* Lead, intro and actions */}
          <motion.div
            style={{ opacity: fade }}
            className="relative z-20 order-2 pb-20 md:order-1 md:pb-0 lg:absolute lg:bottom-[7%] lg:left-[var(--edge)] lg:w-[40%]"
          >
            <div className="max-w-[34rem]">
              <p className="font-serif text-[clamp(2rem,2.9vw,2.9rem)] leading-[1.02] tracking-[-0.015em]">
                {site.headline.map((line, i) => (
                  <span key={line} className="mask-line">
                    <motion.span
                      className={i === 1 ? "italic" : ""}
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 1.1, ease: EASE, delay: 0.85 + i * 0.1 }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </p>
              <motion.p
                className="muted mt-5 max-w-[28rem] text-[0.98rem] leading-relaxed"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE, delay: 1.1 }}
              >
                I design interfaces and emails, and make sure the emails actually arrive. Based in Kathmandu, studying BCA,
                learning by building.
              </motion.p>
              <motion.div
                className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: EASE, delay: 1.25 }}
              >
                <ArrowButton href="#work" magnetic>
                  Explore my work
                </ArrowButton>
                <a href="#contact" className="link">
                  Let&apos;s connect
                </a>
              </motion.div>
            </div>
          </motion.div>
          <Portrait available={portraitAvailable} scrollY={scrollYProgress} />
        </div>
        <div className="hidden lg:block">
          <div className="pointer-events-none absolute inset-0 z-20">
            <NameLines x1={x1} x2={x2} ghost />
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.a
        href="#about"
        aria-label="Scroll to introduction"
        className="absolute bottom-[7%] right-[var(--edge)] z-20 hidden items-center gap-3 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        style={{ opacity: fade }}
      >
        <span className="t-label muted">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-[var(--color-line)]">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.2s_cubic-bezier(0.16,1,0.3,1)_infinite] bg-ink" />
        </span>
      </motion.a>
    </section>
  );
}
