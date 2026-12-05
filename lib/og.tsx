import { ImageResponse } from "next/og";

export const ogSize = {
  width: 1200,
  height: 630
};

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
          justifyContent: "center",
          background: "#1d3f4e",
          color: "#ffffff",
          padding: "72px"
        }}
      >
        <div style={{ display: "flex", color: "#23bbff", fontSize: 28 }}>
          {kicker}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 64,
            marginTop: 20,
            lineHeight: 1.1
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 28,
            marginTop: 28,
            lineHeight: 1.35
          }}
        >
          {line}
        </div>
      </div>
    ),
    { ...ogSize }
  );
}
