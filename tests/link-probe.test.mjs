import test from "node:test";
import assert from "node:assert/strict";
import { createLinkProbe } from "../scripts/link-probe.mjs";

const source = "https://source.example/article";
function simulate(...codes) {
  const methods = [];
  const probe = createLinkProbe(async (_, {method}) => {
    methods.push(method);
    const code = codes.shift();
    if (!code) throw new Error("Offline");
    return new Response(null, {status:code});
  });
  return {probe, methods};
}

test("a rejected HEAD is checked with GET before reporting a missing source", async () => {
  const {probe, methods} = simulate(404, 200, 405, 410, 404, 404);
  assert.equal((await probe(source)).result, "verified");
  assert.deepEqual(await probe(source), {result:"missing", reason:410});
  assert.deepEqual(await probe(source), {result:"missing", reason:404});
  assert.deepEqual(methods, ["HEAD", "GET", "HEAD", "GET", "HEAD", "GET"]);
});

test("rate limits pause only that origin for this audit", async () => {
  for (const codes of [[429], [403, 429]]) {
    const {probe, methods} = simulate(...codes, 200);
    assert.deepEqual(await probe(source), {result:"unverified", reason:429});
    assert.deepEqual(await probe(source + "-2"), {result:"unverified", reason:"rate-limited origin"});
    assert.equal((await probe("https://another.example/")).result, "verified");
    assert.equal(methods.length, codes.length + 1);
  }
});

test("a timeout or temporary outage never marks a source missing", async () => {
  const {probe} = simulate(0, 0, 404, 503);
  assert.deepEqual(await probe(source), {result:"unverified", reason:"network"});
  assert.deepEqual(await probe(source), {result:"unverified", reason:503});
});

test("transformed and empty responses require confirmation before counting a link", async () => {
  const {probe, methods} = simulate(203, 203, 204, 204, 203, 200);
  assert.deepEqual(await probe(source), {result:"unverified", reason:203});
  assert.deepEqual(await probe(source), {result:"unverified", reason:204});
  assert.equal((await probe(source)).result, "verified");
  assert.deepEqual(methods, ["HEAD", "GET", "HEAD", "GET", "HEAD", "GET"]);
});
