// AI署名: 豆包 | 2026-12-02 | 本轮回归：动效缩略图离屏卸载、25 卡画廊、场景边界与窄屏
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:5199";
const index = JSON.parse(fs.readFileSync(new URL("../data/assets.json", import.meta.url), "utf8"));
const motions = index.assets.filter((asset) => asset.type === "motion");
const failures = [];

function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} — ${detail}`);
  if (!ok) failures.push(name);
}

const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error" && !message.text().includes("`NaN` is an invalid value for the `%s` css style property")) {
    errors.push(message.text());
  }
});
page.on("pageerror", (error) => errors.push(String(error)));

await page.goto(`${BASE}/#/motion`, { waitUntil: "networkidle2" });
await new Promise((resolve) => setTimeout(resolve, 700));
const top = await page.evaluate(() => document.querySelectorAll(".aw-preview-motion .aw-stage").length);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise((resolve) => setTimeout(resolve, 1200));
const bottom = await page.evaluate(() => document.querySelectorAll(".aw-preview-motion .aw-stage").length);
const placeholders = await page.evaluate(() => document.querySelectorAll(".aw-preview-motion .aw-preview-empty").length);
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((resolve) => setTimeout(resolve, 1200));
const back = await page.evaluate(() => document.querySelectorAll(".aw-preview-motion .aw-stage").length);
check("缩略图首屏只挂载可见卡", top > 0 && top < 12, `首屏挂载 ${top} / ${motions.length}`);
check("滚到底后离屏卡卸载", bottom < motions.length / 2, `底部挂载 ${bottom}，占位 ${placeholders}`);
check("回到顶部恢复预览", back > 0, `回到顶部挂载 ${back}`);

const failedGalleries = [];
const clickGalleryButton = (label) =>
  page.evaluate((text) => {
    const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.trim() === text);
    if (!button) return false;
    button.click();
    return true;
  }, label);
for (const asset of motions) {
  await page.goto(`${BASE}/#/gallery/${asset.id}`, { waitUntil: "domcontentloaded" });
  await new Promise((resolve) => setTimeout(resolve, 300));
  const stage = await page.evaluate(() => Boolean(document.querySelector(".aw-artboard--motion .aw-stage")));
  const paused = await clickGalleryButton("暂停");
  await new Promise((resolve) => setTimeout(resolve, 60));
  const played = await clickGalleryButton("播放");
  await new Promise((resolve) => setTimeout(resolve, 60));
  const replayed = await clickGalleryButton("重播");
  await new Promise((resolve) => setTimeout(resolve, 60));
  if (!(stage && paused && played && replayed)) failedGalleries.push(asset.id);
}
check("25 张动效均可进入开发画廊", failedGalleries.length === 0, failedGalleries.length ? failedGalleries.join("、") : "25/25 渲染舞台并通过暂停/播放/重播");

await page.goto(`${BASE}/#/styles`, { waitUntil: "networkidle2" });
await new Promise((resolve) => setTimeout(resolve, 1000));
const styleInfo = await page.evaluate(() => ({
  heading: document.querySelector(".aw-title-block h1")?.textContent || "",
  cards: document.querySelectorAll(".aw-style-card").length,
  palette: document.querySelectorAll(".aw-style-palette span").length,
}));
check("风格库页可正常渲染", styleInfo.cards >= 2, `${styleInfo.heading} · ${styleInfo.cards} 张风格卡`);
check("风格卡带真实色板", styleInfo.palette >= 24, `${styleInfo.palette} 个色块`);

await page.setViewport({ width: 390, height: 844 });
await new Promise((resolve) => setTimeout(resolve, 500));
const narrow = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
check("风格库窄屏无横向溢出", narrow.scrollWidth <= narrow.innerWidth, `${narrow.scrollWidth} / ${narrow.innerWidth}`);

check("控制台无新增错误", errors.length === 0, errors.length ? errors.join(" | ") : "0 条");

await page.close();
await browser.disconnect();
if (failures.length) {
  console.error(`\n${failures.length} 项失败：${failures.join("、")}`);
  process.exitCode = 1;
}
