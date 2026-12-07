import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shareInk } from "@/assets/brand/share-palette";
import { ImageResponse } from "next/og";
import { evidence, type Grade } from "@/assets/brand/signals";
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
 * before anyone clicks. Literal Journal inks and local fonts render on the server.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontsDir = join(process.cwd(), "src/assets/brand/share-fonts");
const fonts = [
  { name: "Journal Serif", data: readFileSync(join(fontsDir, "serif.ttf")), weight: 500 as const },
  { name: "Journal Sans", data: readFileSync(join(fontsDir, "sans.ttf")), weight: 600 as const },
];
const tile = "data:image/png;base64," + readFileSync(join(process.cwd(), "public/icon-192.png")).toString("base64");

function ShareBrand() {
  return <div style={{ display: "flex", alignItems: "center", gap: 16, color: shareInk.title, fontSize: 32 }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={tile} width={56} height={56} alt="" />SKIN OVER STEEL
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
        borderRadius: 3,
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

export function card(kicker: string, title: string, label: string, color: string, grade?: Grade) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 76,
          backgroundColor: shareInk.ground,
          fontFamily: "Journal Sans",
        }}
      >
        {/* header: wordmark + grade/tool pill */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ShareBrand />
          {pill(label, color, grade)}
        </div>

        {/* middle: section kicker + the page title (hero) */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ borderTop: "1px solid #cbc9c0", paddingTop: 20, fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: shareInk.muted, marginBottom: 22 }}>
            {kicker}
          </div>
          <div style={{ fontFamily: "Journal Serif", fontSize: titleSize(title), fontWeight: 500, lineHeight: 1.05, color: shareInk.title, maxWidth: 1010 }}>
            {title}
          </div>
        </div>

        {/* footer: domain + Morse SOS ( ··· ––– ··· ) signature */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 22, letterSpacing: 2, color: shareInk.muted }}>skinoversteel.com</span>
          <ShareSignal />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

export function articleOg(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return card("Skin Over Steel", "Men's health, evidence-graded", "Guide", shareInk.signal);
  const g = evidence[a.grade];
  if (slug === "erectile-function-signal") {
    const vessel = readFileSync(join(process.cwd(), "public/editorial/vessel-engraving.svg"));
    return new ImageResponse(
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", backgroundColor: shareInk.ground, color: shareInk.title, fontFamily: "Journal Sans" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 60px", backgroundColor: "#20282b" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#f4efe6", fontFamily: "Journal Serif", fontSize: 40 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile} width={56} height={56} alt="" />Skin Over Steel
          </div>
          {pill(g.label, "#b4d2ca", a.grade)}
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 60px" }}>
          <div style={{ display: "flex", flexDirection: "column", width: 644 }}>
            <span style={{ color: shareInk.muted, textTransform: "uppercase", fontSize: 23, letterSpacing: 3 }}>{a.section}</span>
            <span style={{ marginTop: 22, fontFamily: "Journal Serif", fontSize: 66, lineHeight: 1.04 }}>{a.title}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;base64,${vessel.toString("base64")}`} width={430} height={301} alt="" />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "0 60px", padding: "24px 0 40px", borderTop: "1px solid #cbc9c0", color: shareInk.muted, fontSize: 23 }}>
          <span>skinoversteel.com</span><ShareSignal />
        </div>
      </div>,
      { ...size, fonts },
    );
  }
  return card(a.section, a.title, g.label, shareInk.signal, a.grade);
}

export function articleAlt(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  return a ? `${a.title} · Skin Over Steel` : "Skin Over Steel";
}

/** A standalone page that is neither an article nor a tool (e.g. /labs). */
export function pageOg(kicker: string, title: string, label: string, grade?: Grade) {
  return card(kicker, title, label, shareInk.signal, grade);
}

export function toolOg(slug: string) {
  const t = tools.find((x) => x.slug === slug);
  if (!t) return card("Skin Over Steel", "Men's health, evidence-graded", "Tool", shareInk.signal);
  return card(t.kind, t.title, "Tool", shareInk.signal);
}

export function toolAlt(slug: string) {
  const t = tools.find((x) => x.slug === slug);
  return t ? `${t.title} · Skin Over Steel` : "Skin Over Steel";
}

/**
 * Leaderboard card for /map/rankings: the top metros by Metabolic
 * Infrastructure Index, so a shared link unfurls as the ranking itself. Each
 * row uses the same copper band opacity the map legend paints, so the card is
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ShareBrand />
          {pill("Metros ranked", shareInk.signal)}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 20, letterSpacing: 6, textTransform: "uppercase", color: shareInk.muted, marginBottom: 14 }}>
            Metabolic Infrastructure Index
          </div>
          <div style={{ fontFamily: "Journal Serif", fontSize: 48, fontWeight: 500, lineHeight: 1.05, color: shareInk.title, marginBottom: 26 }}>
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
                  <div style={{ display: "flex", width: Math.round((m.mii_us / max) * 260), height: 18, borderRadius: 0, backgroundColor: shareInk.body, opacity: Math.max(miiOpacity(m.mii_us), 0.35) }} />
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
