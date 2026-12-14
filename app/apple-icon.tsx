import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#151412" }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path d="M8 42c6-9 10-14 14-14s5 6 9 6 7-8 13-16" fill="none" stroke="#eee9df" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="44" cy="44" r="4" fill="#d4471b" />
        </svg>
      </div>
    ),
    size,
  );
}
