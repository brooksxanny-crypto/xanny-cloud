import { chromium } from "playwright";
import fs from "fs";

const out = "C:/Users/Zandre/Desktop/Xanny LaunchKit/assets";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const report = { console: [], pages: [] };

async function shot(page, name) {
  await page.waitForTimeout(300);
  const data = await page.evaluate(() => ({
    path: location.pathname,
    overflow: document.documentElement.scrollWidth > innerWidth,
    rules: document.styleSheets[0]?.cssRules.length ?? -1,
    h1: document.querySelector("h1")?.textContent?.trim() || "",
    links: document.querySelectorAll("a").length,
  }));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  report.pages.push({ name, ...data });
}

const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
page.on("console", (msg) => { if (msg.type() === "error") report.console.push(msg.text()); });
page.on("pageerror", (err) => report.console.push(err.message));

await page.goto("http://127.0.0.1:5055/", { waitUntil: "networkidle" });
await shot(page, "preview-store");

await page.goto("http://127.0.0.1:5055/p/opencode-packs", { waitUntil: "networkidle" });
await shot(page, "preview-packs");

await page.goto("http://127.0.0.1:5055/order/a1Z-kBEH0FdjGcyYm2e463Yb", { waitUntil: "networkidle" });
await shot(page, "preview-portal");

await page.goto("http://127.0.0.1:5055/admin/login", { waitUntil: "networkidle" });
await page.fill('input[name="token"]', "testadmin");
await page.click('button[type="submit"]');
await page.waitForLoadState("networkidle");
await shot(page, "preview-admin");

await page.goto("http://127.0.0.1:5055/admin/orders", { waitUntil: "networkidle" });
await page.locator("tbody tr a").first().click();
await page.waitForLoadState("networkidle");
await shot(page, "preview-admin-order");

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mpage = await mobile.newPage();
mpage.on("pageerror", (err) => report.console.push(err.message));
await mpage.goto("http://127.0.0.1:5055/", { waitUntil: "networkidle" });
await shot(mpage, "preview-mobile");

await browser.close();
console.log(JSON.stringify(report, null, 2));
