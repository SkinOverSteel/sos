import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Apple touch icon (180×180). Padded, opaque gunmetal steel plate with a
 * warm copper italic "S" mark (skin over steel) + Morse SOS dots, mirrors src/app/icon.svg, sized for the
 * iOS home-screen tile (no transparency, generous padding per Apple guidance).
 *
 * The "S" is set in Source Serif 4 (the brand serif) to match the favicon.
 * Satori has no system fonts, so naming a family alone renders the fallback
 * sans: the face has to be supplied as data. We load a single-glyph subset
 * (see _fonts/) at build time; force-static keeps this a build-time render,
 * so the font file is never needed by the runtime.
 */
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Field-theme tokens (inlined; ImageResponse can't read external CSS).
// The tile is a steel plate with the warm skin mark over it (7.0:1 on E1).
const PLATE = "#0E1014";
const MARK = "#D98A52";

export default async function AppleIcon() {
  const serif = await readFile(
    join(process.cwd(), "src/app/_fonts/SourceSerif4-BoldItalic-S.ttf"),
  );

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
          backgroundColor: PLATE,
          backgroundImage:
            "radial-gradient(200px 150px at 20% 0%, rgba(92,200,224,0.14), rgba(14,16,20,0) 62%)",
        }}
      >
        <div
          style={{
            fontSize: 120,
            fontWeight: 700,
            fontStyle: "italic",
            fontFamily: "Source Serif 4",
            color: MARK,
            lineHeight: 1,
            marginTop: 8,
          }}
        >
          S
        </div>
        {/* Morse SOS dots ( ··· ): the brand signature. */}
        <div style={{ display: "flex", alignItems: "center", marginTop: 18 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: 0,
                backgroundColor: MARK,
                marginRight: i < 2 ? 14 : 0,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Source Serif 4", data: serif, style: "italic", weight: 700 },
      ],
    },
  );
}
