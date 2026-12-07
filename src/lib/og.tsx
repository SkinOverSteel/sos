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
 * before anyone clicks. Mirrors opengraph-image.tsx (steel plate, copper glow,
 * Morse SOS signature); tokens are inlined because ImageResponse can't read CSS.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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

function card(kicker: string, title: string, label: string, color: string, grade?: Grade) {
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
          backgroundImage: `radial-gradient(900px 520px at 15% -10%, rgba(92,200,224,0.10), rgba(9,10,12,0) 60%)`,
        }}
      >
        {/* header: wordmark + grade/tool pill */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 30, fontWeight: 800 }}>
            <span style={{ color: shareInk.skin, fontStyle: "italic" }}>Skin</span>
            <span style={{ color: shareInk.title, marginLeft: 12, letterSpacing: 1 }}>OVER STEEL</span>
          </div>
          {pill(label, color, grade)}
        </div>

        {/* middle: section kicker + the page title (hero) */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: shareInk.muted, marginBottom: 22 }}>
            {kicker}
          </div>
          <div style={{ fontSize: titleSize(title), fontWeight: 800, lineHeight: 1.05, color: shareInk.title, maxWidth: 1010 }}>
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
    { ...size },
  );
}

export function articleOg(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return card("Skin Over Steel", "Men's health, evidence-graded", "Guide", shareInk.signal);
  const g = evidence[a.grade];
  return card(a.section, a.title, g.label, g.ink, a.grade);
}

export function articleAlt(slug: string) {
  const a = articles.find((x) => x.slug === slug);
  return a ? `${a.title} · Skin Over Steel` : "Skin Over Steel";
}

/** A standalone page that is neither an article nor a tool (e.g. /labs). */
export function pageOg(kicker: string, title: string, label: string, grade?: Grade) {
  return card(kicker, title, label, grade ? evidence[grade].ink : shareInk.signal, grade);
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
          backgroundImage: `radial-gradient(900px 520px at 15% -10%, rgba(92,200,224,0.10), rgba(9,10,12,0) 60%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 30, fontWeight: 800 }}>
            <span style={{ color: shareInk.skin, fontStyle: "italic" }}>Skin</span>
            <span style={{ color: shareInk.title, marginLeft: 12, letterSpacing: 1 }}>OVER STEEL</span>
          </div>
          {pill("Metros ranked", shareInk.signal)}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 20, letterSpacing: 6, textTransform: "uppercase", color: shareInk.muted, marginBottom: 14 }}>
            Metabolic Infrastructure Index
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.05, color: shareInk.title, marginBottom: 26 }}>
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
    { ...size },
  );
}

export function rankingsAlt() {
  return "US metros ranked by the Metabolic Infrastructure Index · Skin Over Steel";
}
