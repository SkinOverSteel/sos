import { cellToBoundary } from "h3-js";
import { projectPoint, type Projection } from "./view";

export type CompactLayer = { rows: (number | string)[][] };
export type DecodeRequest = Projection & { layer: CompactLayer; national: boolean };

export function decode({ layer, national, ...projection }: DecodeRequest) {
  return layer.rows.flatMap(r => {
    const score = Number(r[national ? 2 : 1]);
    if (score < 5) return [];
    const h3 = String(r[0]);
    const ring = cellToBoundary(h3, true);
    const points = ring.map(([lon, lat]) => projectPoint(projection, lon, lat));
    const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + "Z";
    // Keyboard navigation uses the first vertex. Leave the full ring in the worker.
    const [x, y] = points[0];
    return [{
      d, x, y, score, h3, trt: Number(r[3]), glp1: Number(r[4]),
      pharmacy: Number(r[5]), gym: Number(r[6]), n: Number(r[7]), registry: !r[8],
    }];
  });
}

export type HexPath = ReturnType<typeof decode>[number];
