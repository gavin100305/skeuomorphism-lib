import { ImageResponse } from "next/og";
import { siteName, socialImage } from "@/lib/seo";

export const alt = socialImage.alt;
export const size = { width: socialImage.width, height: socialImage.height };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 44,
        backgroundColor: "#e1e3da",
        color: "#20392e",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          flex: 1,
          padding: 64,
          border: "2px solid #c5ccc0",
          borderRadius: 28,
          backgroundColor: "#f8f8f3",
        }}
      >
        <div style={{ display: "flex", fontSize: 74, fontWeight: 700, letterSpacing: "-4px" }}>
          {siteName}
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 36 }}>
          Tactile components for React and React Native.
        </div>
      </div>
    </div>,
    size,
  );
}
