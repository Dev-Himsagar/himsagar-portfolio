"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";

type Props = {
  href?: string;
  children: ReactNode;
  variant?: "dark" | "light";
  magnetic?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  external?: boolean;
  className?: string;
};

/** Pill button with a swapping arrow. Magnetic pull is opt-in and off for reduced motion. */
export function ArrowButton({ href, children, variant = "dark", magnetic = false, type = "button", disabled, external, className = "" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const active = magnetic && !reduce;

  const onMove = (e: React.PointerEvent) => {
    if (!active || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  const cls = `btn ${variant === "light" ? "btn-light" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span className="btn-icon" aria-hidden>
        <ArrowUpRight size={16} strokeWidth={2} />
        <ArrowUpRight size={16} strokeWidth={2} />
      </span>
    </>
  );
  const common = { onPointerMove: onMove, onPointerLeave: onLeave, style: active ? { x, y } : undefined, className: cls };

  if (href) {
    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...common}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button ref={ref as React.Ref<HTMLButtonElement>} type={type} disabled={disabled} {...common}>
      {inner}
    </motion.button>
  );
}
