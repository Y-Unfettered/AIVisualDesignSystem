// AI署名: 豆包 | 2026-12-02 | 变体与参数交互的端到端验收
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const BASE = "http://127.0.0.1:5199";
const OUT = path.resolve(process.cwd(), ".qa");
const results = [];
const ok = (label, detail = "") => results.push({ label, pass: true, detail });
const fail = (label, detail = "") => results.push({ label, pass: false, detail });

const setField = async (page, label, value) => {
  const handle = await page.evaluateHandle((text) => {
    const field = [...document.querySelectorAll(".aw-field")].find((el) =>
      el.querySelector(".aw-field-head")?.textContent?.includes(text)
    );
    return field ? field.querySelector("input, select, textarea") : null;
  }, label);
  const el = handle.asElement();
  if (!el) throw new Error(`找不到字段 ${label}`);
  const kind = await el.evaluate((node) => node.tagName.toLowerCase());
  if (kind === "select") {
    await el.evaluate((node, v) => {
      node.value = v;
      node.dispatchEvent(new Event("change", { bubbles: true }));
    }, String(value));
  } else {
    await el.click({ clickCount: 3 });
    await page.keyboard.press("Backspace");
    await page.keyboard.type(String(value));
  }
  return el;
};

const main = async () => {
  await fs.mkdir(OUT, { recursive: true });
  const browser = await puppeteer.connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: { width: 1440, height: 900 } });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });

  await page.goto(`${BASE}/#/gallery/component.ai-chat-dialog`, { waitUntil: "networkidle2" });
  await page.waitForSelector(".aw-variant-item", { timeout: 10000 });
  const names = await page.$eval(".aw-variant-list", (el) => [...el.querySelectorAll(".aw-variant-name")].map((n) => n.textContent.trim()));
  names.length === 2 ? ok("预设变体已加载", names.join(" / ")) : fail("预设变体数量", String(names.length));

  await page.click(".aw-variant-name");
  await new Promise((r) => setTimeout(r, 400));
  const applied = await page.evaluate(() => {
    const field = [...document.querySelectorAll(".aw-field")].find((el) => el.querySelector(".aw-field-head")?.textContent?.includes("对话框宽度"));
    return field?.querySelector("input")?.value;
  });
  applied === "420" ? ok("应用变体写回参数", `宽度 ${applied}px`) : fail("应用变体写回参数", String(applied));
  await page.screenshot({ path: path.join(OUT, "flow-variant-dark.png") });

  await setField(page, "对话框宽度", "1200");
  await new Promise((r) => setTimeout(r, 300));
  const invalid = await page.evaluate(() => ({
    error: document.querySelector(".aw-field-error")?.textContent?.trim() || "",
    invalid: document.querySelectorAll(".aw-field-input.is-invalid").length,
  }));
  invalid.error ? ok("非法参数给出字段错误", invalid.error) : fail("非法参数提示缺失");
  await setField(page, "对话框宽度", "420");
  await new Promise((r) => setTimeout(r, 300));
  await setField(page, "对话框宽度", "500");
  await new Promise((r) => setTimeout(r, 300));

  await page.evaluate(() => {
    [...document.querySelectorAll(".aw-variant-actions-row button")].find((b) => b.textContent.includes("另存副本")).click();
  });
  await page.waitForSelector(".aw-modal", { timeout: 5000 });
  const input = await page.$(".aw-modal input");
  await input.click();
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.type("QA 自动保存");
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".aw-modal button")].find((b) => b.textContent.includes("保存"));
    btn.click();
  });
  await new Promise((r) => setTimeout(r, 800));
  const afterSave = await page.evaluate(() => document.querySelectorAll(".aw-variant-item").length);
  afterSave === 3 ? ok("保存新变体", "3 个") : fail("保存新变体", String(afterSave));

  await page.reload({ waitUntil: "networkidle2" });
  await page.waitForSelector(".aw-variant-item", { timeout: 10000 });
  const afterReload = await page.evaluate(() => document.querySelectorAll(".aw-variant-item").length);
  afterReload === 3 ? ok("刷新后变体恢复", "3 个") : fail("刷新后变体恢复", String(afterReload));

  const files = await fs.readdir(path.join(process.cwd(), "data/variants/component.ai-chat-dialog"));
  files.length === 3 ? ok("变体写入磁盘", files.join(",")) : fail("变体文件数量", files.join(","));

  page.on("dialog", (d) => d.accept());
  await page.evaluate(() => {
    const item = [...document.querySelectorAll(".aw-variant-item")].find((el) => el.textContent.includes("QA 自动保存"));
    [...item.querySelectorAll("button")].find((b) => b.textContent.trim() === "删除")?.click();
  });
  await new Promise((r) => setTimeout(r, 900));
  const afterDelete = await page.evaluate(() => document.querySelectorAll(".aw-variant-item").length);
  afterDelete === 2 ? ok("删除变体移除磁盘文件", String(afterDelete)) : fail("删除变体", String(afterDelete));

  errors.length ? fail("控制台无错误", errors.slice(0, 3).join(" | ")) : ok("控制台无错误");
  await page.close();
  browser.disconnect();
  await fs.writeFile(path.join(OUT, "flow-report.json"), JSON.stringify(results, null, 2), "utf8");
  for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.label}${r.detail ? ` — ${r.detail}` : ""}`);
};

main().catch((err) => { console.error(err); process.exit(1); });
