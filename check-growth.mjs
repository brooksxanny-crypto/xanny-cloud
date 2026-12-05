import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("pageerror", (err) => errors.push(err.message));
const out = {};

await page.goto("http://127.0.0.1:5055/", { waitUntil: "networkidle" });
out.home = await page.evaluate(() => ({
  overflow: document.documentElement.scrollWidth > innerWidth,
  cards: document.querySelectorAll(".product-card").length,
  rules: document.styleSheets[0].cssRules.length,
}));

await page.goto("http://127.0.0.1:5055/admin/login", { waitUntil: "networkidle" });
await page.fill('input[name="token"]', "testadmin");
await page.click('button[type="submit"]');
await page.waitForLoadState("networkidle");

await page.goto("http://127.0.0.1:5055/admin/coupons", { waitUntil: "networkidle" });
await page.fill('input[name="code"]', "UITEST20");
await page.fill('input[name="percent"]', "20");
await page.fill('input[name="max_uses"]', "1");
await page.click('button[type="submit"]');
await page.waitForLoadState("networkidle");
out.coupons = await page.evaluate(() => ({
  listed: document.body.textContent.includes("UITEST20"),
  overflow: document.documentElement.scrollWidth > innerWidth,
}));

await page.goto("http://127.0.0.1:5055/p/xanny-cloud", { waitUntil: "networkidle" });
await page.locator('input[name="plan_id"]').first().check();
await page.fill('input[name="name"]', "Growth Test");
await page.fill('input[name="email"]', "growth@example.com");
await page.fill('input[name="discord_id"]', "123456789012345678");
await page.fill('input[name="coupon"]', "UITEST20");
await page.click('button[type="submit"]');
await page.waitForLoadState("networkidle");
out.order = await page.evaluate(() => ({
  coupon: document.body.textContent.includes("UITEST20"),
  discount: document.body.textContent.includes("saved"),
  upsells: document.querySelectorAll(".cross-grid a").length,
  overflow: document.documentElement.scrollWidth > innerWidth,
}));

await page.goto("http://127.0.0.1:5055/admin/orders", { waitUntil: "networkidle" });
await page.locator("tbody tr a").first().click();
await page.waitForLoadState("networkidle");
await page.click('form[action$="/paid"] button');
await page.waitForLoadState("networkidle");
const key = (await page.locator("#admin-key").textContent()).trim();
await page.goto("http://127.0.0.1:5055/check", { waitUntil: "networkidle" });
await page.fill('input[name="key"]', key);
await page.click('button[type="submit"]');
out.check = await page.evaluate(() => ({
  valid: document.body.textContent.includes("VALID"),
  overflow: document.documentElement.scrollWidth > innerWidth,
}));

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
const mobileErrors = [];
mobile.on("pageerror", (err) => mobileErrors.push(err.message));
await mobile.goto("http://127.0.0.1:5055/p/xanny-cloud", { waitUntil: "networkidle" });
await mobile.evaluate(() => scrollTo(0, 1700));
await mobile.waitForTimeout(300);
out.mobile = {
  overflow: await mobile.evaluate(() => document.documentElement.scrollWidth > innerWidth),
  dock: await mobile.locator("[data-buy-dock]").evaluate((el) => el.classList.contains("visible")),
};

out.errors = errors.concat(mobileErrors);
console.log(JSON.stringify(out, null, 2));
await browser.close();
