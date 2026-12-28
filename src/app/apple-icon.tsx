import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 40,
          background: "linear-gradient(135deg, #0B1F3B 0%, #153E75 55%, #1D4ED8 100%)",
          border: "4px solid rgba(251, 191, 36, 0.35)",
          position: "relative",
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 9999,
            border: "7px solid rgba(251, 191, 36, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 9999,
              background: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0B1F3B",
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            PO
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
