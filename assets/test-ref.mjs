import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://127.0.0.1:8099/store.html?product=xanny-cloud&ref=BLUESKY',
  { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(800);
const value = await page.inputValue('#checkout-affiliate');
const stored = await page.evaluate(() => localStorage.getItem('xanny_ref'));
console.log(JSON.stringify({ value, stored, errors }));
await browser.close();
