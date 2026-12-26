import { ImageResponse } from "next/og";

// Home-screen icon for iPhone/iPad (they ignore SVG icons): white rings on a
// blue tile. iOS rounds the corners itself, so the tile is square.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#2563eb" }}>
        <svg viewBox="4 4 56 56" width="124" height="124">
          <circle cx="24" cy="32" r="14" fill="none" stroke="#ffffff" strokeWidth="7" />
          <circle cx="40" cy="32" r="14" fill="none" stroke="#bfdbfe" strokeWidth="7" />
          <path d="M27.6 18.5 A14 14 0 0 1 35.5 24" fill="none" stroke="#ffffff" strokeWidth="7" />
        </svg>
      </div>
    ),
    size
  );
}
