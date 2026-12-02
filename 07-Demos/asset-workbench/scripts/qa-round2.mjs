// AI署名: 豆包 | 2026-12-02 | 回归：画廊无空白滚动、素材文件选择器导入、元数据编辑
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(process.cwd(), ".qa");
const SOURCE = path.join(OUT, "motion-desktop.png");
const results = [];
const ok = (label, detail = "") => results.push({ label, pass: true, detail });
const fail = (label, detail = "") => results.push({ label, pass: false, detail });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222" });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("dialog", (d) => d.accept());
  await page.setViewport({ width: 1440, height: 900 });

  // 1. 画廊滚动高度
  await page.goto(`${BASE}/#/gallery/component.ai-chat-dialog`, { waitUntil: "networkidle2" });
  await wait(800);
  const size = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, vh: innerHeight }));
  size.doc <= size.vh + 2 ? ok("画廊无整页空白滚动", `doc ${size.doc} / vh ${size.vh}`) : fail("画廊整页高度", JSON.stringify(size));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await wait(300);
  await page.screenshot({ path: path.join(OUT, "round2-gallery-bottom.png") });

  // 2. 文件选择器导入
  await page.goto(`${BASE}/#/library`, { waitUntil: "networkidle2" });
  await page.evaluate(() => [...document.querySelectorAll(".aw-library-actions button")].find((b) => b.textContent.includes("导入文件")).click());
  await page.waitForSelector('.aw-modal input[type="file"]');
  const input = await page.$('.aw-modal input[type="file"]');
  await input.uploadFile(SOURCE);
  await wait(200);
  const pickedName = await page.evaluate(() => document.querySelector(".aw-file-pick-name")?.textContent?.trim());
  pickedName && pickedName.includes("motion-desktop.png") ? ok("选择器回显文件名", pickedName) : fail("选择器未回显", String(pickedName));
  await page.evaluate(() => {
    const fields = [...document.querySelectorAll(".aw-modal .aw-field")];
    const f = fields.find((el) => el.querySelector(".aw-field-head")?.textContent.includes("库内分类"));
    const el = f.querySelector("input");
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "qa-tmp");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.evaluate(() => [...document.querySelectorAll(".aw-modal button")].find((b) => b.textContent.includes("导入并登记")).click());
  await wait(1500);
  const card = await page.evaluate(() => ({ n: document.querySelectorAll(".aw-media-card").length, text: document.querySelector(".aw-media-card")?.innerText.replace(/\s+/g, " ") || "" }));
  card.n === 1 && card.text.includes("1440×900") ? ok("文件选择器导入成功", card.text.slice(0, 110)) : fail("选择器导入结果", JSON.stringify(card));
  await page.screenshot({ path: path.join(OUT, "round2-import.png") });

  // 3. 编辑元数据
  await page.evaluate(() => [...document.querySelectorAll(".aw-media-card button")].find((b) => b.textContent.includes("编辑元数据")).click());
  await page.waitForSelector(".aw-modal");
  await page.evaluate(() => {
    const fields = [...document.querySelectorAll(".aw-modal .aw-field")];
    const set = (label, value, tag = "input") => {
      const f = fields.find((el) => el.querySelector(".aw-field-head")?.textContent.includes(label));
      const el = f.querySelector(tag);
      const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("显示名称", "验收导入图");
    set("标签", "验收，导入");
    set("简述", "通过系统文件选择器导入的回归测试图", "textarea");
  });
  await page.evaluate(() => [...document.querySelectorAll(".aw-modal button")].find((b) => b.textContent.includes("保存元数据")).click());
  await wait(900);
  await page.type(".aw-search", "验收");
  await wait(300);
  const hit = await page.evaluate(() => ({ n: document.querySelectorAll(".aw-media-card").length, name: document.querySelector(".aw-media-card h3")?.textContent }));
  hit.n === 1 && hit.name === "验收导入图" ? ok("元数据编辑与检索", hit.name) : fail("元数据编辑", JSON.stringify(hit));
  await page.screenshot({ path: path.join(OUT, "round2-edit.png") });

  // 4. 移出索引并清理
  await page.evaluate(() => [...document.querySelectorAll(".aw-media-card button")].find((b) => b.textContent.includes("移出索引")).click());
  await wait(800);
  const left = await page.evaluate(() => document.querySelectorAll(".aw-media-card").length);
  left === 0 ? ok("移出索引", "0 个") : fail("移出索引", String(left));

  errors.length ? fail("控制台无错误", errors.slice(0, 2).join(" | ")) : ok("控制台无错误");
  await page.close();
  browser.disconnect();
  await fs.writeFile(path.join(OUT, "round2-report.json"), JSON.stringify(results, null, 2), "utf8");
  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
};

main().catch((err) => { console.error(err); process.exit(1); });
