// AI署名: 豆包 | 2026-12-03 | UI 动效逐条截图与报错采集（真实时间等待，模拟用户首屏观感）
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = process.env.QA_BASE || "http://127.0.0.1:5199";
const IDS = [
  "ui-shiny-text",
  "ui-split-text",
  "ui-blur-text",
  "ui-rotating-text",
  "ui-decrypted-text",
  "ui-glitch-heading",
  "ui-flip-words",
  "ui-text-generate",
  "ui-typewriter-terminal",
  "ui-aurora",
  "ui-spotlight",
  "ui-beams",
  "ui-meteors",
  "ui-dot-grid",
  "ui-data-rain",
  "ui-spotlight-card",
  "ui-star-border",
  "ui-glare-hover",
  "ui-magnet",
  "ui-moving-border",
  "ui-tilt-card",
  "ui-card-hover-group",
  "ui-hard-offset-button",
  "ui-infinite-cards",
  "ui-logo-loop",
  "ui-animated-list",
  "ui-dock",
  "ui-ticker-marquee",
];

const edgeCandidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];

async function findEdge() {
  for (const candidate of edgeCandidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {}
  }
  throw new Error("找不到 Edge 可执行文件");
}

async function main() {
  const executablePath = await findEdge();
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--no-proxy-server",
      "--proxy-bypass-list=<-loopback>",
      "--host-resolver-rules=MAP localhost 127.0.0.1",
    ],
    defaultViewport: { width: 1600, height: 1000 },
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));

  await fs.mkdir(path.join(process.cwd(), ".qa"), { recursive: true });
  const results = [];

  for (const id of IDS) {
    const before = errors.length;
    await page
      .goto(`${BASE}/#/gallery/motion.${id}`, { waitUntil: "domcontentloaded", timeout: 90000 })
      .catch(() => {});
    await page.waitForSelector(".uim-stage, .aw-stage-missing", { timeout: 45000 }).catch(() => {});
    await new Promise((resolve) => setTimeout(resolve, 2600));
    const state = await page.evaluate(() => ({
      missing: Boolean(document.querySelector(".aw-stage-missing")),
      stage: Boolean(document.querySelector(".uim-stage")),
      title: document.querySelector(".uim-title")?.textContent?.trim() || document.title,
      overflow: (() => {
        const stage = document.querySelector(".uim-stage");
        if (!stage) return 0;
        return Array.from(stage.querySelectorAll("*")).filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && (rect.right > window.innerWidth + 2 || rect.left < -2);
        }).length;
      })(),
    }));
    await page.screenshot({ path: path.join(process.cwd(), ".qa", `uim-${id}.png`) });
    results.push({ id, ...state, newErrors: errors.length - before });
    console.log(`${state.missing || !state.stage ? "FAIL" : "OK  "} ${id.padEnd(24)} overflow=${state.overflow} errors=${errors.length - before}`);
  }

  await fs.writeFile(path.join(process.cwd(), ".qa", "ui-motion-report.json"), JSON.stringify({ results, errors }, null, 2), "utf8");
  await browser.close();

  const bad = results.filter((item) => item.missing || !item.stage || item.newErrors > 0);
  console.log(`\n检查 ${results.length} 条，异常 ${bad.length} 条。`);
  if (errors.length) console.log("控制台错误：" + errors.slice(0, 5).join("\n"));
  if (bad.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
