// AI署名: 豆包 | 2026-12-02 | 逐卡检查 25 张第三方动效在画廊中可渲染
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = "http://127.0.0.1:5199";
const results = [];

const main = async () => {
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: { width: 1440, height: 900 } });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/#/motion`, { waitUntil: "networkidle2" });
  await page.waitForSelector(".aw-card");
  const ids = await fs.readdir(path.join(process.cwd(), "data/manifests/motion"));
  for (const file of ids.filter((f) => f.endsWith(".json")).sort()) {
    const id = file.replace(/\.json$/, "");
    await page.goto(`${BASE}/#/gallery/${id}`, { waitUntil: "domcontentloaded" });
    await new Promise((r) => setTimeout(r, 400));
    const state = await page.evaluate(() => ({
      missing: !!document.querySelector(".aw-stage-missing"),
      stage: !!document.querySelector(".aw-stage"),
      title: document.querySelector(".aw-gallery h1, .aw-gallery-title")?.textContent?.trim() || document.title,
    }));
    results.push({ id, ...state });
  }
  await page.close();
  browser.disconnect();
  const bad = results.filter((r) => r.missing || !r.stage);
  await fs.writeFile(path.join(process.cwd(), ".qa", "motion-all-report.json"), JSON.stringify(results, null, 2), "utf8");
  console.log(`检查 ${results.length} 张，异常 ${bad.length} 张`);
  bad.slice(0, 5).forEach((r) => console.log("FAIL", r.id));
  if (bad.length) process.exitCode = 1;
};

main().catch((err) => { console.error(err); process.exit(1); });
