"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Ridgelines } from "./Ridgelines";

const SeaCanvas = dynamic(() => import("./SeaCanvas"), { ssr: false, loading: () => null });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Mode = "pending" | "webgl" | "static";

/**
 * Chooses between the live WebGL field and the static ridgelines.
 * WebGL only loads on wider screens, with motion allowed, without Save-Data, and with WebGL available.
 * The three.js bundle is only downloaded in that case.
 */
export function SnowSea({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("pending");
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const lowCores = (navigator.hardwareConcurrency ?? 8) <= 2;
    setMode(!reduce && !small && !saveData && !lowCores && hasWebGL() ? "webgl" : "static");
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden>
      {mode === "static" && <Ridgelines className="h-full w-full" />}
      {mode === "webgl" && (
        <div className="h-full w-full transition-opacity duration-[1600ms]" style={{ opacity: ready ? 1 : 0 }}>
          <SeaCanvas
            active={visible}
            density={window.innerWidth >= 1280 ? "high" : "medium"}
            onReady={() => requestAnimationFrame(() => setReady(true))}
          />
        </div>
      )}
    </div>
  );
}
