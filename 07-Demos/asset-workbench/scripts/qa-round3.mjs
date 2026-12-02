// AI署名: 豆包 | 2026-12-02 | 回归：画廊底部不被裁切、检查器可滚到底、许可标记可改
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(process.cwd(), ".qa");
const OVERRIDES = path.resolve(process.cwd(), "data/asset-overrides.json");
const results = [];
const ok = (label, detail = "") => results.push({ label, pass: true, detail });
const fail = (label, detail = "") => results.push({ label, pass: false, detail });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const layoutCheck = async (page, width, height) => {
  await page.setViewport({ width, height });
  await page.goto(`${BASE}/#/gallery/component.ai-chat-dialog`, { waitUntil: "networkidle2" });
  await wait(700);
  const m = await page.evaluate(() => {
    const r = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const box = el.getBoundingClientRect();
      return { top: Math.round(box.top), bottom: Math.round(box.bottom), h: Math.round(box.height) };
    };
    const body = document.querySelector(".aw-inspector-body");
    if (body) body.scrollTop = body.scrollHeight;
    const fields = [...document.querySelectorAll(".aw-inspector-body .aw-field")];
    const last = fields[fields.length - 1]?.getBoundingClientRect();
    return {
      doc: document.documentElement.scrollHeight,
      vh: innerHeight,
      timeline: r(".aw-timeline"),
      lastFieldBottom: last ? Math.round(last.bottom) : null,
      stageScroll: document.querySelector(".aw-stage-column")?.scrollTop,
    };
  });
  const timelineOk = !m.timeline || m.timeline.bottom <= m.vh;
  const fieldOk = m.lastFieldBottom === null || m.lastFieldBottom <= m.vh + 1;
  return { ...m, timelineOk, fieldOk };
};

const main = async () => {
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222" });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  const original = await fs.readFile(OVERRIDES, "utf8");

  for (const [w, h] of [[1440, 900], [1280, 720]]) {
    const m = await layoutCheck(page, w, h);
    m.doc <= m.vh + 2 && m.timelineOk && m.fieldOk
      ? ok(`${w}×${h} 底部可达`, `doc ${m.doc}/${m.vh}，时间线底 ${m.timeline?.bottom}，最后字段 ${m.lastFieldBottom}`)
      : fail(`${w}×${h} 布局`, JSON.stringify(m));
    await page.screenshot({ path: path.join(OUT, `round3-${w}x${h}.png`) });
  }

  // 许可标记：打开动效卡详情 → 调整 → 保存
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/#/motion`, { waitUntil: "networkidle2" });
  await wait(500);
  await page.evaluate(() => {
    const card = [...document.querySelectorAll(".aw-card")].find((el) => el.textContent.includes("ChapterBar"));
    [...card.querySelectorAll("button")].find((b) => b.textContent.includes("详情")).click();
  });
  await page.waitForSelector(".aw-drawer");
  await page.evaluate(() => [...document.querySelectorAll(".aw-drawer button")].find((b) => b.textContent.includes("调整许可标记")).click());
  await page.waitForSelector(".aw-modal");
  const before = await page.evaluate(() => document.querySelector(".aw-modal")?.innerText.slice(0, 80));
  await page.evaluate(() => {
    const fields = [...document.querySelectorAll(".aw-modal .aw-field")];
    const set = (label, value, tag = "input") => {
      const f = fields.find((el) => el.querySelector(".aw-field-head")?.textContent.includes(label));
      const el = f.querySelector(tag);
      const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const sel = fields.find((el) => el.querySelector(".aw-field-head")?.textContent.includes("许可状态")).querySelector("select");
    sel.value = "verified";
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    set("展示标签", "作者已授权 · 本地使用");
    set("许可说明", "作者确认允许本项目使用，保留署名即可。", "textarea");
    set("使用限制", "保留原署名\n不得单独再分发源码", "textarea");
    set("调整依据", "2026-12-02 作者聊天确认");
  });
  await page.evaluate(() => [...document.querySelectorAll(".aw-modal button")].find((b) => b.textContent.includes("保存标记")).click());
  await wait(900);
  const after = await page.evaluate(() => ({
    license: document.querySelector(".aw-drawer .aw-license")?.textContent,
    chip: document.querySelector(".aw-drawer .aw-chip-warn")?.textContent,
    note: document.querySelector(".aw-drawer .aw-warn")?.textContent,
  }));
  after.license?.includes("已核实") ? ok("许可状态可改并生效", `${after.license} / ${after.chip || "无自定义 chip"}`) : fail("许可状态修改", JSON.stringify(after));
  await page.screenshot({ path: path.join(OUT, "round3-license.png") });

  const saved = await fs.readFile(OVERRIDES, "utf8");
  JSON.parse(saved).assets?.["motion.chapter-bar"] ? ok("覆盖写入 asset-overrides", "motion.chapter-bar") : fail("覆盖未写入");
  await fs.writeFile(OVERRIDES, original, "utf8");

  errors.length ? fail("控制台无错误", errors.slice(0, 2).join(" | ")) : ok("控制台无错误");
  await page.close();
  browser.disconnect();
  await fs.writeFile(path.join(OUT, "round3-report.json"), JSON.stringify(results, null, 2), "utf8");
  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
};

main().catch(async (err) => {
  console.error(err);
  process.exit(1);
});


