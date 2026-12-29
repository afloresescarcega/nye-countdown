// Lead-up phases, toast timing and layout. Same setup as countdown.cjs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');

async function verifyCreditLayout(page, credit) {
  for (const [width, height] of [[3840,2160], [1920,1080], [1366,768], [320,568], [568,320], [844,390]]) {
    await page.setViewportSize({ width, height });
    const { lines, left, right, bottom, size } = await credit.evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const { left, right, bottom } = range.getBoundingClientRect();
      const size = Number.parseFloat(getComputedStyle(el).fontSize);
      return { lines: range.getClientRects().length, left, right, bottom, size };
    });
    assert.equal(lines, 1, `credit wraps at ${width}x${height}`);
    assert.ok(left >= 0 && right <= width && bottom < height, `credit clipped at ${width}x${height}`);
    assert.ok(size >= Math.max(16, Math.min(width, height) * .02), `credit too small at ${width}x${height}`);
    const label = await page.locator('.location-pill').boundingBox();
    const title = await page.locator('.midnight-title').boundingBox();
    assert.ok(title.y >= label.y + label.height, `greeting overlaps header at ${width}x${height}`);
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 }, offline: true })).newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(root, 'lone-star-midnight-2027.html')).href);
    await page.waitForFunction(() => customAssets.videos.every(Boolean) &&
      Object.keys(customAssets.landmarks).length === 5 && Object.keys(customAssets.editorial).length === 4);
    await page.click('#btn-preview-window');
    await page.waitForSelector('#welcome-overlay', { state: 'detached' });
    const jump = async seconds => {
      await page.evaluate(s => setSimTime(s, true), seconds);
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    };
    const text = () => page.evaluate(() => document.querySelector('.stage-layer.active').innerText);

    // Every slot of every phase: clock first, then its own feature to the end.
    for (const [name, top] of [['ahead', 21600 + 450 * 430], ['evening', 21600], ['last hour', 3600]]) {
      const slots = await page.evaluate(rem => showSchedule.leadUp(rem).slots, top - 1);
      for (let i = 0; i < slots.length; i++) {
        const start = top - 45 * i;
        await jump(start - 1);
        assert.equal(await page.evaluate(() => currentStage), 'clock', `${name} ${i}`);
        for (const offset of [16, 44]) {
          await jump(start - offset);
          assert.deepEqual(await page.evaluate(() => [currentStage, lastSlotIndex]), [slots[i].type, i]);
          assert.doesNotMatch(await text(), /glasses|toast|here’s to 2027/i);
          assert.equal(await page.isVisible('#toast-art'), false);
        }
      }
    }
    console.log('PASS Every lead-up phase cycles all its slots and never toasts');

    const subtitles = await page.evaluate(() =>
      [216000, 90000, 80000, 20000, 3000, 200].map(showSchedule.subtitle));
    assert.deepEqual(subtitles, ['New Year’s Eve is in 2 days.', 'New Year’s Eve is tomorrow.',
      'It’s New Year’s Eve, Houston.', 'Tonight, Houston.', 'The last hour of 2026.', 'Almost our time, Houston.']);
    // Offsets against the browser's own time zone database.
    const zones = ['Pacific/Kiritimati','Pacific/Auckland','Australia/Sydney','Asia/Tokyo','Asia/Manila','Asia/Bangkok',
      'Asia/Kolkata','Asia/Dubai','Africa/Nairobi','Africa/Johannesburg','Africa/Lagos','Europe/London',
      'America/Sao_Paulo','America/Santo_Domingo','America/New_York','America/Chicago'];
    assert.ok((await page.evaluate(names => names.map((timeZone, i) => new Intl.DateTimeFormat('en-GB', { timeZone,
      dateStyle: 'short', timeStyle: 'medium' }).format(showSchedule.cities[i].at)), zones))
      .every(label => label === '01/01/2027, 00:00:00'));
    const rows = at => page.evaluate(ms => showSchedule.midnightRows(ms).map(city => city.name), at);
    const midnight = Date.parse('2027-01-01T06:00:00Z');
    assert.deepEqual(await rows(midnight - 3500e3), ['London', 'Rio de Janeiro', 'Santo Domingo', 'New York', 'Houston']);
    for (let hours = 60; hours >= -1; hours--) {
      const names = await rows(midnight - hours * 3600e3);
      assert.equal(new Set(names).size, 5);
      assert.equal(names.at(-1), 'Houston');
    }
    console.log('PASS Day-aware copy and world midnights match real time zones');

    await jump(18.5);
    assert.equal(await page.evaluate(() => currentStage), 'motion');
    await jump(117); // arrive at the toast straight from an editorial print
    for (const seconds of [17.9, 14, 10.1]) {
      await jump(seconds);
      assert.match(await text(), /Here’s to 2027, Houston\.\s+Glasses up\./);
      assert.ok((await page.locator('#toast-art').boundingBox()).height > 1000);
    }
    await jump(9.9);
    assert.equal(await page.isVisible('#toast-art'), false);
    await jump(117);
    assert.equal(await page.isVisible('#toast-art'), false);
    assert.equal(await page.locator('#editorial-custom-img').isVisible(), true);
    assert.equal(await page.locator('.toast-card').count(), 0);
    console.log('PASS The toast holds T−18 to T−10 and leaves no layout behind');

    for (const [width, height] of [[1920,1080], [1366,768], [1280,800], [3840,2160]]) {
      await page.setViewportSize({ width, height });
      for (const seconds of [9.5, 2.5]) {
        await jump(seconds);
        const [digit, cheer] = await page.evaluate(() => ['finale-digit', 'finale-cheer'].map(id => {
          const range = document.createRange();
          range.selectNodeContents(document.getElementById(id));
          const { left, top, right, bottom } = range.getBoundingClientRect();
          return { left, top, right, bottom };
        }));
        // Dial outer edge in art-motion.js: y 168 of 225.
        assert.ok(cheer.top > height * 168 / 225, 'cheer clears the dial');
        assert.ok(cheer.top > height * .449 + height * .5 * .5 * 1.3, 'cheer clears the rings');
        assert.ok(digit.bottom < cheer.top);
        assert.ok(cheer.left > 0 && cheer.right < width && cheer.bottom <= height);
      }
      for (const seconds of [3535, 65, 14]) {
        await jump(seconds);
        assert.ok(await page.evaluate(() => [...document.querySelectorAll('.stage-layer.active :is(h2,p,li)')]
          .filter(el => el.offsetHeight).every(el => {
            const box = el.getBoundingClientRect();
            return box.top > 60 && box.bottom < innerHeight - 20 && box.left >= 0 && box.right <= innerWidth;
          })), `cards fit at ${width}x${height}, T-${seconds}`);
      }
    }
    console.log('PASS Final-ten text clears the dial and rings; lead-up cards fit at four sizes');

    const credit = page.locator('.midnight-credit');
    await jump(0.1);
    assert.equal(await credit.isVisible(), false);
    await jump(0);
    assert.match(await text(), /Here’s to all of us\.\nMade by Alex and Mishaal$/);
    await verifyCreditLayout(page, credit);
    console.log('PASS Midnight adds a single-line credit directly below the greeting');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
