import { chromium } from "playwright";

const browser = await chromium.launch();
const report = { console: [], pages: [] };

for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("pageerror", (err) => errors.push(err.message));
  for (const path of ["/", "/product/launchkit.html", "/product/ops-bot.html", "/product/xanny-cloud.html", "/product/opencode.html"]) {
    await page.goto("http://127.0.0.1:5056" + path, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      rules: document.styleSheets[0].cssRules.length,
      broken: [...document.images].filter((img) => img.complete && img.naturalWidth === 0).length,
    }));
    report.pages.push({ viewport: viewport.width, path, ...result, errors: errors.length });
  }
  await page.goto("http://127.0.0.1:5056/product/launchkit.html", { waitUntil: "networkidle" });
  const before = await page.locator(".rotator").first().textContent();
  await page.waitForTimeout(3800);
  const after = await page.locator(".rotator").first().textContent();
  await page.evaluate(() => scrollTo(0, 900));
  await page.waitForTimeout(350);
  const dock = await page.locator("[data-buy-dock]").evaluate((el) => el.classList.contains("visible"));
  const ld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')]
    .map((node) => JSON.parse(node.textContent)["@type"]));
  report.pages.push({ viewport: viewport.width, rotate: `${before} => ${after}`, dock, ld: ld.join(",") });
  await page.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
