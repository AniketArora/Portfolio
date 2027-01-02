import { ImageResponse } from "next/og";
import { brandBlue, monogramPath } from "./brand";
import { siteName } from "./site";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function cardImage(kicker: string, title: string, line: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: "#101827",
          padding: "64px 76px",
          borderBottom: "16px solid " + brandBlue
        }}
      >
        <div style={{ display: "flex", alignItems: "center", color: brandBlue, fontSize: 28 }}>
          <svg width="86" height="54" viewBox="0 0 54 34">
            <path fill={brandBlue} d={monogramPath} />
          </svg>
          <div style={{ marginLeft: "auto" }}>aniketarora.be</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div style={{ fontSize: 30, color: brandBlue }}>{kicker}</div>
          <div style={{ display: "flex", fontSize: title === siteName ? 110 : 64, fontWeight: 700, letterSpacing: "-0.05em", marginTop: 16, lineHeight: 1.1 }}>
            {title}{!title.endsWith("?") && <span style={{ color: brandBlue }}>.</span>}
          </div>
          <div style={{ fontSize: 30, marginTop: 22, lineHeight: 1.35, color: "#475367" }}>
            {line}
          </div>
        </div>
      </div>
    ),
    ogSize
  );
}
