import { shareInk } from "@/assets/brand/share-palette";
import { ShareSignal } from "@/components/graphics/ShareSignal";
import { ImageResponse } from "next/og";

export const alt =
  "Skin Over Steel: evidence-graded men's sexual health";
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
          justifyContent: "center",
          padding: "80px",
          backgroundColor: shareInk.ground,
          backgroundImage: `radial-gradient(900px 520px at 15% -10%, rgba(92,200,224,0.10), rgba(9,10,12,0) 60%)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontSize: 26,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: shareInk.muted,
            marginBottom: 28,
          }}
        >
          <span>Men&apos;s health ·</span>
          <span style={{ color: shareInk.signal, marginLeft: 10 }}>evidence-graded</span>
        </div>

        <div style={{ display: "flex", fontSize: 118, fontWeight: 800, lineHeight: 1 }}>
          <span style={{ color: shareInk.skin, fontStyle: "italic" }}>Skin</span>
          <span style={{ color: shareInk.title, marginLeft: 24, letterSpacing: -2 }}>
            OVER STEEL
          </span>
        </div>

        <div
          style={{
            fontSize: 34,
            color: shareInk.body,
            marginTop: 34,
            maxWidth: 900,
            lineHeight: 1.35,
          }}
        >
          The conversation your urologist doesn&apos;t have time for.
        </div>

        <ShareSignal />
      </div>
    ),
    { ...size },
  );
}
