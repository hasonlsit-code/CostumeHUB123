// Exercise the built app under the same subdirectory used on GitHub Pages.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';

const base = new URL(process.argv[2]);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_BIN,
  args: process.env.GITHUB_ACTIONS ? ['--no-sandbox'] : [],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === base.origin && response.status() >= 400) {
      failures.push(response.status() + ' ' + url.pathname);
    }
  });
  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.origin === base.origin || url.protocol === 'data:' || url.protocol === 'blob:') {
      return request.continue();
    }
    if (['127.0.0.1', 'localhost'].includes(url.hostname)) failures.push(url.origin);
    return request.abort();
  });
  await page.goto(base.href, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main input[placeholder]');
  await page.waitForSelector('header a[href="#/about"]');
  await page.click('header a[href="#/about"]');
  await page.waitForSelector('main a[href="#/collections"]');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main a[href="#/collections"]');
  await page.waitForFunction(() => [...document.querySelectorAll('main img')].some(img =>
    img.src.includes('/images/homepage/') && img.naturalWidth > 0
  ));
  assert.deepEqual(failures, []);
  console.log('Home, navigation, refresh and images passed at ' + base.pathname);
} finally {
  await browser.close();
}
