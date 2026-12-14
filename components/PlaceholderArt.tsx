import type { ProjectCategory } from "@/content/projects";

/**
 * Wireframe-style placeholder art for project slots that don't have screenshots yet.
 * Clearly a sketch, not a fake project.
 */
export function PlaceholderArt({ category, variant = 0 }: { category: ProjectCategory; variant?: number }) {
  const ink = "var(--color-ink)";
  const s = { stroke: ink, strokeOpacity: 0.55, fill: "none", strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
  const block = { fill: ink, fillOpacity: 0.08 };
  const bar = (x: number, y: number, w: number, o = 0.18, h = 4) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={ink} fillOpacity={o} />;

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden focusable="false">
      <rect width="400" height="300" fill="var(--color-paper-2)" />
      <g>
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={(i + 1) * 40} y1="0" x2={(i + 1) * 40} y2="300" stroke={ink} strokeOpacity="0.04" />
        ))}
      </g>

      {category === "uiux" && (
        <g transform={variant ? "translate(14 6)" : undefined}>
          <rect x="88" y="44" width="104" height="212" rx="16" {...s} />
          <rect x="100" y="64" width="80" height="44" rx="6" {...block} />
          {bar(100, 120, 64)}
          {bar(100, 130, 44, 0.1)}
          <rect x="100" y="146" width="36" height="36" rx="6" {...block} />
          <rect x="144" y="146" width="36" height="36" rx="6" {...block} />
          <rect x="100" y="224" width="80" height="16" rx="8" fill={ink} fillOpacity="0.75" />
          <path d="M200 150 C 225 150, 225 120, 248 120" {...s} strokeDasharray="3 4" />
          <circle cx="248" cy="120" r="3" fill="var(--color-accent)" />
          <rect x="216" y="44" width="104" height="212" rx="16" {...s} transform="translate(40 0)" />
          {bar(268, 72, 52)}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx="276" cy={104 + i * 30} r="8" {...block} />
              {bar(292, 100 + i * 30, 52, 0.14)}
            </g>
          ))}
        </g>
      )}

      {category === "web" && (
        <g transform={variant ? "translate(0 8)" : undefined}>
          <rect x="44" y="40" width="312" height="220" rx="6" {...s} />
          <line x1="44" y1="60" x2="356" y2="60" {...s} />
          {[56, 66, 76].map((x) => (
            <circle key={x} cx={x} cy="50" r="2.5" fill={ink} fillOpacity="0.35" />
          ))}
          {bar(64, 78, 28, 0.3)}
          {bar(250, 78, 22, 0.14)}
          {bar(280, 78, 22, 0.14)}
          {bar(310, 78, 26, 0.6)}
          <rect x="64" y="104" width="150" height="14" rx="2" fill={ink} fillOpacity="0.7" />
          <rect x="64" y="124" width="112" height="14" rx="2" fill={ink} fillOpacity="0.7" />
          {bar(64, 150, 130, 0.14)}
          {bar(64, 160, 100, 0.14)}
          <rect x="64" y="178" width="58" height="16" rx="8" fill="var(--color-accent)" />
          <rect x="232" y="100" width="104" height="96" rx="4" {...block} />
          <circle cx="284" cy="148" r="22" {...s} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={64 + i * 94} y="212" width="84" height="32" rx="3" {...block} />
          ))}
        </g>
      )}

      {category === "email" && (
        <g transform={variant ? "translate(-30 0)" : undefined}>
          <rect x="120" y="30" width="160" height="250" rx="3" fill="var(--color-paper)" {...{ stroke: ink, strokeOpacity: 0.45 }} />
          {bar(176, 46, 48, 0.5)}
          <rect x="132" y="64" width="136" height="70" {...block} />
          <path d="M132 134 L170 100 L196 120 L222 92 L268 134 Z" fill={ink} fillOpacity="0.07" />
          <rect x="142" y="148" width="116" height="10" rx="2" fill={ink} fillOpacity="0.7" />
          {bar(142, 166, 116, 0.14)}
          {bar(142, 175, 108, 0.14)}
          {bar(142, 184, 84, 0.14)}
          <rect x="168" y="200" width="64" height="18" rx="9" fill={ink} fillOpacity="0.8" />
          <line x1="132" y1="236" x2="268" y2="236" stroke={ink} strokeOpacity="0.12" />
          {bar(160, 246, 80, 0.1, 3)}
          {bar(176, 254, 48, 0.1, 3)}
          <g transform="translate(300 60)">
            <rect width="72" height="52" rx="4" {...s} />
            <path d="M0 0 L36 28 L72 0" {...s} />
            <circle cx="66" cy="6" r="5" fill="var(--color-accent)" />
          </g>
        </g>
      )}
    </svg>
  );
}
