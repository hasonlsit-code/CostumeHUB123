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
  if (await page.$('[data-demo="catalog"]')) {
    await page.goto(base.href + '#/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('main .swiper img[alt="Áo dài Bạch Liên"]');
    await page.type('main input[placeholder]', 'ao dai');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash.includes('/collections?q=') &&
      document.querySelectorAll('main img[alt="Áo dài Bạch Liên"]').length === 1);
    assert.equal(await page.$('main img[alt="Váy dạ hội Ánh Kim"]'), null);
    await page.click('main img[alt="Áo dài Bạch Liên"]');
    await page.waitForSelector('[data-demo="rent"]');
    await page.evaluate(() => Array.from(document.querySelectorAll('button[aria-pressed]'))
      .find(button => button.innerText.trim() === 'M').click());
    await page.click('[data-demo="rent"]');
    await page.waitForSelector('[data-demo="cart"] article');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-demo="confirm"]');
    assert.match(await page.$eval('article', el => el.textContent), /Cỡ M/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await page.click('[data-demo="confirm"]');
    await page.waitForFunction(() => document.querySelector('main h1')?.textContent.includes('Đã hoàn tất'));
    await page.goto(base.href + '#/collections', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelectorAll('main img[src*="/images/homepage/"]').length >= 7);
    console.log('Demo catalog, search, size selection, cart reload and mobile confirmation passed');
  }
  assert.deepEqual(failures, []);
  console.log('Home, navigation, refresh and images passed at ' + base.pathname);
} finally {
  await browser.close();
}
