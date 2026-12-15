import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          color: "#fafafa",
          padding: "64px 72px",
          fontFamily: "monospace",
          position: "relative",
        }}
      >
        {/* Top Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #27272a",
            paddingBottom: "28px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "44px",
                height: "44px",
                backgroundColor: "#fafafa",
                color: "#09090b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                fontWeight: 800,
                borderRadius: "4px",
              }}
            >
              &gt;_
            </div>
            <span style={{ fontSize: "30px", fontWeight: 700 }}>LinuxCMD</span>
          </div>
          <span style={{ fontSize: "20px", color: "#a1a1aa" }}>
            linuxcmd.runs7.ir
          </span>
        </div>

        {/* Center Terminal Showcase */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            marginTop: "24px",
          }}
        >
          <div style={{ fontSize: "56px", fontWeight: 800, lineHeight: 1.15 }}>
            Interactive Persian Linux Reference
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              backgroundColor: "#111114",
              border: "1px solid #27272a",
              borderRadius: "8px",
              padding: "20px 28px",
              fontSize: "28px",
              color: "#e4e4e7",
            }}
          >
            <span style={{ color: "#71717a" }}>$</span>
            <span>grep -rn &quot;ERROR&quot; ./logs | wc -l</span>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "32px",
            borderTop: "1px solid #27272a",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#a1a1aa",
          }}
        >
          <span>30 Topics</span>
          <span>·</span>
          <span>1,696+ Commands</span>
          <span>·</span>
          <span>70 Deep References</span>
          <span>·</span>
          <span>Browser Terminal</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
