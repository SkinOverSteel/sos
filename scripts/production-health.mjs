const BLOCKED = "Monitor blocked (HTTP 403)";
const CHALLENGE = "Cloudflare challenge";

/** Cloudflare asked this browser to prove it is human, so the app was never reached. */
export const isChallenge = result => result.startsWith(BLOCKED + " · " + CHALLENGE);

// A rejected monitor can't tell us whether the application is healthy.
// Never log cookies, challenge bodies or the visitor's network address.
export async function checkHealth(response, sha, local = false) {
  if (!response) return "No health response";
  if (response.status() === 403) {
    const headers = response.headers();
    const edge = headers["cf-mitigated"] === "challenge" ? CHALLENGE : "access denied";
    const ids = ["cf-ray","x-vercel-id"]
      .filter(key => /^[a-zA-Z0-9:-]{1,96}$/.test(headers[key] ?? ""))
      .map(key => key + "=" + headers[key]);
    return [BLOCKED,edge,...ids,"See docs/design/reliability.md"].join(" · ");
  }
  if (response.status() !== 200) return "HTTP " + response.status();
  const health = await response.json().catch(() => null);
  if (!health) return "Health response was not JSON";
  if (health.status !== "ok" || health.service !== "skinoversteel") return "Unexpected service or status";
  if (!(local && health.commit === "local") && (typeof health.commit !== "string" || !/^[a-f0-9]{7}$/.test(health.commit))) {
    return "Missing or invalid deployment commit";
  }
  if (sha && health.commit !== sha) {
    const actual = /^[a-f0-9]{7}$/.test(health.commit) ? health.commit : "unknown";
    return "Expected " + sha + ", serving " + actual;
  }
  return "ready";
}
