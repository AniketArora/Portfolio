import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
const base = process.env.CHECK_BASE ?? "http://127.0.0.1:3000";
const chrome = process.env.CHROME ?? "/usr/local/bin/google-chrome";
const mockup = "file:///tmp/refresh-handoff/refresh/mockups/index.html";
const outDir = "docs/refresh-shots";
const SCALE = new Set([11, 13, 14, 16, 20, 24, 32, 48]);
const palette = JSON.parse(readFileSync(new URL("./live-palette.json", import.meta.url), "utf8"));
const allow = palette.colors.map((color) => color.oklch);

async function collect({ root, includeHidden }) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const cx = cv.getContext("2d", { willReadFrequently: true });
  const rgb = (c) => {
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3]];
  };
  const vis = (e) => {
    const r = e.getBoundingClientRect();
    const cs = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && !e.closest("[hidden]") && !e.closest(".sr-only") && cs.display !== "none";
  };
  const rootEl = root === "body" ? document.body : document.querySelector(root);
  const els = [...(rootEl ? rootEl.querySelectorAll("*") : [])].filter((e) => includeHidden || vis(e));
  const text = [];
  const spacing = [];
  const targets = [];
  els.forEach((e) => {
    const cs = getComputedStyle(e);
    const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (own.length && !["SCRIPT", "STYLE"].includes(e.tagName) && vis(e)) {
      const rg = document.createRange();
      rg.selectNodeContents(e);
      const rects = [...rg.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      const r = rects.length
        ? rects.reduce((a, b) => ({ left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }), { left: 1e9, top: 1e9, right: -1e9, bottom: -1e9 })
        : e.getBoundingClientRect();
      text.push({
        tag: e.tagName,
        cls: (e.className || "").toString().slice(0, 60),
        txt: e.textContent.trim().slice(0, 80),
        fs: cs.fontSize,
        fw: cs.fontWeight,
        tt: cs.textTransform,
        fvn: cs.fontVariantNumeric,
        color: rgb(cs.color),
        box: [r.left + scrollX, r.top + scrollY, r.right + scrollX, r.bottom + scrollY]
      });
    }
    if (vis(e)) {
      ["marginTop", "marginRight", "marginBottom", "marginLeft", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "rowGap", "columnGap"].forEach((p) => {
        const v = cs[p];
        if (!v || v === "0px" || v === "normal" || v === "auto") return;
        if (p.startsWith("margin")) {
          const old = e.style[p];
          e.style[p] = "auto";
          const va = getComputedStyle(e)[p];
          e.style[p] = old;
          if (va === v) {
            spacing.push({ p, v: "auto", cls: (e.className || "").toString().slice(0, 40) });
            return;
          }
        }
        spacing.push({ p, v, cls: (e.className || "").toString().slice(0, 40) });
      });
      if (e.matches("a,button,[role=tab],input,summary")) {
        const r = e.getBoundingClientRect();
        targets.push({ tag: e.tagName, txt: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40), w: +r.width.toFixed(1), h: +r.height.toFixed(1) });
      }
    }
  });
  let css = "";
  for (const sheet of document.styleSheets) {
    try {
      const text = [...sheet.cssRules].map((rule) => rule.cssText).join("\n");
      if (text.includes("--button-primary") || text.includes("--background")) css += text;
    } catch {
      continue;
    }
  }
  const over = [...document.querySelectorAll("body *")].filter((e) => vis(e) && e.getBoundingClientRect().right > innerWidth + 0.5).map((e) => (e.className || e.tagName).toString().slice(0, 60)).slice(0, 12);
  return {
    text, spacing, targets, css,
    docW: document.documentElement.scrollWidth,
    vw: innerWidth,
    H: document.documentElement.scrollHeight,
    over,
    h1Bottom: document.querySelector("h1")?.getBoundingClientRect().bottom ?? null,
    posBottom: document.querySelector(".pos")?.getBoundingClientRect().bottom ?? null
  };
}

function hueDelta(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

function same(a, b) {
  if (Math.abs(a[0] - b[0]) > 0.005 || Math.abs(a[1] - b[1]) > 0.005) return false;
  if (a[1] < 0.02 && b[1] < 0.02) return true;
  return hueDelta(a[2], b[2]) <= 1;
}

function parseOklch(css) {
  const found = [];
  const re = /oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)(?:deg)?(?:\s*\/\s*([0-9.]+%?))?\s*\)/gi;
  let match;
  while ((match = re.exec(css))) {
    const Lraw = match[1];
    const L = Lraw.endsWith("%") ? parseFloat(Lraw) / 100 : parseFloat(Lraw);
    const C = parseFloat(match[2]);
    const H = parseFloat(match[3]);
    found.push({ lit: match[0], v: [L > 1 ? L / 100 : L, C, H] });
  }
  return found;
}

function srgbToOklch(r, g, b) {
  const f = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  r = f(r / 255);
  g = f(g / 255);
  b = f(b / 255);
  let l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  let m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  let s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const cbrt = (v) => Math.sign(v) * Math.abs(v) ** (1 / 3);
  l = cbrt(l);
  m = cbrt(m);
  s = cbrt(s);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086758033 * s;
  return [L, Math.hypot(a, bb), (Math.atan2(bb, a) * 180) / Math.PI];
}

function parseHex(css) {
  const found = [];
  const re = /#([0-9a-f]{3,8})\b/gi;
  let match;
  while ((match = re.exec(css))) {
    let hex = match[1];
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length < 6) continue;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const v = srgbToOklch(r, g, b);
    v[2] = (v[2] + 360) % 360;
    found.push({ lit: match[0], v });
  }
  return found;
}

function lum(c) {
  const f = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}

function contrast(a, b) {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const failures = [];
const report = {};

function fail(name, detail) {
  failures.push({ name, detail });
  console.log("FAIL", name, typeof detail === "string" ? detail : JSON.stringify(detail).slice(0, 500));
}

async function shot(page) {
  return sharp(await page.screenshot({ fullPage: true })).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

async function measureContrast(page, data) {
  const before = await shot(page);
  await page.addStyleTag({ content: "*{color:transparent!important;-webkit-text-fill-color:transparent!important;text-decoration-color:transparent!important} .ext::after{color:transparent!important}" });
  const after = await shot(page);
  const fails = [];
  let minBody = 99;
  let minLarge = 99;
  for (const t of data.text) {
    const fs = parseFloat(t.fs);
    const large = fs >= 24 || (fs >= 18.66 && parseInt(t.fw, 10) >= 700);
    const need = large ? 3 : 4.5;
    const [x0, y0, x1, y1] = t.box.map((v) => Math.round(v));
    const ratios = [];
    for (let y = Math.max(0, y0); y < Math.min(after.info.height, Math.max(y0 + 1, y1)); y += 2) {
      for (let x = Math.max(0, x0); x < Math.min(after.info.width, Math.max(x0 + 1, x1)); x += 2) {
        const i = (y * after.info.width + x) * 4;
        ratios.push(contrast(t.color, [after.data[i], after.data[i + 1], after.data[i + 2]]));
      }
    }
    if (!ratios.length) continue;
    ratios.sort((a, b) => a - b);
    const p10 = ratios[Math.floor(ratios.length * 0.1)];
    if (large) minLarge = Math.min(minLarge, p10);
    else minBody = Math.min(minBody, p10);
    if (p10 < need) fails.push({ txt: t.txt, fs: t.fs, p10: +p10.toFixed(2), need });
  }
  return { fails, minBody, minLarge, pixels: before.info.width };
}

async function openPage(browser, width, height, theme) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: theme });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const browser = await chromium.launch({ executablePath: chrome, args: ["--no-sandbox"] });

const analyticsRe = /google-analytics|googletagmanager|google-analytics\.com|\/_vercel\/insights|\/_vercel\/speed-insights|va\.vercel-scripts|vitals\.vercel-insights/;

async function watch(setup) {
  const page = await browser.newPage();
  const urls = [];
  page.on("request", (req) => {
    if (analyticsRe.test(req.url())) urls.push(req.url());
  });
  await setup(page);
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  return { page, urls };
}

const fresh = await watch(async () => {});
const bannerText = await fresh.page.locator(".cookie").innerText().catch(() => "");
report.freshBanner = bannerText.includes("I load Vercel Analytics and Speed Insights only if you accept.");
report.freshRequests = fresh.urls;
if (!report.freshBanner) fail("fresh banner", bannerText.slice(0, 120));
if (fresh.urls.length) fail("analytics before choice", fresh.urls);
await fresh.page.getByRole("button", { name: "Accept" }).click();
await fresh.page.waitForTimeout(600);
report.afterAccept = fresh.urls;
if (!fresh.urls.some((url) => url.includes("vercel"))) fail("accept loads vercel", fresh.urls);
if (fresh.urls.some((url) => /google-analytics|googletagmanager/.test(url))) fail("accept still calls google", fresh.urls);
await fresh.page.close();

const rejected = await watch(async () => {});
await rejected.page.getByRole("button", { name: "Reject" }).click();
await rejected.page.waitForTimeout(400);
report.afterReject = rejected.urls;
if (rejected.urls.length) fail("reject loads analytics", rejected.urls);
await rejected.page.reload({ waitUntil: "networkidle" });
await rejected.page.waitForTimeout(400);
if (rejected.urls.length) fail("reject reload loads analytics", rejected.urls);
const bannerAfterReject = await rejected.page.locator(".cookie").count();
if (bannerAfterReject !== 0) fail("reject still shows banner", bannerAfterReject);
await rejected.page.close();

const legacy = await watch(async (page) => {
  await page.addInitScript(() => localStorage.setItem("cookies", "true"));
});
report.legacyBanner = await legacy.page.locator(".cookie").count();
report.legacyRequests = legacy.urls;
if (report.legacyBanner !== 1) fail("cookies=true hides banner", report.legacyBanner);
if (legacy.urls.length) fail("cookies=true loads analytics", legacy.urls);
await legacy.page.close();

for (const width of [320, 390, 768, 769, 1280]) {
  const page = await openPage(browser, width, 900, "light");
  await page.getByRole("button", { name: "Reject" }).click();
  const box = await page.evaluate(() => ({
    docW: document.documentElement.scrollWidth,
    vw: innerWidth,
    over: [...document.querySelectorAll("body *")].filter((e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return r.width > 1 && cs.display !== "none" && r.right > innerWidth + 0.5;
    }).map((e) => (e.className || e.tagName).toString().slice(0, 80)).slice(0, 8)
  }));
  report["scroll-" + width] = box;
  if (box.docW !== width || box.over.length) fail("horizontal scroll " + width, box);
  await page.close();
}

for (const theme of ["light", "dark"]) {
  for (const width of [1440, 390]) {
    const page = await openPage(browser, width, width === 390 ? 844 : 900, theme);
    await page.getByRole("button", { name: "Reject" }).click();
    if (width === 390) {
      while (await page.getByRole("button", { name: "Read case study" }).count()) {
        await page.getByRole("button", { name: "Read case study" }).first().click();
      }
    } else {
      const tabs = page.getByRole("tab");
      const count = await tabs.count();
      for (let i = 0; i < count; i += 1) await tabs.nth(i).click();
    }
    const data = await page.evaluate(collect, { root: "body", includeHidden: false });
    const offScale = data.text.filter((t) => !SCALE.has(Math.round(parseFloat(t.fs) * 100) / 100));
    const offGrid = data.spacing.filter((s) => s.v !== "auto" && Math.abs(parseFloat(s.v)) % 8 !== 0 && Math.abs(parseFloat(s.v)) !== 4);
    const notTabular = data.text.filter((t) => !String(t.fvn).includes("tabular-nums"));
    const transformed = data.text.filter((t) => t.tt !== "none");
    const contrastResult = await measureContrast(page, data);
    const key = width + "-" + theme;
    report[key] = {
      fontSizes: [...new Set(data.text.map((t) => t.fs))].sort(),
      offScale: offScale.length,
      offGrid: offGrid.length,
      notTabular: notTabular.length,
      transformed: transformed.length,
      contrastFails: contrastResult.fails.length,
      minBody: +contrastResult.minBody.toFixed(2),
      minLarge: +contrastResult.minLarge.toFixed(2),
      H: data.H
    };
    if (offScale.length) fail("type scale " + key, offScale.slice(0, 6));
    if (offGrid.length) fail("grid " + key, offGrid.slice(0, 8));
    if (notTabular.length) fail("tabular " + key, notTabular.slice(0, 4));
    if (transformed.length) fail("text transform " + key, transformed.slice(0, 4));
    if (contrastResult.fails.length) fail("contrast " + key, contrastResult.fails.slice(0, 6));
    if (width === 390) {
      const small = data.targets.filter((t) => t.w < 48 || t.h < 48);
      report[key].targetsUnder48 = small;
      if (small.length) fail("tap targets " + key, small.slice(0, 8));
    }
    const literals = [...parseOklch(data.css), ...parseHex(data.css)];
    const violations = literals.filter((lit) => !allow.some((q) => same(lit.v, q)));
    const badHue = literals.filter((lit) => lit.v[1] >= 0.02 && (lit.v[2] < 26 || lit.v[2] > 28));
    report[key].palette = { literals: literals.length, violations: violations.length, badHue: badHue.length };
    if (violations.length) fail("palette " + key, violations.slice(0, 6));
    if (badHue.length) fail("red hue " + key, badHue.slice(0, 6));
    await page.close();
  }
}

const heightPage = await openPage(browser, 390, 844, "light");
await heightPage.getByRole("button", { name: "Reject" }).click();
const height = await heightPage.evaluate(() => ({
  H: document.documentElement.scrollHeight,
  h1: document.querySelector("h1").getBoundingClientRect().bottom,
  pos: document.querySelector(".pos").getBoundingClientRect().bottom
}));
report.height390 = height;
if (height.H > 2500) fail("mobile height", height);
if (height.h1 > 844 || height.pos > 844) fail("first screen", height);
await heightPage.close();

for (const [width, vh] of [[1440, 900], [390, 844]]) {
  const page = await openPage(browser, width, vh, "light");
  await page.getByRole("button", { name: "Reject" }).click();
  const reds = await page.evaluate((view) => {
    const nodes = [...document.querySelectorAll(".btn-primary")].filter((e) => e.getBoundingClientRect().width > 0);
    const boxes = nodes.map((e) => {
      const r = e.getBoundingClientRect();
      return [r.top + scrollY, r.bottom + scrollY];
    });
    const H = document.documentElement.scrollHeight;
    let max = 0;
    for (let y = 0; y <= Math.max(0, H - view); y += 8) {
      const n = boxes.filter(([t, b]) => b > y + 56 && t < y + view).length;
      max = Math.max(max, n);
    }
    return { max, count: boxes.length };
  }, vh);
  report["red-" + width] = reds;
  if (reds.max > 1) fail("red per view " + width, reds);
  await page.close();
}

const copyPage = await openPage(browser, 1280, 900, "light");
let html = await copyPage.content();
await copyPage.getByRole("button", { name: "Reject" }).click();
const tabs = copyPage.getByRole("tab");
for (let i = 0; i < await tabs.count(); i += 1) {
  await tabs.nth(i).click();
  html += await copyPage.locator("#work").innerText();
}
const banned = ["Anipoes", "Hi, my name is", "actionable insights", "Satisfied", "[figure — pending OK]", "[client — pending OK]"];
for (const phrase of banned) {
  if (html.includes(phrase)) fail("copy lock " + phrase, "present");
}
for (const phrase of [
  "[findings — pending OK]",
  "I load Vercel Analytics and Speed Insights only if you accept.",
  "Energy & Utilities",
  "Document extraction 3-5x faster (from 60+ minutes to 10-15 minutes).",
  "About 200 incidents a month.",
  "3rd place, 2025 Government Client Hackathon.",
  "@AniketArora_1"
]) {
  if (!html.includes(phrase)) fail("missing copy " + phrase, "absent");
}
const darkShot = await copyPage.evaluate(() => document.querySelector(".only-dark")?.getAttribute("src") || "");
report.darkImage = darkShot;
if (!String(darkShot).includes("pitwall-1440-dark")) fail("dark pit wall image", darkShot);
await copyPage.close();

mkdirSync(outDir, { recursive: true });
for (const theme of ["light", "dark"]) {
  for (const width of [390, 1280]) {
    const site = await openPage(browser, width, 900, theme);
    await site.getByRole("button", { name: "Reject" }).click();
    const sitePng = await site.screenshot({ fullPage: false });
    const mock = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    await mock.goto(mockup + (theme === "dark" ? "?theme=dark" : ""), { waitUntil: "networkidle" });
    await mock.evaluate(() => {
      const reject = document.querySelector("[data-consent='reject']");
      if (reject) reject.click();
    });
    const mockPng = await mock.screenshot({ fullPage: false });
    const left = sharp(sitePng).resize({ width, height: 900, fit: "cover" });
    const right = sharp(mockPng).resize({ width, height: 900, fit: "cover" });
    const combo = await sharp({
      create: { width: width * 2 + 8, height: 900, channels: 3, background: "#888888" }
    }).composite([
      { input: await left.png().toBuffer(), left: 0, top: 0 },
      { input: await right.png().toBuffer(), left: width + 8, top: 0 }
    ]).png().toBuffer();
    const file = outDir + "/side-" + width + "-" + theme + ".png";
    writeFileSync(file, combo);
    writeFileSync(outDir + "/site-" + width + "-" + theme + ".png", sitePng);
    console.log("shot", file);
    await site.close();
    await mock.close();
  }
}

await browser.close();
writeFileSync("docs/refresh-shots/check-report.json", JSON.stringify({ failures, report }, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log(failures.length ? "FAILED " + failures.length : "ALL CHECKS PASSED");
process.exit(failures.length ? 1 : 0);
