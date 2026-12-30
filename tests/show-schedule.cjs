// Lead-up phases, toast timing and layout. Same setup as countdown.cjs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');

async function verifyLeadUpRotations(page, jump, text) {
  // Every slot of every phase: clock first, then its own feature to the end.
  for (const [name, rem] of [['ahead', 216000], ['evening', 21600], ['last hour', 3600]]) {
    const slots = await page.evaluate(s => showSchedule.leadUp(s).slots, rem);
    // Start the days-ahead check one complete rotation before the 6 PM anchor.
    const top = name === 'ahead' ? 21600 + 45 * slots.length : rem;
    assert.deepEqual(slots.filter(s => s.type === 'editorial').map(s => s.editorialId),
      ['artemis', 'worldcup', 'concerts', 'midterms', 'starbase'], name);
    for (let i = 0; i < slots.length; i++) {
      const start = top - 45 * i;
      await jump(start - 1);
      assert.equal(await page.evaluate(() => currentStage), 'clock', `${name} ${i}`);
      for (const offset of [16, 44]) {
        await jump(start - offset);
        assert.deepEqual(await page.evaluate(() => [currentStage, lastSlotIndex]), [slots[i].type, i]);
        assert.doesNotMatch(await text(), /glasses|toast|here’s to 2027/i);
        assert.equal(await page.isVisible('#toast-art'), false);
        if (slots[i].editorialId === 'concerts') {
          assert.deepEqual(await page.locator('.editorial-content :is(h2,p):visible').allTextContents(), [
            'Two Texas stages.', 'A. R. Rahman played Houston’s Jones Hall.', 'July 24–25, 2026',
            'Shreya Ghoshal sang at Sugar Land’s Smart Financial Centre.', 'September 18, 2026'
          ]);
          assert.equal(await page.isVisible('#editorial-media-pane'), false);
        }
      }
    }
  }
}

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

async function verifyFinalRotation(page, jump, text) {
  const cards = ['houston', 'artemis', 'spacecenter', 'worldcup', 'dallas', 'concerts',
    'midterms', 'austin', 'starbase', 'sanantonio', 'ask'];
  const durations = [14, 18, 14, 18, 14, 20, 18, 14, 18, 14, 12];
  assert.deepEqual(await page.evaluate(() => showSchedule.final.map(s => s.landmarkId || s.editorialId || s.kind)), cards);
  let remaining = 300;
  for (const [i, duration] of durations.entries()) {
    for (const delta of [0, 5.99]) {
      await jump(remaining - delta);
      assert.equal(await page.evaluate(() => currentStage), 'clock', 'break before ' + cards[i]);
    }
    remaining -= 6;
    for (const delta of [0, duration - .01]) {
      await jump(remaining - delta);
      const [index, seconds, elapsed] = await page.evaluate(() => [lastSlotIndex, printDuration, printTime]);
      assert.equal(index, i, cards[i]);
      assert.equal(seconds, duration);
      assert.ok(Math.abs(elapsed - delta) < .001);
      if (cards[i] === 'concerts') assert.match(await text(), /Two Texas stages\.[\s\S]*Rahman[\s\S]*Ghoshal/);
    }
    remaining -= duration;
  }
  assert.equal(remaining, 60);
  await jump(remaining);
  assert.match(await text(), /One minute, Houston\./);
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
      // The incoming layer can still be hidden at the start of its crossfade.
      await page.locator('.stage-layer.active').waitFor({ state: 'visible' });
    };
    const text = () => page.evaluate(() => document.querySelector('.stage-layer.active').innerText);

    await verifyLeadUpRotations(page, jump, text);
    console.log('PASS Every lead-up phase cycles all its slots and never toasts');

    // The last lead-up appearance leaves a clock break before the music cue.
    for (const seconds of [360, 345.1, 315, 300.1]) {
      await jump(seconds);
      assert.equal(await page.evaluate(() => currentStage), 'clock', `T-${seconds}`);
    }
    for (const seconds of [345, 315.1]) {
      await jump(seconds);
      assert.match(await text(), /Two Texas stages\./);
    }
    await verifyFinalRotation(page, jump, text);
    console.log('PASS All eleven features and six-second clock breaks fill four minutes exactly');
    await page.keyboard.press('h');
    await page.getByRole('button', { name: /Concerts/ }).click();
    await page.locator('.stage-layer.active #concert-photos').waitFor();
    assert.match(await text(), /Two Texas stages\./);
    assert.equal(await page.locator('[data-asset-id="concerts"]').count(), 0);
    const photos = page.locator('#concert-photos img:visible');
    assert.deepEqual(await photos.evaluateAll(images => images.map(img => [
      img.getAttribute('src'), img.complete && img.naturalWidth > 0, getComputedStyle(img).objectFit
    ])), [['assets/rahman-jones-hall.jpg', true, 'cover'], ['assets/ghoshal-smart-financial-centre.jpg', true, 'cover']]);
    assert.deepEqual(await page.locator('.story-date:visible').evaluateAll(dates =>
      dates.map(date => getComputedStyle(date).color)), ['rgb(234, 179, 70)', 'rgb(234, 179, 70)']);
    await page.getByRole('button', { name: /Midterms/ }).click();
    await page.locator('.stage-layer.active #editorial-custom-img').waitFor();
    assert.match(await text(), /9\.8 million voices/);
    await page.keyboard.press('Escape');
    assert.equal(await photos.count(), 0);
    assert.equal(await page.locator('.story-date:visible').count(), 1);
    assert.equal(await page.isVisible('#editorial-custom-img'), true);
    console.log('PASS Concerts and Midterms shortcuts show the correct cards and clear both concert photos and dates');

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
    await jump(107); // arrive at the toast straight from an editorial print
    for (const seconds of [17.9, 14, 10.1]) {
      await jump(seconds);
      assert.match(await text(), /Here’s to 2027, Houston\.\s+Glasses up\./);
      assert.ok((await page.locator('#toast-art').boundingBox()).height > 1000);
    }
    await jump(9.9);
    assert.equal(await page.isVisible('#toast-art'), false);
    await jump(107);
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
      for (const seconds of [3535, 3255, 180, 65, 14]) {
        await jump(seconds);
        assert.ok(await page.evaluate(() => [...document.querySelectorAll('.stage-layer.active :is(h2,p,li,#concert-photos img)')]
          .filter(el => el.offsetHeight).every(el => {
            const box = el.getBoundingClientRect();
            return box.top > 60 && box.bottom < innerHeight - 20 && box.left >= 0 && box.right <= innerWidth;
          })), `cards fit at ${width}x${height}, T-${seconds}`);
      }
    }
    console.log('PASS Final-ten text clears the dial and rings; lead-up cards fit at four sizes');

    await jump(180);
    for (const [width, height] of [[375,667], [667,375], [390,844], [844,390]]) {
      await page.setViewportSize({ width, height });
      assert.ok(await page.evaluate(() => {
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        const card = box('#editorial-card-container');
        return box('.clock-pill-value').bottom < card.top && card.bottom < box('#mini-clock-badge').top &&
          box('#second-concert .story-date').bottom <= card.bottom && box('#concert-photos').width > 0;
      }), `concert card clears both clocks at ${width}x${height}`);
    }
    console.log('PASS Concert photos and both dates fit between the clocks in portrait and landscape');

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
