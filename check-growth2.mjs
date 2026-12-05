import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
page.on("pageerror", (err) => errors.push(err.message));
const out = {};

for (const path of ["/", "/p/xanny-cloud", "/check"]) {
  await page.goto("http://127.0.0.1:5055" + path, { waitUntil: "load" });
  await page.waitForTimeout(250);
  out[path] = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    rules: document.styleSheets[0].cssRules.length,
  }));
}

await page.goto("http://127.0.0.1:5055/p/xanny-cloud", { waitUntil: "load" });
await page.locator('input[name="plan_id"]').first().check();
await page.fill('input[name="name"]', "UI Growth");
await page.fill('input[name="email"]', "ui-growth@example.com");
await page.fill('input[name="coupon"]', "NOPE");
await page.click('button[type="submit"]');
await page.waitForLoadState("load");
out.checkout = { url: page.url() };

await page.goto("http://127.0.0.1:5055/p/xanny-cloud", { waitUntil: "load" });
await page.evaluate(() => scrollTo(0, 1700));
await page.waitForTimeout(300);
out.dock = await page.locator("[data-buy-dock]").evaluate((el) => el.classList.contains("visible"));

await page.goto("http://127.0.0.1:5055/admin/login", { waitUntil: "load" });
await page.fill('input[name="token"]', "testadmin");
await page.click('button[type="submit"]');
await page.waitForLoadState("load");
await page.goto("http://127.0.0.1:5055/admin/coupons", { waitUntil: "load" });
out.adminCoupons = await page.evaluate(() => ({
  form: !!document.querySelector('input[name="code"]'),
  overflow: document.documentElement.scrollWidth > innerWidth,
}));

out.errors = errors;
console.log(JSON.stringify(out, null, 2));
await browser.close();
