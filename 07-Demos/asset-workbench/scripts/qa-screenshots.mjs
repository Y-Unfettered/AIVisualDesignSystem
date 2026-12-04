// AI署名: 豆包 | 2026-12-02 | 浏览器视觉验收：截图 + 控制台错误收集
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(".qa");
fs.mkdirSync(OUT, { recursive: true });

const CASES = [
  { name: "all-desktop", hash: "#/all", width: 1440, height: 900 },
  { name: "all-narrow", hash: "#/all", width: 390, height: 844 },
  { name: "motion-desktop", hash: "#/motion", width: 1440, height: 900 },
  { name: "gallery-motion", hash: "#/gallery/motion.chapter-bar", width: 1440, height: 900 },
  { name: "component-desktop", hash: "#/component", width: 1440, height: 900 },
  { name: "gallery-component", hash: "#/gallery/component.ai-chat-dialog", width: 1440, height: 900 },
  { name: "gallery-component-narrow", hash: "#/gallery/component.ai-chat-dialog", width: 390, height: 844 },
  { name: "library", hash: "#/library", width: 1440, height: 900 },
  { name: "styles", hash: "#/styles", width: 1440, height: 900 },
];

const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });

const report = [];

for (const item of CASES) {
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 220));
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${String(error.message).slice(0, 200)}`));
  await page.setViewport({ width: item.width, height: item.height, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/${item.hash}`, { waitUntil: "networkidle0", timeout: 30000 });
  await new Promise((resolve) => setTimeout(resolve, 1600));
  await page.screenshot({ path: path.join(OUT, `${item.name}.png`), fullPage: false });
  report.push({ case: item.name, errors });
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, "console-report.json"), JSON.stringify(report, null, 2), "utf8");
for (const item of report) {
  console.log(`\n=== ${item.case} ===`);
  console.log(item.errors.length ? item.errors.join("\n") : "no console errors");
}
