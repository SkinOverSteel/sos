import { METROS } from "@/lib/nearme";

// City scores describe a different geography. Use the same national
// metro score and listing boundary as /map, including multistate metros.
export const metroRows = METROS.map(({ slug, name, states, total, mii_us }) => {
  if (!Number.isInteger(mii_us) || mii_us < 0 || mii_us > 100) {
    throw new Error(`Invalid national MII for ${slug}`);
  }
  return { slug, name, states, total, mii: mii_us };
});
