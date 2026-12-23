import { afterEach, expect, it, vi } from "vitest";
import { fetchZip, parseStatePois, stateByCode } from "@/lib/nearme";
import { poisInCity, statePois } from "@/lib/nearme-server";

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

it("evicts a state file when the total is correct but the city's count changed", async () => {
  const city = {state:"WY", city:"Cheyenne", slug:"cheyenne", counts:{trt:1}, pages:[], total:1, mii:50};
  const rows = Array.from({length:stateByCode("WY")!.total}, (_,i) =>
    ({...row, id:String(i), st:"WY", c:"Casper"}));
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(rows));
  rows[0].c = city.city;
  fetcher.mockResolvedValueOnce(Response.json(rows));
  vi.stubGlobal("fetch", fetcher);
  await expect(poisInCity(city, "trt")).rejects.toThrow("City file and summary counts differ");
  await expect(poisInCity(city, "trt")).resolves.toEqual([rows[0]]);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("rejects malformed ZIP records and never truncates an invalid ZIP into a real one", async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(Response.json({"02108":[91, -71,"Boston","MA"]}))
    .mockResolvedValueOnce(Response.json({"02108":[42, -71,"Boston","XX"]}))
    .mockResolvedValueOnce(Response.json({"02108":[42, -71,"Boston","MA"]}));
  vi.stubGlobal("fetch", fetcher);
  await expect(fetchZip("021080")).resolves.toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
  await expect(fetchZip("02108")).rejects.toThrow("Invalid ZIP record");
  await expect(fetchZip("02108")).rejects.toThrow("Invalid ZIP record");
  await expect(fetchZip("02108")).resolves.toMatchObject({zip:"02108", city:"Boston",state:"MA"});
});
