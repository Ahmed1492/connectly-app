import { ImageResponse } from "next/og";

// Browser tab icon (PNG), generated from the Linked rings logo.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox="4 4 56 56" width="64" height="64">
          <circle cx="24" cy="32" r="14" fill="none" stroke="#2563eb" strokeWidth="7" />
          <circle cx="40" cy="32" r="14" fill="none" stroke="#60a5fa" strokeWidth="7" />
          <path d="M27.6 18.5 A14 14 0 0 1 35.5 24" fill="none" stroke="#2563eb" strokeWidth="7" />
        </svg>
      </div>
    ),
    size
  );
}
