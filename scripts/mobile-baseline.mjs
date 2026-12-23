// Cold browser contexts, production over the current network. No user input,
// telemetry or third-party services. These are lab samples, not field vitals.
import { chromium } from "@playwright/test";
const origin = process.env.LOCAL_SMOKE === "1" ? "http://localhost:3112" : "https://skinoversteel.com";
const browser = await chromium.launch();
const results = [];
try {
  for (let run = 1; run <= 3; run++) {
    for (const path of ["/api/health", "/", "/learn", "/tools", "/near-me"]) {
      const page = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, serviceWorkers: "block" });
      try {
        await page.route("**/*", route => {
          const request = route.request();
          const url = new URL(request.url());
          return url.origin === origin && request.method() === "GET" && !url.pathname.startsWith("/_vercel/")
            ? route.continue() : route.abort();
        });
        await page.addInitScript(() => {
          window.shifts = 0;
          new PerformanceObserver(list => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.shifts += e.value;
          }).observe({type:"layout-shift", buffered:true});
          new PerformanceObserver(list => {
            window.paint = list.getEntries().at(-1).startTime;
          }).observe({type:"largest-contentful-paint", buffered:true});
        });
        const response = await page.goto(origin + path, { timeout:30000 });
        if (response?.status() !== 200 || page.url() !== origin + path) throw Error("HTTP " + response?.status());
        let commit;
        if (path === "/api/health") {
          const health = await response.json();
          if (health.status !== "ok" || health.service !== "skinoversteel") throw Error("Unexpected service");
          commit = health.commit;
        } else {
          await page.waitForSelector("main h1", {timeout:6000});
          await page.waitForTimeout(1500);
        }
        const stats = await page.evaluate(() => ({
          ttfb: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
          lcp: window.paint ? Math.round(window.paint) : null,
          shiftSum: Number(window.shifts.toFixed(4)),
        }));
        results.push({run,path,status:200,commit,...stats});
      } catch (e) {
        results.push({run,path,error:e.message.split("\n")[0]});
        process.exitCode = 1;
      } finally { await page.close(); }
    }
  }
} finally {
  console.log(JSON.stringify({origin, date:new Date().toISOString(),results}, null, 2));
  await browser.close();
}
