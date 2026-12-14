import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shareInk } from "@/assets/brand/share-palette";
import sharp from "sharp";
import { frames, plates, toolCovers, type CoverArt } from "@/assets/brand/editorial";
import { ImageResponse } from "next/og";
import { evidence, type Grade } from "@/assets/brand/signals";
import { Emblem } from "@/components/Wordmark";
import { ShareSignal } from "@/components/graphics/ShareSignal";
import { EvidenceMark } from "@/components/graphics/Signals";
import { articles } from "@/lib/articles";
import { tools } from "@/lib/tools";
import { METROS, miiOpacity } from "@/lib/nearme";

/**
 * Shared Open Graph card generator for article + tool routes. Each
 * `opengraph-image.tsx` in a /learn/<slug> or /tools/<slug> segment is a thin
 * wrapper that calls articleOg(slug) / toolOg(slug); this is where the actual
 * card is composed so there's a single source of truth for the treatment.
 *
 * The hero is the page's own title with its evidence grade rendered as the
 * brand's outline badge, so a shared link carries the trust signal (the grade)
 * before anyone clicks. Literal field inks and local fonts render on the server.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontsDir = join(process.cwd(), "src/assets/brand/share-fonts");
const fonts = [
  { name: "Newsreader", data: readFileSync(join(fontsDir, "newsreader.ttf")), weight: 500 as const },
  { name: "Journal Sans", data: readFileSync(join(fontsDir, "sans.ttf")), weight: 600 as const },
];
function ShareBrand() {
  return <div style={{ display: "flex", alignItems: "center", gap: 16, color: shareInk.title, fontSize: 32 }}>
    <Emblem color={shareInk.title} accent={shareInk.skin} width={112} />SKIN OVER STEEL
  </div>;
}

// Scale the hero down as the title grows so long titles still fit two lines.
function titleSize(title: string) {
  const n = title.length;
  if (n > 46) return 56;
  if (n > 30) return 66;
  return 76;
}

// Outline pill: grade badge (articles) or "Tool" tag. Outline only, never
// filled, per the brand's instrument-not-mood rule for evidence badges.
function pill(label: string, color: string, grade?: Grade) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        border: `2px solid ${color}`,
        color,
        borderRadius: 2,
        padding: "10px 22px",
        fontSize: 24,
        fontWeight: 600,
        letterSpacing: 3,
      }}
    >
      {grade && <EvidenceMark grade={grade} color={color} size={26} />}
      <span style={{ textTransform: "uppercase" }}>{label}</span>
    </div>
  );
}

function RecorderGrid() {
  const vertical = Array.from({ length: 37 }, (_, i) => `M${24 + i * 32} 0v630`);
  const horizontal = Array.from({ length: 20 }, (_, i) => `M0 ${11 + i * 32}h1200`);
  return (
    <div style={{ display: "flex", position: "absolute", left: 0, top: 0 }}>
      <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none">
        <path d={[...vertical, ...horizontal].join("")} stroke={shareInk.rule} opacity=".55" />
        <path d="M24 63V43h20M1156 43h20v20M24 567v20h20M1156 587h20v-20" stroke={shareInk.skin} strokeWidth="2" />
      </svg>
    </div>
  );
}

type CardProps = { section: string; title: string; grade?: Grade; label?: string; art?: string };

export function card({ section, title, grade, art, label = "Guide" }: CardProps) {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "space-between",
      width: "100%", height: "100%", padding: "74px 88px",
      backgroundColor: shareInk.ground, fontFamily: "Journal Sans",
    }}>
      <RecorderGrid />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <ShareBrand />
        {grade ? pill(evidence[grade].label, shareInk.grades[grade], grade) : pill(label, shareInk.skin)}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", width: art ? 628 : 984 }}>
          <div style={{ fontSize: 21, letterSpacing: 3, textTransform: "uppercase", color: shareInk.skin, marginBottom: 20 }}>
            {section}
          </div>
          <div style={{
            fontFamily: art ? "Newsreader" : "Journal Sans",
            fontSize: art ? (title.length > 60 ? 53 : title.length > 43 ? 62 : 74) : titleSize(title),
            fontWeight: art ? 500 : 600, lineHeight: 1.05, letterSpacing: art ? -2 : 0, color: shareInk.title,
          }}>
            {title}
          </div>
        </div>
        {art && (
          // ImageResponse consumes the embedded image directly.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" width={360} height={328} />
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <span style={{ fontSize: 22, letterSpacing: 2, color: shareInk.muted }}>skinoversteel.com</span>
        <div style={{ flex: 1, height: 1, backgroundColor: shareInk.skin, opacity: 0.4 }} />
        <ShareSignal />
      </div>
    </div>,
    { ...size, fonts },
  );
}

// Only local, curated assets reach the renderer. Crop panoramic photographs
// before embedding so the social card never needs to load a remote image.
export async function coverCard(props: CardProps, frame: CoverArt, plate?: string) {
  const file = join(process.cwd(), "public/editorial", (plate ?? frame) + ".webp");
  const source = sharp(file);
  const { width, height } = await source.metadata();
  // Horizontal focal points for a portrait-sized crop of each panorama.
  const focalPoints: Record<string, number> = {
    sleep: .68, rain: .79, running: .41, conversation: .59, walls: .74, flow: .16,
  };
  const focus = focalPoints[plate ?? frame] ?? .5;
  const cropWidth = Math.min(width, Math.round(height * 360 / 328));
  const left = Math.max(0, Math.min(width - cropWidth, Math.round(width * focus - cropWidth / 2)));
  const jpeg = await source.extract({ left, top: 0, width: cropWidth, height })
    .resize(720, 656).jpeg({ quality: 90 }).toBuffer();
  return card({ ...props, art: "data:image/jpeg;base64," + jpeg.toString("base64") });
}

export function articleOg(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  return a ? coverCard(a, frames[slug] ?? "linen", plates[slug]?.[0])
    : card({ section: "Skin Over Steel", title: "Men's health, evidence-graded" });
}

export function articleAlt(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  return a ? `${a.title} · Skin Over Steel` : "Skin Over Steel";
}

export function toolOg(slug: string) {
  const t = tools.find((x) => x.slug === slug);
  if (!t) return card({ section: "Skin Over Steel", title: "Men's health, evidence-graded", label: "Tool" });
  const art = toolCovers[slug] ?? "clinical-signal";
  return coverCard({ section: t.kind, title: t.title, label: "Tool" }, art);
}

export function toolAlt(slug: string) {
  const t = tools.find((x) => x.slug === slug);
  return t ? `${t.title} · Skin Over Steel` : "Skin Over Steel";
}

/**
 * Leaderboard card for /map/rankings: the top metros by Metabolic
 * Infrastructure Index, so a shared link unfurls as the ranking itself. Each
 * row uses the same cyan band opacity the map legend paints, so the card is
 * recognisably the map. Infrastructure, never people — matches the page copy.
 */
export function rankingsOg() {
  const top = [...METROS].sort((a, b) => b.mii_us - a.mii_us || b.total - a.total).slice(0, 6);
  const max = top[0]?.mii_us || 100;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: shareInk.ground,
          fontFamily: "Journal Sans",
        }}
      >
        <RecorderGrid />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ShareBrand />
          {pill("Metros ranked", shareInk.signal)}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 20, letterSpacing: 6, textTransform: "uppercase", color: shareInk.muted, marginBottom: 14 }}>
            Metabolic Infrastructure Index
          </div>
          <div style={{ fontFamily: "Journal Sans", fontSize: 48, fontWeight: 600, lineHeight: 1.05, color: shareInk.title, marginBottom: 26 }}>
            Where the access actually is
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {top.map((m, i) => (
              <div key={m.slug} style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
                <span style={{ width: 44, fontSize: 24, fontWeight: 700, color: i === 0 ? shareInk.signal : shareInk.muted }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ width: 360, fontSize: 28, color: shareInk.title }}>{m.name}</span>
                <div style={{ display: "flex", alignItems: "center", width: 320 }}>
                  <div style={{ display: "flex", width: Math.round((m.mii_us / max) * 260), height: 18, borderRadius: 0, backgroundColor: shareInk.signal, opacity: Math.max(miiOpacity(m.mii_us), 0.35) }} />
                  <span style={{ marginLeft: 14, fontSize: 24, fontWeight: 600, color: shareInk.title }}>{m.mii_us}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 20, letterSpacing: 2, color: shareInk.muted }}>skinoversteel.com/map · infrastructure, not people</span>
          <ShareSignal />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

export function rankingsAlt() {
  return "US metros ranked by the Metabolic Infrastructure Index · Skin Over Steel";
}
