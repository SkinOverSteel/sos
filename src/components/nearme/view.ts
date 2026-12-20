/** Map view types and the national bounding box, importable without pulling in the map itself. */
export type Bbox = { south: number; west: number; north: number; east: number };
export const US_VIEW: Bbox = { south: 24.0, west: -125.5, north: 49.8, east: -66.5 };

export type Projection = { bbox: Bbox; width: number; height: number };
/** Use the same projection for geography, focus markers and cell outlines. */
export function projectPoint({ bbox, width, height }: Projection, lon: number, lat: number): [number, number] {
  return [
    ((lon - bbox.west) / (bbox.east - bbox.west)) * width,
    ((bbox.north - lat) / (bbox.north - bbox.south)) * height,
  ];
}
