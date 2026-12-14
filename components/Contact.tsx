"use client";

import { ArrowUp, ArrowUpRight, Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { contact, site } from "@/content/site";
import { LIMITS, normalise, validate, type ContactErrors, type ContactInput } from "@/lib/contact";
import { ArrowButton } from "./ArrowButton";
import { EASE, MaskText, Reveal, SectionLabel } from "./motion";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "success"; name: string } | { kind: "error"; message: string };

function useKathmanduTime() {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { timeZone: site.timezone, hour: "numeric", minute: "2-digit" });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 20_000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

function Field({
  name,
  label,
  type = "text",
  textarea,
  error,
  maxLength,
  autoComplete,
}: {
  name: keyof ContactInput;
  label: string;
  type?: string;
  textarea?: boolean;
  error?: string;
  maxLength: number;
  autoComplete?: string;
}) {
  const id = `f-${name}`;
  const common = {
    id,
    name,
    placeholder: " ",
    required: true,
    maxLength,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-err` : undefined,
  };
  return (
    <div className="field" data-invalid={!!error}>
      {textarea ? <textarea {...common} rows={4} /> : <input {...common} type={type} autoComplete={autoComplete} />}
      <label htmlFor={id}>{label}</label>
      <span className="field-focus-line" aria-hidden />
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${id}-err`}
            className="mt-2 text-[0.82rem] text-[#ff9b7a]"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<ContactErrors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const input = normalise(Object.fromEntries(fd) as Record<string, string>);
    const v = validate(input);
    setErrors(v);
    if (Object.keys(v).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(v)[0]}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, website: fd.get("website") ?? "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: ContactErrors };
      if (res.ok && data.ok) {
        form.reset();
        setStatus({ kind: "success", name: input.name.split(" ")[0] });
        return;
      }
      if (data.errors) setErrors(data.errors);
      setStatus({ kind: "error", message: data.message ?? "Something went wrong. Please try again." });
    } catch {
      setStatus({ kind: "error", message: "You appear to be offline. Please check your connection and try again." });
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="dark section">
      <div className="shell">
        <div className="grid-12 gap-y-16">
          <div className="col-span-4 md:col-span-6">
            <SectionLabel index="07">Contact</SectionLabel>
            <MaskText
              id="contact-title"
              lines={[...contact.title]}
              lineClassName={["", "italic text-accent"]}
              className="mt-8 font-serif text-[clamp(3rem,6.6vw,6.4rem)] leading-[0.95] tracking-[-0.02em]"
            />
            <Reveal delay={0.15}>
              <p className="muted mt-8 max-w-[28rem] text-[1.04rem] leading-[1.7]">{contact.body}</p>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <ArrowButton href={site.linkedin} external variant="light" magnetic>
                  Connect on LinkedIn
                </ArrowButton>
              </div>
            </Reveal>
          </div>

          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <AnimatePresence mode="wait" initial={false}>
              {status.kind === "success" ? (
                <motion.div
                  key="ok"
                  role="status"
                  className="flex min-h-[28rem] flex-col justify-center border-t border-[var(--color-line-dark)] pt-10"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-paper">
                    <Check size={22} />
                  </span>
                  <p className="mt-8 font-serif text-[2.6rem] leading-none">Thank you, {status.name}.</p>
                  <p className="muted mt-4 max-w-[24rem] text-[1rem] leading-relaxed">
                    Your message has been sent. I read everything that comes in and will reply to the address you gave.
                  </p>
                  <button type="button" className="link mt-8 self-start text-paper" onClick={() => setStatus({ kind: "idle" })}>
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  noValidate
                  onSubmit={onSubmit}
                  className="space-y-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  aria-label="Contact form"
                >
                  <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                    <Field name="name" label="Your name" error={errors.name} maxLength={LIMITS.name} autoComplete="name" />
                    <Field name="email" label="Your email" type="email" error={errors.email} maxLength={LIMITS.email} autoComplete="email" />
                  </div>
                  <Field name="subject" label="Subject" error={errors.subject} maxLength={LIMITS.subject} />
                  <Field name="message" label="Your message" textarea error={errors.message} maxLength={LIMITS.message} />

                  {/* Honeypot, hidden from people and assistive tech */}
                  <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label>
                      Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <div aria-live="assertive">
                    {status.kind === "error" && (
                      <motion.p
                        role="alert"
                        className="border-l-2 border-accent pl-4 text-[0.92rem] leading-relaxed text-paper"
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        {status.message}{" "}
                        <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                          LinkedIn
                        </a>
                      </motion.p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
                    <p className="muted text-[0.8rem]">Your details are only used to reply to you.</p>
                    <ArrowButton type="submit" variant="light" disabled={status.kind === "sending"}>
                      {status.kind === "sending" ? "Sending…" : "Send message"}
                    </ArrowButton>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const time = useKathmanduTime();
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);

  return (
    <footer className="dark pb-8">
      <div className="shell">
        <div className="border-t border-[var(--color-line-dark)] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-10">
            <div>
              <p className="font-serif text-[clamp(2.6rem,5vw,4rem)] leading-none">
                Himsagar <span className="italic">Bhandari</span>
              </p>
              <p className="muted mt-4 text-[0.9rem]">
                {site.location}
                <span className="mx-2" aria-hidden>
                  ·
                </span>
                <span className="t-num">{time ? `${time} local time` : " "}</span>
              </p>
            </div>
            <nav aria-label="Elsewhere" className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[0.9rem]">
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link text-paper">
                LinkedIn <ArrowUpRight size={14} aria-hidden />
              </a>
              <a href={site.company.url} target="_blank" rel="noopener noreferrer" className="link text-paper">
                GrowMailers <ArrowUpRight size={14} aria-hidden />
              </a>
              <a
                href="#top"
                className="group grid h-12 w-12 place-items-center rounded-full border border-[var(--color-line-dark)] transition-colors duration-500 hover:border-accent hover:bg-accent"
                aria-label="Back to top"
              >
                <ArrowUp size={18} className="transition-transform duration-500 group-hover:-translate-y-1" />
              </a>
            </nav>
          </div>
          <div className="muted mt-12 flex flex-wrap justify-between gap-4 text-[0.78rem]">
            <p>© {year} Himsagar Bhandari</p>
            <p>Designed and built in Kathmandu.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
