import test from "node:test";
import assert from "node:assert/strict";
import { checkHealth } from "../scripts/production-health.mjs";

test("a denied monitor reports safe request IDs and never accepts a challenge", async () => {
  const denied = {status:()=>403, headers:()=>({
    "cf-ray":"abc-123", "x-vercel-id":"bad value", "cf-mitigated":"challenge", "set-cookie":"secret",
  })};
  assert.equal(await checkHealth(denied), "Monitor blocked (HTTP 403) · Cloudflare challenge · cf-ray=abc-123 · See docs/design/reliability.md");
});

test("a release requires the correct service and expected commit", async () => {
  const response = json => ({status:()=>200,ok:()=>true,json:async()=>json});
  const health = {status:"ok",service:"skinoversteel",commit:"123abcd"};
  assert.equal(await checkHealth(response(health),health.commit),"ready");
  assert.match(await checkHealth(response(health),"1234567"),/serving 123abcd/);
  assert.match(await checkHealth(response({...health,status:"down"})),/Unexpected/);
});

test("manual production checks require an identifiable deploy and a direct 200", async () => {
  const response = (commit, code = 200) => ({
    status: () => code,
    json: async () => ({status:"ok", service:"skinoversteel", commit}),
  });
  for (const commit of [undefined, null, "local", "private", 1234567]) {
    assert.equal(await checkHealth(response(commit)), "Missing or invalid deployment commit");
  }
  assert.equal(await checkHealth(response("123abcd")), "ready");
  assert.equal(await checkHealth(response("local"), undefined, true), "ready");
  assert.equal(await checkHealth(response("123abcd", 203)), "HTTP 203");
});
