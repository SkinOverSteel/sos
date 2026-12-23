import { afterEach, expect, it, vi } from "vitest";
import { parseStatePois, stateByCode } from "@/lib/nearme";
import { statePois } from "@/lib/nearme-server";

vi.mock("server-only", () => ({}));
vi.mock("node:fs", () => ({existsSync: () => false}));
vi.mock("@/lib/nearme-data", () => ({
  DATA_BASE: "https://registry.example",
  dataUrl: (file: string) => "https://registry.example/" + file,
}));

afterEach(() => vi.unstubAllGlobals());

const row = {id:"a", st:"DC", k:"trt", n:"Clinic", a:"", c:"Washington", z:"20001", s:"npi", cf:0.6, t:[], lat:38.9, lon:-77};

it("rejects bad state exports before rendering but preserves valid empty search results", () => {
  expect(parseStatePois([], "DC")).toEqual([]);
  for (const patch of [{lat:91}, {lon:-181}, {s:null}, {n:1}, {t:null}, {st:"MD"}]) {
    expect(() => parseStatePois([{...row, ...patch}], "DC")).toThrow("Invalid location data");
  }
});

it("shares a state request and retries after errors, malformed data and partial exports", async () => {
  const rows = Array.from({length: stateByCode("DC")!.total}, (_, i) => ({...row, id:String(i)}));
  const fetcher = vi.fn()
    .mockResolvedValueOnce(new Response(null,{status:503}))
    .mockResolvedValueOnce(Response.json({error:"invalid"}))
    .mockResolvedValueOnce(Response.json([row]))
    .mockResolvedValueOnce(Response.json(rows));
  vi.stubGlobal("fetch", fetcher);
  const first = statePois("dc");
  expect(statePois("DC")).toBe(first);
  await expect(first).rejects.toThrow("HTTP 503");
  await expect(statePois("DC")).rejects.toThrow("Invalid location data");
  await expect(statePois("DC")).rejects.toThrow("counts differ");
  await expect(statePois("DC")).resolves.toHaveLength(rows.length);
  await expect(statePois("DC")).resolves.toHaveLength(rows.length);
  expect(fetcher).toHaveBeenCalledTimes(4);
});
