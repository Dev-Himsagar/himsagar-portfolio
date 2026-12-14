import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

export const alt = `${site.name}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function ridge(row: number, rows: number) {
  const pts: string[] = [];
  const base = 360 + row * 14;
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const r = (v: number) => 1 - Math.abs(Math.sin(v));
    const far = 1 - row / rows;
    const h = (Math.pow(r(x * 2.1 + row * 0.37), 3) * 0.6 + Math.pow(r(x * 4.7 - row * 0.2 + 1.3), 4) * 0.3) * far * far * 150 + Math.sin(x * 7 + row) * 6;
    pts.push(`${(x * 1200).toFixed(0)},${(base - h).toFixed(0)}`);
  }
  return `M0,630 L${pts.join(" L")} L1200,630 Z`;
}

export default async function OG() {
  const dir = join(process.cwd(), "assets", "fonts");
  const [regular, italic] = await Promise.all([
    readFile(join(dir, "InstrumentSerif-Regular.ttf")),
    readFile(join(dir, "InstrumentSerif-Italic.ttf")),
  ]);
  const rows = 16;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#eee9df", color: "#151412", position: "relative", padding: "64px 72px", fontFamily: "Instrument" }}>
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: rows }).map((_, i) => (
            <path key={i} d={ridge(i, rows)} fill="#eee9df" stroke="#151412" strokeOpacity={0.12 + (i / rows) * 0.35} strokeWidth="1.2" />
          ))}
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 3, textTransform: "uppercase", fontFamily: "sans-serif" }}>
          <div style={{ width: 10, height: 10, borderRadius: 10, background: "#d4471b" }} />
          {site.role}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontSize: 168, lineHeight: 0.86, letterSpacing: -4 }}>
          <span>Himsagar</span>
          <span style={{ fontStyle: "italic", marginLeft: 120 }}>Bhandari</span>
        </div>
        <div style={{ display: "flex", marginTop: "auto", fontSize: 26, fontFamily: "sans-serif", color: "#6b665d", position: "relative" }}>
          Kathmandu, Nepal · Design, email deliverability &amp; systems
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument", data: regular, style: "normal", weight: 400 },
        { name: "Instrument", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
