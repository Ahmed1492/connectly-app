import { ImageResponse } from "next/og";

// Preview image shown when a Connectly link is shared (WhatsApp, Facebook, X, Slack…).
export const alt = "Connectly — Social Network";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          background: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <svg viewBox="4 4 56 56" width="160" height="160">
            <circle cx="24" cy="32" r="14" fill="none" stroke="#2563eb" strokeWidth="7" />
            <circle cx="40" cy="32" r="14" fill="none" stroke="#60a5fa" strokeWidth="7" />
            <path d="M27.6 18.5 A14 14 0 0 1 35.5 24" fill="none" stroke="#2563eb" strokeWidth="7" />
          </svg>
          <div style={{ fontSize: 110, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.03em" }}>Connectly</div>
        </div>
        <div style={{ fontSize: 40, color: "#475569" }}>Connect with friends, share moments, discover communities.</div>
      </div>
    ),
    size
  );
}
