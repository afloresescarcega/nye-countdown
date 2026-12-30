// Uses an already installed Playwright module and system Chrome. Never installs a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.NYE_TEST_OUTPUT || fs.mkdtempSync(path.join(os.tmpdir(), 'nye-tests-'));
fs.mkdirSync(output, { recursive: true });
const checks = [];
function checked(name) { checks.push(name); console.log(`PASS ${name}`); }

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, offline: true });
    const page = await context.newPage();
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await page.waitForURL('**/lone-star-midnight-2027.html');
    await page.waitForFunction(() => customAssets.videos.every(Boolean) &&
      Object.keys(customAssets.landmarks).length === 5 && Object.keys(customAssets.editorial).length === 4);
    assert.ok(page.url().endsWith('/lone-star-midnight-2027.html'));
    assert.equal(await page.evaluate(() => sound.ctx), null);
    await page.click('#btn-preview-window');
    await page.waitForFunction(() => sound.ctx?.state === 'running' && sound.buffer && sound.hit === 300);
    await page.waitForSelector('#welcome-overlay', { state: 'detached' });
    checked('Direct file://, offline assets, and audio unlock on welcome gesture');

    await page.evaluate(() => { Date.now = () => new Date('2027-01-01T05:00:00Z').getTime(); });
    await page.waitForFunction(() => elMainDigits.textContent === '01:00:00');
    assert.equal(await page.evaluate(() => currentStage), 'clock');
    assert.match(await page.textContent('#local-time-display'), /11:00:00 PM/);
    assert.equal(await page.evaluate(() => TARGET_MIDNIGHT_MS), Date.parse('2027-01-01T06:00:00Z'));
    checked('New York midnight is 11 PM Houston; target remains 06:00 UTC');

    async function jump(seconds, paused = false) {
      await page.evaluate(([s, p]) => setSimTime(s, p), [seconds, paused]);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    }
    await jump(300);
    assert.equal(await page.evaluate(() => currentStage), 'clock');
    await jump(293);
    assert.equal(await page.evaluate(() => activeLandmarkId), 'houston');
    await jump(281);
    assert.equal(await page.evaluate(() => activeLandmarkId), 'houston');
    await jump(279);
    assert.equal(await page.evaluate(() => currentStage), 'clock');
    await jump(70);
    assert.equal(await page.isVisible('#toast-art'), false);
    checked('Final five minutes open with a six-second clock, fourteen seconds of Houston and a clock break');

    // All nine original illustrations, checked at actual TV and laptop sizes.
    const scenes = [287, 265, 243, 221, 199, 151, 129, 107, 85];
    for (const [width, height] of [[1920,1080], [1366,768], [1280,800]]) {
      await page.setViewportSize({ width, height });
      for (const seconds of scenes) {
        await jump(seconds);
        const art = await page.evaluate(() => {
          const img = document.getElementById(currentStage + '-custom-img');
          const r = img.getBoundingClientRect();
          return { fit: getComputedStyle(img).objectFit, transform: getComputedStyle(img).transform,
            ratio: r.width / r.height, natural: img.naturalWidth / img.naturalHeight,
            left: r.left, top: r.top, right: r.right, bottom: r.bottom,
            viewport: [innerWidth, innerHeight] };
        });
        assert.equal(art.fit, 'contain'); assert.equal(art.transform, 'none');
        assert.ok(Math.abs(art.ratio - art.natural) < 0.01);
        assert.ok(art.left >= 0 && art.top >= 65 && art.right <= width && art.bottom <= height - 80);
      }
    }
    checked('All nine originals uncropped at 1920×1080, 1366×768, and 1280×800');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await jump(113);
    await page.waitForTimeout(900);
    const rocket = page.locator('#editorial-media-pane canvas');
    // Chrome can round a few composited color channels differently by one level.
    async function changedPixels(a, b) {
      return page.evaluate(async sources => {
        const images = await Promise.all(sources.map(async src => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + src;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        }));
        const [left, right] = images;
        let changed = 0;
        for (let i = 0; i < left.length; i += 4) {
          if ([0,1,2].some(j => Math.abs(left[i+j] - right[i+j]) > 1)) changed++;
        }
        return changed;
      }, [a.toString('base64'), b.toString('base64')]);
    }
    const first = await rocket.screenshot();
    await page.waitForTimeout(450);
    assert.ok(await changedPixels(first, await rocket.screenshot()) > 1000);
    await jump(107, true);
    await page.waitForTimeout(900);
    assert.equal(await page.locator('#editorial-card-container').evaluate(el => getComputedStyle(el).opacity), '1');
    const held = await rocket.screenshot();
    await page.waitForTimeout(250);
    const after = await rocket.screenshot();
    assert.equal(await changedPixels(held, after), 0);
    await page.screenshot({ path: path.join(output, 'starbase.png') });
    checked('Starbase moves automatically and its artwork freezes on host pause');
    await jump(285);
    const celebrateButton = page.getByRole('button', { name: 'Celebrate with fireworks' });
    await page.evaluate(() => { window.artInputs = 0; addEventListener('art-celebrate', () => artInputs++); });
    await celebrateButton.click();
    await page.locator('body').click({ position: { x: 20, y: 500 } });
    await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => artInputs), 2);
    await page.keyboard.press('h');
    await page.click('#btn-play-pause');
    assert.equal(await celebrateButton.isVisible(), false);
    await page.click('#btn-play-pause');
    await page.waitForFunction(() => !document.querySelector('#stage-landmark button[aria-keyshortcuts="Space"]').hidden);
    await page.click('#btn-close-host');
    await page.screenshot({ path: path.join(output, 'houston.png') });
    await jump(261); await page.screenshot({ path: path.join(output, 'milestone.png') });
    checked('Astra artwork interaction works by pointer and Space');

    await page.keyboard.press('h');
    await jump(43);
    await page.waitForFunction(() => currentStage === 'motion' && elMotionVideo.currentTime >= 4);
    await page.click('#btn-play-pause');
    const videoPaused = await page.evaluate(() => elMotionVideo.currentTime);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => elMotionVideo.paused), true);
    assert.ok(Math.abs(await page.evaluate(() => elMotionVideo.currentTime) - videoPaused) < 0.05);
    await page.click('#btn-play-pause');
    await page.waitForFunction(() => !elMotionVideo.paused);
    checked('Video seeks to the show offset and follows host pause/resume');

    const waitForMusic = () => page.waitForFunction(() => sound.voice &&
      Math.abs(sound.ctx.currentTime - sound.voice.start - (sound.hit - showRemaining)) < .15);
    await jump(5);
    await waitForMusic();
    await page.click('#btn-play-pause');
    const frozen = await page.textContent('#finale-digit');
    await page.waitForTimeout(200);
    assert.equal(await page.textContent('#finale-digit'), frozen);
    assert.equal(await page.evaluate(() => sound.voice), null);
    await page.click('#btn-play-pause');
    await waitForMusic();
    checked('Finale pause holds the digit and resumes the recording at the matching offset');

    // Observe a real-time rehearsal via the same shortcut used by the host.
    await jump(10, true);
    await page.evaluate(() => {
      window.seenDigits = [];
      const observer = new MutationObserver(() => {
        const d = elFinaleDigit.textContent;
        if (seenDigits.at(-1) !== d) seenDigits.push(d);
      });
      observer.observe(elFinaleDigit, { childList: true });
      const stream = sound.ctx.createMediaStreamDestination();
      sound.master.connect(stream);
      window.finaleChunks = [];
      window.recorder = new MediaRecorder(stream.stream);
      recorder.ondataavailable = e => finaleChunks.push(e.data);
      recorder.start();
    });
    await page.click('#last-ten');
    await waitForMusic();
    await page.evaluate(() => { window.opening = sound.voice.source; });
    assert.equal(await page.evaluate(() => hostBar.classList.contains('open')), false);
    await page.waitForFunction(() => elFinaleDigit.textContent === '7');
    await page.screenshot({ path: path.join(output, 'finale.png') });
    await page.waitForFunction(() => currentStage === 'midnight', null, { timeout: 15000 });
    assert.deepEqual(await page.evaluate(() => seenDigits), ['10','9','8','7','6','5','4','3','2','1']);
    assert.equal(await page.evaluate(() => getComputedStyle(stages.finale).opacity), '0');
    await page.screenshot({ path: path.join(output, 'midnight.png') });
    await page.waitForFunction(() => showRemaining < -6);
    assert.ok(await page.evaluate(() => sound.voice?.source === opening && !opening.loop));
    const recorded = await page.evaluate(async () => {
      await new Promise(resolve => { recorder.onstop = resolve; recorder.stop(); });
      return Array.from(new Uint8Array(await new Blob(finaleChunks).arrayBuffer()));
    });
    assert.ok(recorded.length > 10000);
    fs.writeFileSync(path.join(output, 'finale-soundtrack.webm'), Buffer.from(recorded));
    checked('Last 10 seconds shows every digit and one uninterrupted recording across midnight');

    await page.keyboard.press('h');
    await page.click('#btn-play-pause');
    const pausedTime = await page.evaluate(() => showRemaining);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => sound.voice), null);
    assert.equal(await page.evaluate(() => showRemaining), pausedTime);
    await page.click('#btn-play-pause');
    await waitForMusic();
    await page.click('#btn-live-mode');
    await page.waitForFunction(() => currentStage === 'clock');
    assert.equal(await page.evaluate(() => sound.voice), null);
    checked('Midnight pause/resume and return to Live with no stale audio');

    for (const seconds of [285, 43, 5, -2]) {
      await jump(-1);
      await waitForMusic();
      await jump(seconds, true);
      assert.equal(await page.evaluate(() => sound.voice), null);
    }
    await jump(-1);
    await waitForMusic();
    await page.click('#btn-step-back');
    await waitForMusic();
    assert.equal(await page.evaluate(() => currentStage), 'finale');
    await page.click('#btn-step-fwd');
    await waitForMusic();
    assert.equal(await page.evaluate(() => currentStage), 'midnight');
    checked('Paused seeks silence the recording and steps across midnight re-cue it');

    await page.click('#btn-mute');
    await page.waitForFunction(() => sound.muted && sound.master.gain.value < .001);
    await page.locator('#volume-slider').fill('0.35');
    await page.waitForFunction(() => !sound.muted && Math.abs(sound.master.gain.value - .35) < .001);
    await page.locator('#volume-slider').fill('0');
    assert.equal(await page.evaluate(() => sound.volume), 0);
    await page.click('#btn-mute'); await page.click('#btn-mute');
    assert.equal(await page.evaluate(() => sound.volume), 0.7);
    await page.click('#btn-music');
    assert.equal(await page.evaluate(() => sound.voice), null);
    await page.click('#btn-music');
    await waitForMusic();
    checked('Mute, zero-volume recovery, master volume and Music control');

    await page.evaluate(() => sound.ctx.suspend());
    await page.waitForSelector('#audio-retry:not(.hidden)');
    assert.equal(await page.evaluate(() => sound.voice), null);
    await page.click('#audio-retry');
    await waitForMusic();
    checked('A suspended audio context can be re-enabled at the current position');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await jump(43);
    assert.equal(await page.evaluate(() => elMotionVideo.paused), true);
    await jump(5);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.finale-rays')).animationName), 'none');
    assert.equal(await page.evaluate(() => elShockwaves.children.length), 0);
    await jump(-1);
    assert.equal(await page.evaluate(() => particles.length), 0);
    await page.evaluate(() => { resetTransport(); customAssets.videos[0] = null; });
    await jump(43); assert.equal(await page.evaluate(() => motionCanvas.classList.contains('hidden')), false);
    await jump(-1); await waitForMusic();
    await page.click('#btn-live-mode');
    assert.equal(await page.evaluate(() => sound.voice), null);
    checked('Reduced motion and missing video keep the soundtrack synchronized');

    assert.deepEqual(errors, []);
    assert.deepEqual(requests.filter(url => /^https?:/.test(url)), []);
    checked('No page errors and no network requests');
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ checks, errors, networkRequests: 0 }, null, 2));
    console.log(`Artifacts: ${output}`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
