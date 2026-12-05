import { chromium } from "playwright";
import fs from "fs";

const out = "C:/Users/Zandre/Desktop/Xanny LaunchKit/ux-evidence";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const report = { console: [], pages: [] };

async function inspect(page, name) {
  await page.waitForTimeout(350);
  const data = await page.evaluate(() => ({
    url: location.pathname,
    title: document.title,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    rules: document.styleSheets[0] ? document.styleSheets[0].cssRules.length : -1,
    body: getComputedStyle(document.body).backgroundColor,
    h1: document.querySelector("h1")?.textContent?.trim() || "",
  }));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  report.pages.push({ name, ...data });
}

for (const viewport of [{ width: 1440, height: 1000, tag: "desktop" }, { width: 390, height: 844, tag: "mobile" }]) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on("console", (msg) => { if (msg.type() === "error") report.console.push(`${viewport.tag}: ${msg.text()}`); });
  page.on("pageerror", (err) => report.console.push(`${viewport.tag}: ${err.message}`));

  await page.goto("http://127.0.0.1:5055/", { waitUntil: "networkidle" });
  await inspect(page, `${viewport.tag}-home`);

  await page.goto("http://127.0.0.1:5055/p/xanny-cloud", { waitUntil: "networkidle" });
  await page.fill('input[name="name"]', "UI Test");
  await page.fill('input[name="email"]', "ui@example.com");
  await page.fill('input[name="discord_id"]', "123456789012345678");
  await page.click('button[type="submit"]');
  await page.waitForLoadState("networkidle");
  await inspect(page, `${viewport.tag}-order`);

  if (viewport.tag === "desktop") {
    await page.goto("http://127.0.0.1:5055/admin/login", { waitUntil: "networkidle" });
    await page.fill('input[name="token"]', "testadmin");
    await page.click('button[type="submit"]');
    await page.waitForLoadState("networkidle");
    await inspect(page, "desktop-admin");
    await page.goto("http://127.0.0.1:5055/admin/products", { waitUntil: "networkidle" });
    await inspect(page, "desktop-admin-products");
    await page.goto("http://127.0.0.1:5055/admin/affiliates", { waitUntil: "networkidle" });
    await inspect(page, "desktop-admin-affiliates");
  }
  await context.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
