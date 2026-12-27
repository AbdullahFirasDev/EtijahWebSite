// Browser test of achievements: staff manager (create, upload, feature, hide, permissions),
// the public pages and the featured block on the home page. Runs `next start` on a throw-away
// database; uploaded test images are removed from Blob afterwards.
// SHOTS=<dir> saves screenshots.
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { promisify } from "node:util";
import { del } from "@vercel/blob";
import { MongoClient } from "mongodb";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { startNextServer } from "./lib/next-server.mjs";

const root = path.resolve(import.meta.dirname, "..");
const shot = (target, name, opts = {}) => (process.env.SHOTS ? target.screenshot({ path: path.join(process.env.SHOTS, `${name}.png`), ...opts }) : null);
const results = [];
const check = (name, ok, detail = "") => {
  results.push(!!ok);
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
};

const server = await startNextServer();
const base = server.base;
const mongo = await MongoClient.connect(server.mongo.uri);
const db = mongo.db(server.mongo.dbName);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? (process.platform === "win32" ? "msedge" : "chrome") });
const password = "Test-Pass-2026";
const staff = (role) =>
  promisify(execFile)(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/db.mjs", "create-staff", "--email", `${role}@etijah.test`, "--name", role, "--role", role, "--password", password], { cwd: root, env: { ...process.env, ...server.env } });
const login = async (role) => {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  await page.goto(`${base}/staff/login/`, { waitUntil: "networkidle" });
  await page.fill("#email", `${role}@etijah.test`);
  await page.fill("#password", password);
  await Promise.all([page.waitForURL(`${base}/staff/`), page.click("form button[type=submit]")]);
  return page;
};
const featured = async (locale = "ar") => (await (await fetch(`${base}/api/achievements/featured/?locale=${locale}`)).json()).item;
const html = async (route) => (await fetch(base + route)).text();

try {
  check("empty: home API returns nothing", (await featured()) === null);
  check("empty: public page explains itself", (await html("/achievements/")).includes("ستُنشر إنجازاتنا"));
  await staff("content");
  await staff("sales");

  // ---------------------------------------------------------------- create, with a large upload
  const page = await login("content");
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto(`${base}/staff/achievements/`, { waitUntil: "networkidle" });
  const open = () => page.click("[data-new-achievement]");
  const save = async () => {
    await page.click("[data-save-achievement]");
    await page.waitForSelector("dialog[open]", { state: "detached" });
  };
  await open();
  await page.fill('input[name="achievement-title_ar"]', "شهادة الشركة الأفضل مبيعاً في الفرات الأوسط");
  await page.fill('input[name="achievement-title_en"]', "Top-selling agency in the Middle Euphrates");
  await page.selectOption("#ach-partner", "qatar-airways");
  check("choosing a partner fills the issuer", (await page.inputValue('input[name="achievement-issuer_ar"]')) === "الخطوط الجوية القطرية" && (await page.inputValue('input[name="achievement-issuer_en"]')) === "Qatar Airways");
  await page.fill("#ach-from", "2025");
  await page.fill("#ach-to", "2014");
  await page.click("[data-save-achievement]");
  await page.getByText("سنة النهاية قبل سنة البداية").first().waitFor();
  check("reversed years are refused", (await db.collection("achievements").countDocuments()) === 0);
  await page.fill("#ach-from", "2014");
  await page.fill("#ach-to", "2025");
  await page.locator('label[for="ach-consecutive"]').click();
  // Noise does not compress, so this PNG is well over Vercel's 4.5 MB request limit.
  const big = await sharp(randomBytes(1800 * 1300 * 3), { raw: { width: 1800, height: 1300, channels: 3 } }).png().toBuffer();
  // Browsers do not report the size of file uploads, so read it from the form the page sends.
  await page.evaluate(() => {
    const original = window.fetch;
    window.fetch = (url, init) => {
      if (init?.body instanceof FormData && init.body.get("file")) window.__uploadBytes = init.body.get("file").size;
      return original(url, init);
    };
  });
  const uploads = page.locator('input[data-upload="صور الشهادات"]');
  const certificate = (n) => sharp({ create: { width: 1400, height: 1000, channels: 3, background: n % 2 ? "#f3ead8" : "#e6eef7" } }).composite([{ input: Buffer.from(`<svg width="1400" height="1000"><rect x="50" y="50" width="1300" height="900" fill="none" stroke="#8a6d3b" stroke-width="8"/><text x="700" y="520" font-size="110" text-anchor="middle" fill="#333">TEST ${n}</text></svg>`) }]).png().toBuffer();
  await uploads.setInputFiles([
    { name: "one.png", mimeType: "image/png", buffer: await certificate(1) },
    { name: "two.png", mimeType: "image/png", buffer: await certificate(2) },
  ]);
  await page.locator('dialog button[aria-label="إزالة الصورة"]').nth(1).waitFor({ timeout: 30_000 });
  await uploads.setInputFiles({ name: "big.png", mimeType: "image/png", buffer: big });
  await page.locator('dialog button[aria-label="إزالة الصورة"]').nth(2).waitFor({ timeout: 30_000 });
  const stored = await db.collection("media").findOne({ original_name: "big.jpg" });
  const sent = await page.evaluate(() => window.__uploadBytes);
  check("large photo is reduced before upload", big.length > 4.5e6 && stored?.width === 1800 && sent > 1000 && sent < 4.5e6, `${(big.length / 1e6).toFixed(1)} MB → ${(sent / 1e6).toFixed(1)} MB`);
  await page.locator('label[for="ach-featured"]').click();
  await shot(page, "ach-staff-form");
  await save();
  const first = await db.collection("achievements").findOne({});
  check("achievement saved", first?.year_from === 2014 && first.year_to === 2025 && first.consecutive && first.featured && first.published && first.media.length === 3 && first.partner_logo === "qatar-airways");

  // ---------------------------------------------------------------- a second one, one year only
  await open();
  await page.fill('input[name="achievement-title_ar"]', "شهادة مشاركة في معرض السفر");
  await page.selectOption("#ach-kind", "participation");
  await page.fill("#ach-from", "2023");
  await save();
  await page.waitForFunction(() => document.querySelectorAll("[data-achievement-row]").length === 2);
  const second = await db.collection("achievements").findOne({ kind: "participation" });
  check("end year defaults to the single year", second?.year_to === 2023 && !second.consecutive && !second.featured);
  await shot(page, "ach-staff-list");

  // ---------------------------------------------------------------- public pages
  const ar = await featured();
  const en = await featured("en");
  check("home API: featured in both languages", ar?.id === first._id && ar.issuer === "الخطوط الجوية القطرية" && en?.title === "Top-selling agency in the Middle Euphrates");
  check("home API exposes no internal fields", !/created_by|updated_at|published/.test(JSON.stringify(ar)));
  for (const [tag, home, route, phrase] of [["ar", "/", "/achievements/", "عاماً على التوالي"], ["en", "/en/", "/en/achievements/", "consecutive years"]]) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const p = await (await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" })).newPage();
      const errors = [];
      p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      p.on("pageerror", (e) => errors.push(e.message));
      const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
      await p.goto(base + home, { waitUntil: "networkidle" });
      const block = p.locator("#achievements");
      await block.waitFor();
      const text = await block.innerText();
      check(`[${tag} ${width}] home: featured block`, text.includes("12") && text.includes(phrase) && (await block.locator("a").getAttribute("href")) === route && (await fits()));
      await block.scrollIntoViewIfNeeded();
      await p.waitForTimeout(500);
      await shot(block, `ach-home-${tag}-${width}`);
      await p.goto(base + route, { waitUntil: "networkidle" });
      check(`[${tag} ${width}] page: featured and grouped cards`, (await p.locator("[data-featured-achievement]").count()) === 1 && (await p.locator("[data-achievement]").count()) === 1 && (await p.locator("h1").count()) === 1 && (await fits()));
      await shot(p, `ach-page-${tag}-${width}`, { fullPage: true });
      await p.click("[data-certificate]");
      await p.locator("dialog[open] img").waitFor();
      const counter = () => p.locator("dialog[open] [aria-live]").innerText();
      const start = await counter();
      await p.keyboard.press(tag === "ar" ? "ArrowLeft" : "ArrowRight");
      check(`[${tag} ${width}] certificate viewer steps`, start === "1 / 3" && (await counter()) === "2 / 3", `${start} → ${await counter()}`);
      const frame = () => p.evaluate(() => { const i = document.querySelector("dialog[open] img"); const b = i.getBoundingClientRect(); return { loaded: i.complete && i.naturalWidth > 0, w: Math.round(b.width), h: Math.round(b.height), inside: b.bottom <= innerHeight && b.right <= innerWidth }; });
      const early = await frame();
      await p.waitForFunction(() => { const i = document.querySelector("dialog[open] img"); return i.complete && i.naturalWidth > 0; }, null, { timeout: 15_000 });
      const late = await frame();
      check(`[${tag} ${width}] certificate is shown at a stable size`, early.w > 300 && early.h > 200 && early.h === late.h && late.inside, JSON.stringify(late));
      await shot(p, `ach-viewer-${tag}-${width}`);
      await p.keyboard.press("Escape");
      // The dialog's close event (which unlocks scrolling) is dispatched just after it closes.
      await p.waitForFunction(() => document.documentElement.style.overflow === "", null, { timeout: 3000 }).catch(() => undefined);
      check(`[${tag} ${width}] Escape closes the viewer`, (await p.locator("dialog[open]").count()) === 0 && (await p.evaluate(() => document.documentElement.style.overflow)) === "");
      check(`[${tag} ${width}] no errors`, errors.length === 0, errors.slice(0, 3).join(" | "));
      await p.context().close();
    }
  }

  // ---------------------------------------------------------------- header fits with the extra link
  for (const route of ["/achievements/", "/en/achievements/"])
    for (const width of [1024, 1280, 1536]) {
      const p = await browser.newPage({ viewport: { width, height: 700 } });
      await p.goto(base + route, { waitUntil: "networkidle" });
      const gaps = await p.evaluate(() => {
        const [logo, nav, tools] = [...document.querySelector("header > div").children].map((el) => el.getBoundingClientRect());
        const gap = (a, b) => Math.round(Math.max(a.left - b.right, b.left - a.right));
        return [gap(logo, nav), gap(nav, tools), document.documentElement.scrollWidth - innerWidth];
      });
      check(`header fits at ${width}: ${route}`, gaps[0] >= 12 && gaps[1] >= 12 && gaps[2] <= 0, gaps.join(", "));
      await shot(p, `ach-header-${route.length}-${width}`, { clip: { x: 0, y: 0, width, height: 110 } });
      await p.close();
    }

  // ---------------------------------------------------------------- feature, hide, delete
  const row = (id) => page.locator(`[data-achievement-row="${id}"]`);
  await row(second._id).locator("[data-feature]").click();
  await page.waitForFunction((id) => document.querySelector(`[data-achievement-row="${id}"] [data-feature]`)?.getAttribute("aria-pressed") === "true", second._id);
  check("featuring another replaces the first", (await db.collection("achievements").countDocuments({ featured: true })) === 1 && (await featured())?.id === second._id);
  await row(second._id).locator("[data-edit]").click();
  await page.locator('label[for="ach-published"]').click();
  await save();
  check("hidden: gone from the home page and the public page", (await featured()) === null && !(await html("/achievements/")).includes("شهادة مشاركة في معرض السفر"));
  await row(second._id).locator("[data-delete]").click();
  await row(second._id).waitFor({ state: "detached" });
  check("deleted", (await db.collection("achievements").countDocuments()) === 1);
  check("changes are in the audit log", (await db.collection("audit_log").countDocuments({ entity: "achievement" })) === 5);
  check("staff page has no errors", problems.length === 0, problems.join(" | "));

  // ---------------------------------------------------------------- permissions
  const sales = await login("sales");
  check("sales: no menu entry", (await sales.locator('a[href*="/staff/achievements"]').count()) === 0);
  await sales.goto(`${base}/staff/achievements/`, { waitUntil: "networkidle" });
  check("sales: page refused", (await sales.locator("[data-new-achievement]").count()) === 0);
} catch (error) {
  check("test ran to the end", false, error.message);
} finally {
  const media = await db.collection("media").find({}).toArray();
  const files = media.flatMap((m) => m.widths.map((w) => `media/${m._id}-${w}.webp`));
  if (files.length) await del(files).catch((e) => console.error("Blob clean-up failed:", files, e.message));
  await browser.close();
  await mongo.close();
  await server.stop();
}
const failed = results.filter((ok) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed.`);
process.exit(failed ? 1 : 0);
