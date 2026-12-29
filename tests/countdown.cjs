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
    args: ['--autoplay-policy=user-gesture-required'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, offline: true });
    const page = await context.newPage();
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    await page.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await page.waitForFunction(() => customAssets.midnightAudio && customAssets.videos.every(Boolean) &&
      Object.keys(customAssets.landmarks).length === 5 && Object.keys(customAssets.editorial).length === 4);
    assert.ok(page.url().endsWith('/lone-star-midnight-2027.html'));
    assert.equal(await page.evaluate(() => customAssets.midnightAudio), 'assets/houston-jubilee.m4a');
    assert.equal(await page.evaluate(() => sound.ctx), null);
    await page.click('#btn-preview-window');
    await page.waitForFunction(() => sound.ctx?.state === 'running');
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
    await jump(277);
    assert.equal(await page.evaluate(() => activeLandmarkId), 'houston');
    await jump(70);
    assert.equal(await page.isVisible('#toast-art'), false);
    checked('Final five minutes open on the clock, then hold each print for 18s');

    // All nine original illustrations, checked at actual TV and laptop sizes.
    const scenes = [285, 261, 237, 213, 189, 165, 141, 117, 93];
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
    await jump(120);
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
    await jump(117, true);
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

    await jump(36.5);
    await page.waitForFunction(() => sound.score?.loop);
    await page.evaluate(() => { window.opening = sound.score; });
    await page.waitForFunction(() => sound.score && !sound.score.loop);
    assert.ok(await page.evaluate(() => opening === sound.score && sound.musicSources.size === 1));
    checked('The overture leaves its loop without restarting or doubling the strings');

    await jump(5);
    await page.waitForFunction(() => sound.musicSources.has(sound.score) && sound.sources.has(sound.strikes));
    await page.evaluate(() => { window.percussion = sound.strikes; });
    await page.click('#btn-music');
    assert.ok(await page.evaluate(() => !sound.musicSources.size && sound.sources.has(percussion)));
    await page.click('#btn-music');
    await page.waitForFunction(() => sound.musicSources.has(sound.score));
    assert.ok(await page.evaluate(() => percussion === sound.strikes && !sound.score.loop));
    checked('Music toggles independently without restarting countdown percussion');
    await page.click('#btn-play-pause');
    const frozen = await page.textContent('#finale-digit');
    await page.waitForTimeout(200);
    assert.equal(await page.textContent('#finale-digit'), frozen);
    assert.equal(await page.evaluate(() => sound.sources.size), 0);
    await page.click('#btn-play-pause');
    await page.waitForFunction(() => sound.musicSources.has(sound.score) && sound.sources.has(sound.strikes));
    checked('Finale pause holds the digit, stops voices, and resumes both orchestral parts');

    // Observe a complete real-time 10..1 finale, including its audio output.
    await page.click('#btn-close-host');
    await page.evaluate(() => {
      window.seenDigits = [];
      window.midnightPlays = 0;
      const old = sound.playMidnightTrack.bind(sound);
      sound.playMidnightTrack = (...args) => { midnightPlays++; return old(...args); };
      const observer = new MutationObserver(() => {
        const d = elFinaleDigit.textContent;
        if (seenDigits.at(-1) !== d) seenDigits.push(d);
      });
      observer.observe(elFinaleDigit, { childList: true });
      const stream = sound.ctx.createMediaStreamDestination();
      sound.output.connect(stream);
      window.finaleChunks = [];
      window.recorder = new MediaRecorder(stream.stream);
      recorder.ondataavailable = e => finaleChunks.push(e.data);
      recorder.start();
      setSimTime(10);
    });
    await page.waitForFunction(() => elFinaleDigit.textContent === '7');
    await page.screenshot({ path: path.join(output, 'finale.png') });
    await page.waitForFunction(() => currentStage === 'midnight' && !sound.media.paused, null, { timeout: 15000 });
    assert.deepEqual(await page.evaluate(() => seenDigits), ['10','9','8','7','6','5','4','3','2','1']);
    assert.equal(await page.evaluate(() => midnightPlays), 1);
    assert.equal(await page.evaluate(() => getComputedStyle(stages.finale).opacity), '0');
    await page.screenshot({ path: path.join(output, 'midnight.png') });
    const recorded = await page.evaluate(async () => {
      await new Promise(resolve => { recorder.onstop = resolve; recorder.stop(); });
      return Array.from(new Uint8Array(await new Blob(finaleChunks).arrayBuffer()));
    });
    fs.writeFileSync(path.join(output, 'finale-orchestra.webm'), Buffer.from(recorded));
    checked('Real-time 10→1 appears in order; midnight fires once with local music');

    await page.keyboard.press('h');
    await page.click('#btn-play-pause');
    const pausedTime = await page.evaluate(() => sound.media.currentTime);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => sound.media.paused), true);
    assert.ok(Math.abs(await page.evaluate(() => sound.media.currentTime) - pausedTime) < 0.05);
    await page.click('#btn-play-pause');
    await page.waitForFunction(() => !sound.media.paused);
    await page.click('#btn-live-mode');
    assert.deepEqual(await page.evaluate(() => [sound.media.paused, sound.media.currentTime, sound.sources.size]), [true,0,0]);
    await page.waitForFunction(() => currentStage === 'clock');
    checked('Midnight pause/resume and Live stop/rewind immediately; no finale tails');

    for (const seconds of [285, 43, 5, -2]) {
      await jump(-1); await page.waitForFunction(() => !sound.media.paused);
      await jump(seconds, true);
      assert.deepEqual(await page.evaluate(() => [sound.media.paused, sound.media.currentTime, sound.sources.size]), [true,0,0]);
    }
    await jump(-1); await page.waitForFunction(() => !sound.media.paused);
    await page.click('#btn-step-back');
    assert.equal(await page.evaluate(() => sound.media.currentTime), 0);
    assert.equal(await page.evaluate(() => sound.media.paused), true);
    checked('Reset/replay, backwards steps, and seeks cancel midnight music and pending audio');

    await jump(-1); await page.waitForFunction(() => !sound.media.paused);
    await page.click('#btn-mute');
    assert.equal(await page.evaluate(() => sound.media.muted && sound.muted), true);
    await page.locator('#volume-slider').fill('0.35');
    assert.deepEqual(await page.evaluate(() => [sound.muted, sound.media.muted, sound.media.volume]), [false,false,0.35]);
    await page.locator('#volume-slider').fill('0');
    await page.click('#btn-mute'); await page.click('#btn-mute');
    assert.equal(await page.evaluate(() => sound.volume), 0.7);
    await page.click('#btn-music');
    assert.equal(await page.evaluate(() => sound.media.paused && sound.musicSources.size === 0), true);
    await page.click('#btn-music'); await page.waitForFunction(() => !sound.media.paused);
    checked('Mute, zero-volume recovery, master volume, and independent Music control');

    await page.evaluate(() => sound.ctx.suspend());
    await page.waitForSelector('#audio-retry:not(.hidden)');
    await page.click('#audio-retry'); await page.waitForFunction(() => sound.ctx.state === 'running');
    await page.evaluate(() => {
      sound.stopAll(); window.realPlay = sound.media.play.bind(sound.media);
      sound.media.play = () => Promise.reject(new DOMException('Blocked for test', 'NotAllowedError'));
      midnightTriggered = false;
    });
    await page.waitForFunction(() => sound.mediaBlocked);
    await page.evaluate(() => { sound.media.play = realPlay; });
    await page.click('#audio-retry'); await page.waitForFunction(() => !sound.media.paused && !sound.mediaBlocked);
    checked('Suspended AudioContext and blocked media expose a usable sound retry');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await jump(43);
    assert.equal(await page.evaluate(() => elMotionVideo.paused), true);
    await jump(5);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.finale-rays')).animationName), 'none');
    assert.equal(await page.evaluate(() => elShockwaves.children.length), 0);
    await jump(-1);
    assert.equal(await page.evaluate(() => particles.length), 0);
    await page.evaluate(() => { resetTransport(); customAssets.midnightAudio = null; customAssets.videos[0] = null; });
    await jump(43); assert.equal(await page.evaluate(() => motionCanvas.classList.contains('hidden')), false);
    await jump(-1); assert.ok(await page.evaluate(() => sound.sources.size) > 0);
    await page.click('#btn-live-mode');
    assert.equal(await page.evaluate(() => sound.sources.size), 0);
    checked('Reduced motion and missing video/music fallbacks keep working');

    assert.deepEqual(errors, []);
    assert.deepEqual(requests.filter(url => /^https?:/.test(url)), []);
    checked('No page errors and no network requests');
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify({ checks, errors, networkRequests: 0 }, null, 2));
    console.log(`Artifacts: ${output}`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
