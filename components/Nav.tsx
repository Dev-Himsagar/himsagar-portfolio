"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE } from "./motion";

const LINKS = [
  { id: "about", label: "About" },
  { id: "journey", label: "Journey" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
] as const;

export function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const onDark = active === "experience" || active === "contact";

  // Hide on scroll down, reveal on scroll up.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    setHidden(y > 240 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  // Active section.
  useEffect(() => {
    const ids = [...LINKS.map((l) => l.id), "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile menu: lock scroll, close on Escape.
  useEffect(() => {
    if (!open) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[80] rounded-full bg-ink px-4 py-2 text-sm text-paper">
        Skip to content
      </a>

      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-accent"
        style={{ scaleX: progress }}
      />

      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden && !open ? "-110%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="shell flex items-center justify-between pt-4 md:pt-5">
          <a
            href="#top"
            className={`group relative z-[60] flex h-11 items-center gap-2.5 rounded-full pl-1 pr-1 sm:pr-4 transition-colors duration-500 ${scrolled ? "bg-paper/95 shadow-[0_0_0_1px_var(--color-line)]" : ""}`}
          >
            <span aria-hidden className={`grid h-9 w-9 place-items-center rounded-full font-serif text-[1.15rem] italic leading-none transition-colors duration-500 group-hover:bg-accent group-hover:text-paper ${open ? "bg-paper text-ink" : "bg-ink text-paper"}`}>
              h
            </span>
            <span className="sr-only sm:not-sr-only sm:text-[0.85rem] sm:font-semibold sm:tracking-tight">Himsagar Bhandari</span>
            <span className="sr-only">, back to top</span>
          </a>

          <nav
            aria-label="Sections"
            className={`hidden items-center rounded-full p-1 transition-colors duration-500 lg:flex ${scrolled ? "bg-paper/95 shadow-[0_0_0_1px_var(--color-line)]" : ""}`}
          >
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                aria-current={active === l.id ? "true" : undefined}
                className="relative rounded-full px-4 py-2 text-[0.82rem] font-semibold text-ink/70 transition-colors hover:text-ink aria-[current]:text-paper"
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-0 rounded-full bg-ink"
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className={`hidden h-11 items-center gap-2 rounded-full px-5 text-[0.82rem] font-semibold transition-colors duration-500 hover:bg-accent hover:text-paper sm:inline-flex ${onDark ? "bg-paper text-ink" : "bg-ink text-paper"}`}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              Let&apos;s talk
            </a>
            <button
              ref={menuBtn}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={`relative z-[60] grid h-11 w-11 place-items-center rounded-full transition-colors duration-500 lg:hidden ${open || onDark ? "bg-paper text-ink" : "bg-ink text-paper"}`}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="relative block h-3 w-4">
                <span className={`absolute left-0 block h-[1.5px] w-4 bg-current transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0.5"}`} />
                <span className={`absolute left-0 block h-[1.5px] w-4 bg-current transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-2.5"}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="dark fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Mobile" className="shell">
              <ul>
                {[...LINKS, { id: "contact", label: "Contact" }].map((l, i) => (
                  <li key={l.id} className="mask-line border-b border-[var(--color-line-dark)]">
                    <motion.a
                      href={`#${l.id}`}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between py-3 font-serif text-[clamp(2.4rem,11vw,4rem)] leading-none"
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.05 }}
                    >
                      <span>{l.label}</span>
                      <span className="t-label t-num muted">0{i + 1}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="shell mt-10 flex items-center justify-between text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <span className="muted">Kathmandu, Nepal</span>
              <a className="link" href="https://www.linkedin.com/in/h1msagar/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
