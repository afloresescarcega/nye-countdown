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
      window.rehearsal = { starts: [], samples: [], digits: [] };
      AudioBufferSourceNode.prototype.start = function (when, offset) {
        rehearsal.starts.push({ when, offset, duration: this.buffer.duration });
        this.addEventListener('ended', () => { rehearsal.end = -showRemaining; });
        return start.apply(this, arguments);
      };
      const analyser = sound.ctx.createAnalyser();
      sound.master.connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      const target = performance.now() + 308000;
      Date.now = () => TARGET_MIDNIGHT_MS + performance.now() - target;
      let last = Infinity;
      function observe() {
        const rem = (target - performance.now()) / 1000;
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
    const { starts, digits, reveal, end, samples } = await page.evaluate(() => rehearsal);
    const maxDrift = Math.max(...samples.filter(s => s.rem < 300 && s.rem > -40).map(s => Math.abs(s.drift)));
    console.log({ starts, digits, reveal, end, maxDrift });
    assert.deepEqual(errors, []);
    assert.equal(starts.length, 1);
    assert.equal(starts[0].offset, 0);
    assert.deepEqual(digits, ['10','9','8','7','6','5','4','3','2','1']);
    assert.ok(Math.abs(reveal) < .2 && maxDrift < .2);
    assert.ok(Math.abs(end - 40) < .2);
    assert.ok(samples.filter(s => s.rem > 300.2 || s.rem < -40.5).every(s => s.rms === 0));
    for (const boundary of [290, 120, 60, 10, 0, -1, -6, -20, -35]) {
      assert.ok(samples.some(s => s.rem <= boundary && s.rem > boundary - 1.1 && s.rms > .001),
        'Missing music at T minus ' + boundary);
    }
    console.log('PASS One uninterrupted recording across the full live countdown and natural tail');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
