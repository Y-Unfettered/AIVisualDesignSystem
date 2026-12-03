// AI署名: 豆包 | 2026-12-03 | 回归：进出开发画廊、切换视图时保留列表滚动位置
import puppeteer from "puppeteer-core";
import { fileURLToPath } from "node:url";

const BASE = "http://127.0.0.1:5199";
const SHOT = fileURLToPath(new URL("../.qa/scroll-restore.png", import.meta.url));
const failures = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name} — ${detail}`);
  if (!ok) failures.push(name);
}

const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222" });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const errors = [];
page.on("console", (message) => {
  const text = message.text();
  if (message.type() === "error" && !text.includes("`NaN` is an invalid value")) errors.push(text);
});
page.on("pageerror", (error) => errors.push(String(error)));

const scrollTo = async (top) => {
  await page.evaluate((y) => window.scrollTo(0, y), top);
  await wait(350);
  return page.evaluate(() => Math.round(window.scrollY));
};

const snapshot = () =>
  page.evaluate(() => ({
    hash: window.location.hash,
    y: Math.round(window.scrollY),
    gallery: Boolean(document.querySelector(".aw-gallery")),
    locked: document.documentElement.classList.contains("aw-gallery-open"),
    maxY: Math.round(document.documentElement.scrollHeight - window.innerHeight),
  }));

// 滚到离 nearY 最近的「开发画廊」卡片所在位置，并点击该卡入口（返回点击前的滚动值）
const openGalleryNear = async (nearY) => {
  const found = await page.evaluate((near) => {
    const rows = [...document.querySelectorAll(".aw-card")]
      .map((card) => {
        const button = [...card.querySelectorAll("button")].find((item) => item.textContent?.trim() === "开发画廊");
        if (!button) return null;
        return { top: card.getBoundingClientRect().top + window.scrollY };
      })
      .filter(Boolean);
    if (!rows.length) return false;
    const target = rows.reduce((best, item) => (Math.abs(item.top - near) < Math.abs(best.top - near) ? item : best), rows[0]);
    window.scrollTo(0, Math.max(0, target.top - 120));
    return true;
  }, nearY);
  if (!found) return null;
  await wait(450);
  // 先记位置再点击：点击会立刻切路由，之后的 scrollY 已经不可信
  const before = await page.evaluate(() => Math.round(window.scrollY));
  const clicked = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".aw-card")]
      .map((card) => ({ card, box: card.getBoundingClientRect() }))
      .filter((item) => item.box.top >= 0 && item.box.top < window.innerHeight - 180)
      .sort((a, b) => a.box.top - b.box.top);
    for (const item of cards) {
      const button = [...item.card.querySelectorAll("button")].find((btn) => btn.textContent?.trim() === "开发画廊");
      if (button) {
        button.click();
        return true;
      }
    }
    return false;
  });
  return clicked ? before : null;
};

const clickBack = () =>
  page.evaluate(() => {
    const button = document.querySelector('.aw-gallery-head button[aria-label="返回资产列表"]');
    if (!button) return false;
    button.click();
    return true;
  });

const clickNav = (label) =>
  page.evaluate((text) => {
    const button = [...document.querySelectorAll(".aw-nav-item")].find((item) => item.textContent?.includes(text));
    if (!button) return false;
    button.click();
    return true;
  }, label);

const openPage = async (hash, width = 1440, height = 900) => {
  await page.setViewport({ width, height });
  // 带随机参数强制整页重载，否则只改 hash 不会重建应用状态
  await page.goto(`${BASE}/?t=${Date.now()}#/${hash}`, { waitUntil: "networkidle2", timeout: 60000 });
  await page.waitForSelector(".aw-card");
  await wait(400);
};

// 1. 全部资产：深处进画廊再返回
await openPage("all");
const before1 = await openGalleryNear(6000);
await wait(800);
const inGallery1 = await snapshot();
const backed1 = await clickBack();
await wait(900);
const after1 = await snapshot();
check(
  "全部资产深处进画廊，返回保留位置",
  Boolean(before1) && before1 > 3000 && backed1 && inGallery1.gallery && !after1.gallery && after1.hash === "#/all" && Math.abs(after1.y - before1) <= 2,
  `进入前 ${before1} → 返回后 ${after1.y}，hash=${after1.hash}`,
);
check("画廊打开时锁定页面滚动", inGallery1.locked && inGallery1.gallery, `aw-gallery-open=${inGallery1.locked}`);
check("画廊关闭后解除滚动锁", !after1.locked, `aw-gallery-open=${after1.locked}`);

// 2. 动效库：中段进画廊再返回
await openPage("motion");
const before2 = await openGalleryNear(2000);
await wait(800);
await clickBack();
await wait(900);
const after2 = await snapshot();
check(
  "动效库进画廊返回保留位置",
  Boolean(before2) && before2 > 1200 && after2.hash === "#/motion" && Math.abs(after2.y - before2) <= 2,
  `进入前 ${before2} → 返回后 ${after2.y}，hash=${after2.hash}`,
);

// 3. 侧边栏 A→B→A 各自记住位置
await openPage("all");
const allY = await scrollTo(5000);
await clickNav("动效库");
await wait(900);
const motionTop = await snapshot();
const motionY = await scrollTo(1500);
await clickNav("全部资产");
await wait(900);
const backToAll = await snapshot();
await clickNav("动效库");
await wait(900);
const backToMotion = await snapshot();
check("未访问过的视图从顶部开始", motionTop.hash === "#/motion" && motionTop.y <= 2, `hash=${motionTop.hash}，y=${motionTop.y}`);
check("A→B→A 恢复 A 的位置", Math.abs(backToAll.y - allY) <= 2, `全部资产 ${allY} → ${backToAll.y}`);
check("A→B→A→B 恢复 B 的位置", Math.abs(backToMotion.y - motionY) <= 2, `动效库 ${motionY} → ${backToMotion.y}`);

// 4. 浏览器后退同样恢复
await openPage("all");
const before4 = await openGalleryNear(4000);
await wait(800);
await page.goBack();
await wait(1000);
const after4 = await snapshot();
check(
  "浏览器后退返回列表也保留位置",
  Boolean(before4) && after4.hash === "#/all" && Math.abs(after4.y - before4) <= 2,
  `进入前 ${before4} → 后退后 ${after4.y}，hash=${after4.hash}`,
);

// 5. 刷新仍从顶部开始
await page.reload({ waitUntil: "networkidle2" });
await wait(600);
const afterReload = await snapshot();
check("刷新后回到顶部", afterReload.y <= 2, `刷新后 y=${afterReload.y}`);

// 6. 窄屏（画廊在文档流内）同样保留位置
await openPage("all", 390, 844);
const before6 = await openGalleryNear(600);
await wait(800);
const narrowGallery = await snapshot();
await clickBack();
await wait(900);
const after6 = await snapshot();
check(
  "窄屏往返同样保留位置",
  Boolean(before6) && narrowGallery.gallery && after6.hash === "#/all" && Math.abs(after6.y - before6) <= 4,
  `进入前 ${before6} → 返回后 ${after6.y}`,
);

await openPage("all");
await scrollTo(5000);
await page.screenshot({ path: SHOT });
check("控制台无新增错误", errors.length === 0, errors.length ? errors.join(" | ") : "0 条");

await page.close();
await browser.disconnect();
if (failures.length) {
  console.error(`\n${failures.length} 项失败：${failures.join("、")}`);
  process.exitCode = 1;
} else {
  console.log("\n全部通过");
}
