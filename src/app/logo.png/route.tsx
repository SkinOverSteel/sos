import { shareInk } from "@/assets/brand/share-palette";
import { ShareSignal } from "@/components/graphics/ShareSignal";
import { ImageResponse } from "next/og";

/**
 * Square brand logo (512×512 PNG) served at a stable /logo.png URL so the
 * Organization JSON-LD (see lib/jsonld.ts) can point `logo` at a real image:
 * the mark Google may show in a knowledge panel. Mirrors the treatment in
 * opengraph-image.tsx, scaled to a square and reusing the same brand tokens.
 */
export const dynamic = "force-static";

const SIZE = 512;

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "56px",
          backgroundColor: shareInk.ground,
          backgroundImage: `radial-gradient(520px 360px at 12% -10%, rgba(92,200,224,0.10), rgba(9,10,12,0) 62%)`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: -1,
          }}
        >
          <span style={{ color: shareInk.skin, fontSize: 104, fontStyle: "italic" }}>
            shareInk.skin
          </span>
          <span style={{ color: shareInk.title, fontSize: 104 }}>OVER</span>
          <span style={{ color: shareInk.title, fontSize: 104 }}>STEEL</span>
        </div>

        <ShareSignal />
      </div>
    ),
    { width: SIZE, height: SIZE },
  );
}
