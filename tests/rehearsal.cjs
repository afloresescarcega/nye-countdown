// Optional full-length rehearsal. Only this isolated page's live clock is shifted.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../lone-star-midnight-2027.html')).href);
    await page.click('#btn-preview-window');
    await page.waitForFunction(() => sound.buffer && sound.ctx.state === 'running');
    await page.evaluate(() => {
      const start = AudioBufferSourceNode.prototype.start;
      const rehearsal = { starts: [], samples: [], digits: [], stages: [] };
      globalThis.rehearsal = rehearsal;
      AudioBufferSourceNode.prototype.start = function (when, offset) {
        const music = this.buffer === sound.buffer;
        rehearsal.starts.push({ when, offset, duration: this.buffer.duration, music, clink: this.buffer === sound.clinkBuffer });
        if (music) this.addEventListener('ended', () => { rehearsal.end = -showRemaining; });
        return start.apply(this, arguments);
      };
      const analyser = sound.ctx.createAnalyser();
      sound.master.connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      const target = performance.now() + 308000;
      Date.now = () => TARGET_MIDNIGHT_MS + performance.now() - target;
      let last = Infinity;
      function recordStage() {
        if (showRemaining > 300 || showRemaining <= 0) return;
        const card = SHOW_SLOTS[lastSlotIndex];
        let name = currentStage;
        if (card) name = card.landmarkId || card.editorialId || card.kind;
        else if (currentStage === 'motion') name = 'film' + activeMotionIdx;
        else if (currentStage === 'editorial') name = 'toast';
        if (rehearsal.stages.at(-1)?.name !== name) rehearsal.stages.push({ name, at: showRemaining });
      }
      function observe() {
        const rem = (target - performance.now()) / 1000;
        recordStage();
        const digit = elFinaleDigit.textContent;
        if (currentStage === 'finale' && rehearsal.digits.at(-1) !== digit) rehearsal.digits.push(digit);
        if (currentStage === 'midnight' && rehearsal.reveal === undefined) rehearsal.reveal = -rem;
        if (rem < last - (rem < 12 ? .05 : 1)) {
          analyser.getFloatTimeDomainData(data);
          const rms = Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length);
          const stamp = sound.ctx.getOutputTimestamp();
          const rendered = stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000;
          const position = rendered - rehearsal.starts[0]?.when;
          rehearsal.samples.push({ rem, rms, drift: position + rem - 300 });
          last = rem;
        }
        if (rem > -42) requestAnimationFrame(observe);
        else rehearsal.done = true;
      }
      requestAnimationFrame(observe);
    });
    await page.waitForFunction(() => rehearsal.done, null, { timeout: 370000, polling: 500 });
    const { starts, digits, reveal, end, samples, stages } = await page.evaluate(() => rehearsal);
    const maxDrift = Math.max(...samples.filter(s => s.rem < 300 && s.rem > -40).map(s => Math.abs(s.drift)));
    console.log({ starts, digits, reveal, end, maxDrift, stages });
    assert.deepEqual(errors, []);
    assert.equal(starts.length, 2);
    assert.ok(starts[0].music && starts[1].clink);
    assert.ok(Math.abs(starts[1].when - starts[0].when - 288) < .001);
    assert.equal(starts[0].offset, 0);
    const cards = ['houston','artemis','spacecenter','worldcup','dallas','concerts','midterms','austin','starbase','sanantonio','ask'];
    assert.deepEqual(stages.map(s => s.name), [
      ...cards.flatMap(card => ['clock', card]), 'clock', 'film0', 'clock', 'film1', 'toast', 'finale'
    ]);
    const cues = [300,294,280,274,256,250,236,230,212,206,192,186,166,160,142,136,122,116,98,92,78,72,60,48,38,28,18,10];
    stages.forEach(({ name, at }, i) => assert.ok(Math.abs(at - cues[i]) < .2, `${name} started at T-${at}`));
    assert.deepEqual(digits, ['10','9','8','7','6','5','4','3','2','1']);
    assert.ok(Math.abs(reveal) < .2 && maxDrift < .2);
    assert.ok(Math.abs(end - 40) < .2);
    assert.ok(samples.filter(s => s.rem > 300.2 || s.rem < -40.5).every(s => s.rms === 0));
    for (const boundary of [290, 120, 60, 10, 0, -1, -6, -20, -35]) {
      assert.ok(samples.some(s => s.rem <= boundary && s.rem > boundary - 1.1 && s.rms > .001),
        'Missing music at T minus ' + boundary);
    }
    console.log('PASS All live transitions, one tap at T−12 and uninterrupted music through midnight and its natural tail');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
