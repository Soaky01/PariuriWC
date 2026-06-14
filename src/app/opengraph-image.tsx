import { ImageResponse } from "next/og";

export const alt = "Cupa Mondială 2026 × Ciucu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0e1116",
          color: "#e8edf3",
          padding: 80,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              background: "#22c55e",
              color: "#04210f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
              fontWeight: 900,
            }}
          >
            26
          </div>
          <div style={{ fontSize: 28, letterSpacing: 6, color: "#9aa5b3" }}>
            PRONOSTICURI · MONDIAL 2026
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 124, fontWeight: 900, lineHeight: 1 }}>
            CUPA MONDIALĂ
          </div>
          <div style={{ display: "flex", fontSize: 124, fontWeight: 900, lineHeight: 1 }}>
            <span style={{ color: "#22c55e" }}>2026</span>
            <span>&nbsp;× CIUCU</span>
          </div>
        </div>

        <div style={{ fontSize: 34, color: "#9aa5b3" }}>
          Clasament live · scoruri automate · cursa pentru primul loc
        </div>
      </div>
    ),
    size
  );
}
