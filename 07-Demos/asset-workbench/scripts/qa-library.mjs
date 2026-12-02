// AI署名: 豆包 | 2026-12-02 | 素材库端到端验收：扫描、登记、元数据、检索、缺失、移出索引
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(process.cwd(), ".qa");
const FILE = path.resolve(process.cwd(), "../../08-Assets/personal/_qa-test.png");
const results = [];
const ok = (label, detail = "") => results.push({ label, pass: true, detail });
const fail = (label, detail = "") => results.push({ label, pass: false, detail });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const clickText = (page, selector, text) =>
  page.evaluate((sel, label) => {
    const el = [...document.querySelectorAll(sel)].find((node) => node.textContent.includes(label));
    if (!el) throw new Error(`找不到「${label}」`);
    el.click();
  }, selector, text);

const main = async () => {
  await fs.mkdir(OUT, { recursive: true });
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: { width: 1440, height: 900 } });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("dialog", (d) => d.accept());

  await page.goto(`${BASE}/#/library`, { waitUntil: "networkidle2" });
  await clickText(page, "button", "扫描素材目录");
  await page.waitForSelector(".aw-modal .aw-scan-row", { timeout: 10000 });
  const rows = await page.evaluate(() => [...document.querySelectorAll(".aw-scan-row")].map((r) => r.innerText.replace(/\s+/g, " ").trim()));
  rows.some((r) => r.includes("_qa-test.png") && r.includes("200×120")) ? ok("扫描识别尺寸", rows.join(" | ")) : fail("扫描识别尺寸", rows.join(" | "));
  await page.screenshot({ path: path.join(OUT, "library-scan.png") });
  await clickText(page, ".aw-modal button", "登记选中");
  await wait(900);

  const card = await page.evaluate(() => document.querySelector(".aw-media-card")?.innerText.replace(/\s+/g, " "));
  const thumb = await page.evaluate(() => {
    const img = document.querySelector(".aw-media-card img");
    return img ? { src: img.getAttribute("src"), complete: img.complete, w: img.naturalWidth, h: img.naturalHeight } : null;
  });
  card && card.includes("200×120") ? ok("登记后显示技术信息", card.slice(0, 120)) : fail("登记后技术信息", String(card));
  thumb && thumb.w === 200 && thumb.h === 120 ? ok("缩略图可加载", `${thumb.w}×${thumb.h}`) : fail("缩略图加载", JSON.stringify(thumb));

  await clickText(page, ".aw-media-card button", "编辑元数据");
  await page.waitForSelector(".aw-modal");
  await page.evaluate(() => {
    const fields = [...document.querySelectorAll(".aw-modal .aw-field")];
    const set = (label, value, tag = "input") => {
      const f = fields.find((el) => el.querySelector(".aw-field-head")?.textContent.includes(label));
      const input = f.querySelector(tag);
      const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("显示名称", "QA 蓝色封面");
    set("标签", "测试，封面");
    set("简述", "验收用纯色封面图", "textarea");
  });
  await clickText(page, ".aw-modal button", "保存元数据");
  await wait(800);
  await page.type(".aw-search", "封面");
  await wait(400);
  const hits = await page.evaluate(() => document.querySelectorAll(".aw-media-card").length);
  hits === 1 ? ok("元数据可检索", `命中 ${hits}`) : fail("元数据检索", String(hits));
  await page.screenshot({ path: path.join(OUT, "library-card.png") });
  await page.evaluate(() => { const s = document.querySelector(".aw-search"); s.value = ""; s.dispatchEvent(new Event("input", { bubbles: true })); });

  await fs.rename(FILE, `${FILE}.bak`);
  await page.reload({ waitUntil: "networkidle2" });
  await wait(600);
  const missing = await page.evaluate(() => ({ count: document.querySelectorAll(".aw-media-card.is-missing").length, text: document.querySelector(".aw-preview-missing")?.innerText.replace(/\s+/g, " ") }));
  missing.count === 1 ? ok("文件缺失明确提示", missing.text) : fail("文件缺失提示", JSON.stringify(missing));
  await page.screenshot({ path: path.join(OUT, "library-missing.png") });
  await fs.rename(`${FILE}.bak`, FILE);

  await clickText(page, ".aw-media-card button", "移出索引");
  await wait(800);
  const left = await page.evaluate(() => document.querySelectorAll(".aw-media-card").length);
  const files = await fs.readdir(path.dirname(FILE));
  left === 0 && files.includes("_qa-test.png") ? ok("移出索引不删原文件", `卡片 ${left}，文件仍在`) : fail("移出索引", `卡片 ${left}，文件 ${files.join(",")}`);

  errors.length ? fail("控制台无错误", errors.slice(0, 3).join(" | ")) : ok("控制台无错误");
  await page.close();
  browser.disconnect();
  await fs.writeFile(path.join(OUT, "library-report.json"), JSON.stringify(results, null, 2), "utf8");
  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
};

main().catch((err) => { console.error(err); process.exit(1); });
