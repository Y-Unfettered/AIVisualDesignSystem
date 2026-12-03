// AI署名: WorkBuddy | 2026-12-04 | 验收资产状态与来源规则调整
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(".qa");
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
const report = [];
const checks = [];
const check = (name, ok, detail = "") => {
  checks.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

async function open(hash, width = 1440, height = 900) {
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text().slice(0, 200));
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${String(error.message).slice(0, 200)}`));
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/${hash}`, { waitUntil: "domcontentloaded", timeout: 25000 }).catch(() => {});
  await page.waitForFunction(() => Boolean(document.querySelector(".aw-shell")), { timeout: 40000 });
  await new Promise((resolve) => setTimeout(resolve, 2500));
  return { page, errors };
}

{
  const { page, errors } = await open("#/all");
  const text = await page.evaluate(() => document.body.innerText);
  check("全部资产页无第三方受限字样", !text.includes("第三方受限"));
  check("全部资产页无使用限制字样", !text.includes("使用限制"));
  const statusOptions = await page.$$eval(".aw-filters .aw-filter-group:last-of-type option", (els) => els.map((el) => el.textContent.trim()));
  check("状态筛选只剩三项", statusOptions.join("/") === "全部/项目自有/草稿/已验收", statusOptions.join("/"));
  await page.screenshot({ path: path.join(OUT, "status-all-desktop.png") });
  report.push({ case: "all", errors });
  await page.close();
}

{
  const { page, errors } = await open("#/motion");
  const text = await page.evaluate(() => document.body.innerText);
  check("动效库说明含动态数量 56", text.includes("56 张动效"), text.match(/\d+ 张动效[^\n]*/)?.[0] || "未找到");
  check("动效库说明无第三方表述", !text.includes("第三方动效卡") && !text.includes("隔离目录"));
  await page.waitForFunction(() => document.querySelectorAll(".aw-card").length > 0, { timeout: 40000 });
  const cardInfo = await page.evaluate(() => {
    const names = [...document.querySelectorAll(".aw-card")].map((card) => card.querySelector(".aw-card-title")?.textContent.trim() || card.innerText.split("\n")[0]);
    const seen = {};
    for (const name of names) seen[name] = (seen[name] || 0) + 1;
    return { count: names.length, dups: Object.entries(seen).filter(([, n]) => n > 1) };
  });
  check("动效卡片无重复", cardInfo.dups.length === 0, `cards=${cardInfo.count} dups=${JSON.stringify(cardInfo.dups)}`);
  await page.screenshot({ path: path.join(OUT, "status-motion-desktop.png") });
  report.push({ case: "motion", errors });
  await page.close();
}

{
  const { page, errors } = await open("#/all");
  await page.waitForFunction(() => document.querySelectorAll(".aw-card").length > 0, { timeout: 40000 });
  await page.evaluate(() => {
    const button = [...document.querySelectorAll(".aw-card .aw-btn")].find((item) => item.textContent.trim() === "详情");
    if (button) button.click();
  });
  await page.waitForFunction(() => Boolean(document.querySelector(".aw-drawer")), { timeout: 15000 });
  const text = await page.evaluate(() => document.querySelector(".aw-drawer")?.innerText || "");
  check("详情有来源与版本区块", text.includes("来源与版本"));
  check("详情无使用限制区块", !text.includes("使用限制"));
  check("详情无第三方受限字样", !text.includes("第三方受限"));
  check("详情有资产标记按钮", text.includes("资产标记"));
  await page.screenshot({ path: path.join(OUT, "status-detail-desktop.png") });
  report.push({ case: "detail", errors });
  await page.close();
}

{
  const { page, errors } = await open("#/library");
  const text = await page.evaluate(() => document.body.innerText);
  check("素材库无授权状态字样", !text.includes("授权状态"));
  const hasStatusChip = await page.evaluate(() => Boolean(document.querySelector(".aw-media-foot .aw-chip-status")));
  check("素材卡片显示状态 chip", hasStatusChip);
  await page.screenshot({ path: path.join(OUT, "status-library-desktop.png") });
  report.push({ case: "library", errors });
  await page.close();
}

for (const item of report) {
  console.log(`${item.case} console errors: ${item.errors.length ? item.errors.join(" | ") : "none"}`);
}
fs.writeFileSync(path.join(OUT, "status-source-report.json"), JSON.stringify({ checks, report }, null, 2), "utf8");
await browser.disconnect();
if (checks.some((item) => !item.ok)) process.exitCode = 1;
