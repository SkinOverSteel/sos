// Rate limits apply to more than one document. Keep this state per audit
// so a subsequent run can check the origin again.
export function createLinkProbe(request = fetch) {
  const throttled = new Set();

  async function status(url, method) {
    try {
      const response = await request(url, {
        method,
        signal: AbortSignal.timeout(10000),
        headers: { "User-Agent": "SkinOverSteel-LinkCheck/1.0 (+https://skinoversteel.com/about)" },
      });
      await response.body?.cancel();
      return response.status;
    } catch {
      return 0;
    }
  }

  return async function probe(url) {
    const origin = new URL(url).origin;
    if (throttled.has(origin)) return { result: "unverified", reason: "rate-limited origin" };
    let code = await status(url, "HEAD");
    // Some scholarly hosts return a cookie challenge with HTTP 203.
    // Empty or transformed responses cannot confirm access to a citation.
    if (code !== 429 && code !== 200) code = await status(url, "GET");
    if (code === 429) throttled.add(origin);
    if (code === 404 || code === 410) return { result: "missing", reason: code };
    if (code !== 200) return { result: "unverified", reason: code || "network" };
    return { result: "verified" };
  };
}
