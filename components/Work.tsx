"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { categoryLabels, projects, type Project, type ProjectCategory } from "@/content/projects";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";
import { PlaceholderArt } from "./PlaceholderArt";

type Filter = "all" | ProjectCategory;
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "uiux", label: "UI/UX" },
  { key: "web", label: "Web" },
  { key: "email", label: "Email" },
];

/** Editorial rhythm: alternating wide and narrow cards, with some offset downward. */
const LAYOUT = [
  "md:col-span-7",
  "md:col-span-5 md:mt-28",
  "md:col-span-5",
  "md:col-span-6 md:col-start-7 md:mt-16",
  "md:col-span-6 md:mt-8",
  "md:col-span-5 md:col-start-8 md:-mt-10",
];

function Art({ p, i, sizes }: { p: Project; i: number; sizes: string }) {
  if (p.cover) return <Image src={p.cover} alt={`${p.title}: cover`} fill sizes={sizes} className="object-cover" />;
  return <PlaceholderArt category={p.category} variant={i % 2} />;
}

function Card({ p, i, onOpen }: { p: Project; i: number; onOpen: (slug: string) => void }) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.8, ease: EASE }}
      className={`col-span-4 ${LAYOUT[i % LAYOUT.length]}`}
    >
      <button
        type="button"
        data-cursor="view"
        onClick={() => onOpen(p.slug)}
        className="group block w-full text-left"
      >
        <motion.div layoutId={`art-${p.slug}`} className="relative aspect-[4/3] overflow-hidden bg-paper-2" transition={{ duration: 0.8, ease: EASE }}>
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.045]">
            <Art p={p} i={i} sizes="(min-width: 768px) 55vw, 100vw" />
          </div>
          <div className="absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover:bg-ink/[0.04]" />
          <span className="t-label absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1.5">{categoryLabels[p.category]}</span>
        </motion.div>
        <div className="mt-4 flex items-start justify-between gap-6 border-t border-[var(--color-line)] pt-4">
          <div>
            <p className="font-serif text-[1.7rem] leading-none tracking-[-0.01em]">{p.title}</p>
            <p className="muted mt-2 text-[0.85rem]">{p.placeholder ? "Case study in preparation" : p.role ?? categoryLabels[p.category]}</p>
          </div>
          <span className="t-num t-label muted flex items-center gap-2 pt-1">
            {String(i + 1).padStart(2, "0")}
            <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </span>
        </div>
      </button>
    </motion.li>
  );
}

function Detail({ list, slug, onClose, onNav }: { list: Project[]; slug: string; onClose: () => void; onNav: (slug: string) => void }) {
  const idx = list.findIndex((p) => p.slug === slug);
  const p = list[idx];
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];

  useEffect(() => {
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(next.slug);
      if (e.key === "ArrowLeft") onNav(prev.slug);
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>("button, a[href]");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, onNav, next.slug, prev.slug]);

  if (!p) return null;
  return (
    <motion.div
      className="fixed inset-0 z-[55] flex items-end md:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
      initial={{ opacity: 1 }}
      exit={{ opacity: 1 }}
    >
      <motion.div
        className="absolute inset-0 bg-ink/50"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        ref={panelRef}
        className="relative ml-auto flex h-[92svh] w-full flex-col overflow-y-auto bg-paper md:h-full md:w-[min(1100px,88vw)]"
        initial={{ x: "8%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "8%", opacity: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-line)] bg-paper px-6 py-4 md:px-10">
          <p className="t-label muted">
            <span className="t-num">{String(idx + 1).padStart(2, "0")}</span> / <span className="t-num">{String(list.length).padStart(2, "0")}</span>
            <span className="mx-3">·</span>
            {categoryLabels[p.category]}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onNav(prev.slug)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-line)] transition-colors hover:bg-ink hover:text-paper" aria-label={`Previous: ${prev.title}`}>
              <ArrowLeft size={16} />
            </button>
            <button type="button" onClick={() => onNav(next.slug)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-line)] transition-colors hover:bg-ink hover:text-paper" aria-label={`Next: ${next.title}`}>
              <ArrowRight size={16} />
            </button>
            <button ref={closeRef} type="button" onClick={onClose} className="ml-2 grid h-10 w-10 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-accent" aria-label="Close project">
              <X size={16} />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={p.slug}
            className="px-6 pb-16 pt-8 md:px-10"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <motion.div layoutId={`art-${p.slug}`} className="relative aspect-[4/3] w-full overflow-hidden bg-paper-2 md:aspect-[16/9]" transition={{ duration: 0.8, ease: EASE }}>
              <Art p={p} i={idx} sizes="(min-width: 768px) 1000px, 100vw" />
            </motion.div>

            <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
              <div>
                <h3 id="project-title" className="t-h3 !text-[clamp(2.2rem,4vw,3.4rem)]">{p.title}</h3>
                <p className="muted mt-5 max-w-[34rem] text-[1.04rem] leading-[1.7]">{p.summary}</p>
                {p.link && (
                  <a href={p.link} target="_blank" rel="noopener noreferrer" className="link mt-6">
                    View project <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
              <dl className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)] text-[0.92rem]">
                {[
                  ["Category", categoryLabels[p.category]],
                  ["Role", p.role ?? "—"],
                  ["Tools", p.tools?.join(", ") ?? "—"],
                  ["Year", p.year ?? "—"],
                  ["Status", p.placeholder ? "In preparation" : "Published"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3">
                    <dt className="muted">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {p.gallery && p.gallery.length > 0 && (
              <div className="mt-12 grid gap-4 md:grid-cols-2">
                {p.gallery.map((g) => (
                  <div key={g.src} className="relative aspect-[4/3] overflow-hidden bg-paper-2">
                    <Image src={g.src} alt={g.alt} fill sizes="(min-width: 768px) 520px, 100vw" className="object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            )}
          </motion.article>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/** A small "View" disc that follows the pointer over project cards (fine pointers only). */
function ViewCursor({ area }: { area: React.RefObject<HTMLElement | null> }) {
  const x = useSpring(useMotionValue(0), { stiffness: 400, damping: 35, mass: 0.5 });
  const y = useSpring(useMotionValue(0), { stiffness: 400, damping: 35, mass: 0.5 });
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = area.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setShow(!!(e.target as HTMLElement).closest("[data-cursor='view']"));
    };
    const leave = () => setShow(false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [area, x, y]);

  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block" style={{ x, y }}>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 grid h-20 w-20 place-items-center rounded-full bg-ink text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-paper"
        initial={false}
        animate={{ scale: show ? 1 : 0, opacity: show ? 1 : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        View
      </motion.div>
    </motion.div>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const area = useRef<HTMLElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const list = useMemo(() => (filter === "all" ? projects : projects.filter((p) => p.category === filter)), [filter]);

  const openProject = useCallback((slug: string) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(slug);
  }, []);
  const close = useCallback(() => {
    setOpen(null);
    requestAnimationFrame(() => lastFocus.current?.focus());
  }, []);

  return (
    <section ref={area} id="work" aria-labelledby="work-title" className="section">
      <div className="shell">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="04">Selected work</SectionLabel>
            <MaskText id="work-title" lines={["Things I’ve", "designed."]} lineClassName={["", "italic"]} className="t-h2 mt-8" />
          </div>
          <Reveal className="col-span-4 md:col-span-5" delay={0.15}>
            <p className="muted max-w-[26rem] text-[1rem] leading-[1.7]">
              Interfaces, web pages and emails. Full case studies with screenshots are being added, so some slots below
              are still in preparation.
            </p>
          </Reveal>
        </div>

        <LayoutGroup>
          <div className="mt-14 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className="relative rounded-full border border-[var(--color-line)] px-5 py-2.5 text-[0.85rem] font-semibold transition-colors aria-pressed:border-transparent aria-pressed:text-paper"
              >
                {filter === f.key && (
                  <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease: EASE }} />
                )}
                <span className="relative">{f.label}</span>
              </button>
            ))}
          </div>

          <motion.ul layout className="grid-12 mt-12 gap-y-16 md:gap-y-20">
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <Card key={p.slug} p={p} i={i} onOpen={openProject} />
              ))}
            </AnimatePresence>
          </motion.ul>

          <AnimatePresence>{open && <Detail key="detail" list={list} slug={open} onClose={close} onNav={setOpen} />}</AnimatePresence>
        </LayoutGroup>
      </div>
      <ViewCursor area={area} />
    </section>
  );
}
