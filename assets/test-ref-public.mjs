import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('https://brooksxanny-crypto.github.io/xanny-cloud/store.html?product=xanny-cloud&ref=BLUESKY',
  { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(1500);
console.log(JSON.stringify({
  ref: await page.inputValue('#checkout-affiliate'),
  products: await page.locator('article').count(),
  methods: await page.locator('input[name="method"]').count(),
  errors,
}));
await browser.close();
