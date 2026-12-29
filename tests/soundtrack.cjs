// Observe actual browser audio starts without playing anything on the host.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

function silence(seconds) {
  const size = seconds * 16000;
  const buffer = Buffer.alloc(44 + size);
  buffer.write('RIFF');
  buffer.writeUInt32LE(size + 36, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(8000, 24);
  buffer.writeUInt32LE(16000, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(size, 40);
  return { name: 'Triumphant Climax.wav', mimeType: 'audio/wav', buffer };
}

function observeAudio() {
  window.starts = [];
  const oscillator = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function () {
    starts.push({ oscillator: true });
    return oscillator.apply(this, arguments);
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
    const result = start.apply(this, arguments);
    const record = { when, offset, duration, length: this.buffer?.duration,
      now: this.context.currentTime, remaining: showRemaining, ended: false };
    this.addEventListener('ended', () => { record.ended = true; });
    starts.push(record);
    return result;
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (!this.muted) starts.push({ media: this.tagName });
    return play.call(this);
  };
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true,
    args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  try {
    const page = await browser.newPage({ offline: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(observeAudio);
    await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    await page.click('#btn-preview-window');
    await page.waitForSelector('#welcome-overlay', { state: 'detached' });
    await page.keyboard.press('h');
    await page.waitForFunction(() => document.querySelector('#hit-time').value === '5:00.000', null, { timeout: 5000 });
    assert.match(await page.textContent('#track-name'), /Triumphant Climax/);
    assert.match(await page.textContent('#track-status'), /11:55:00.000.*40.000 s/);
    const levels = await page.evaluate(() => {
      const buffer = sound.buffer;
      const data = buffer.getChannelData(0);
      function rms(at, duration) {
        const from = Math.round(at * buffer.sampleRate);
        const samples = data.subarray(from, from + Math.round(duration * buffer.sampleRate));
        return Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
      }
      return { duration: buffer.duration, hit: rms(300, .15),
        lead: rms(290, 10), toast: rms(301, 36), decay: rms(339.75, .25),
        phrases: Array.from({ length: 37 }, (_, i) => rms(301 + i, 1)) };
    });
    assert.ok(Math.abs(levels.duration - 340) < .001);
    assert.ok(levels.hit > .1 && levels.toast < levels.lead * .7);
    assert.ok(levels.phrases.every(level => level > .01) && levels.decay < .001,
      'The quieter music must continue past the original decay and resolve naturally');
    console.log('PASS Five-minute cue and audible, gentler music through the toast');
    const jump = async (remaining, paused = false) => {
      await page.evaluate(([time, hold]) => setSimTime(time, hold), [remaining, paused]);
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    };
    const clearStarts = () => page.evaluate(() => { starts.length = 0; });
    const getStarts = () => page.evaluate(() => starts);
    await jump(308);
    await clearStarts();
    await page.click('#preview-start');
    await page.waitForFunction(() => starts.length === 1);
    const [scheduled] = await getStarts();
    assert.equal(scheduled.offset, 0);
    assert.ok(scheduled.when - scheduled.now > 2.7 && scheduled.when - scheduled.now <= 3.1);
    await jump(308);
    await page.waitForFunction(() => starts[0].ended);
    assert.equal((await getStarts()).length, 1);
    console.log('PASS Advance scheduling and cancellation before the first note');
    await clearStarts();
    await jump(293);
    await page.getByRole('button', { name: 'Celebrate with fireworks' }).click();
    await jump(10);
    await jump(-.1);
    const musicOnly = await getStarts();
    assert.equal(musicOnly.length, 3);
    assert.ok(musicOnly.every(item => Math.abs(item.length - 340) < .001 && item.duration === undefined));
    assert.equal(await page.locator('#motion-video').evaluate(el => el.muted), true);
    console.log('PASS The chosen recording is the only sound at scene changes, art clicks, final ten and midnight');
    await page.click('#btn-music');
    await clearStarts();
    await jump(293);
    await page.getByRole('button', { name: 'Celebrate with fireworks' }).click();
    await jump(10);
    await jump(-0.1);
    assert.deepEqual(await page.evaluate(() => starts), [],
      'Music off must silence transitions, art clicks, percussion and midnight fireworks');
    assert.deepEqual(errors, []);
    console.log('PASS Music off prevents all sound sources, including at midnight');
    await jump(5, true);
    await page.click('#btn-music');
    await page.setInputFiles('[data-asset-type="audio"]', silence(32));
    await page.waitForFunction(() => document.querySelector('#hit-time')?.disabled === false, null, { timeout: 3000 });
    assert.equal(await page.inputValue('#hit-time'), '', 'An unknown file must not inherit a cue from its name');
    await jump(3);
    assert.deepEqual(await page.evaluate(() => starts), []);
    for (const invalid of ['0:60', '-0.5', '', '0:32.000', '120', '5s']) {
      await page.locator('#hit-time').fill(invalid);
      await page.click('#apply-hit');
      assert.equal(await page.locator('#hit-time').evaluate(el => el.validity.valid), false);
      assert.deepEqual(await getStarts(), []);
    }
    await page.locator('#hit-time').fill('0:12.750');
    await page.click('#apply-hit');
    await page.waitForFunction(() => starts.length === 1);
    const first = await page.evaluate(() => starts[0]);
    assert.equal(first.length, 32);
    assert.ok(Math.abs(first.offset + first.remaining - (first.when - first.now) - 12.75) < .1);
    assert.equal(await page.locator('#show-scrubber').getAttribute('max'), '320');
    console.log('PASS Custom final hit cues a late join and exposes the complete tail to the scrubber');
    await jump(-15.5);
    assert.ok(Math.abs((await getStarts()).at(-1).offset - 28.25) < .25);
    await clearStarts();
    await jump(-19.5);
    assert.deepEqual(await getStarts(), [], 'No replay after the actual end');
    await jump(3, true);
    await page.locator('#show-scrubber').fill('302');
    assert.deepEqual(await getStarts(), [], 'Paused scrubbing cannot play the audio');
    await page.click('#btn-play-pause');
    await page.waitForFunction(() => starts.length === 1);
    assert.ok(Math.abs((await getStarts())[0].offset - 14.75) < .2);
    await page.locator('#hit-time').fill('15.25');
    await page.click('#apply-hit');
    await page.waitForFunction(() => starts.length === 2 && starts[0].ended);
    assert.equal(await page.inputValue('#hit-time'), '0:15.250');
    const recued = (await getStarts())[1];
    assert.ok(Math.abs(recued.offset + recued.remaining - 15.25) < .2);
    console.log('PASS Post-hit joins, paused scrubbing, resume, cue adjustment and natural end');
    await page.setInputFiles('#track-file', { name: 'broken.wav', mimeType: 'audio/wav', buffer: Buffer.from('bad') });
    await page.waitForFunction(() => document.querySelector('#track-status').textContent.includes('Could not decode'));
    await page.waitForFunction(() => starts.every(item => item.ended));
    await clearStarts();
    await jump(1);
    assert.deepEqual(await getStarts(), [], 'An invalid file must not bring back legacy audio');
    await page.click('#use-fallback');
    await page.waitForFunction(() => starts.length === 1);
    assert.ok(Math.abs((await getStarts())[0].length - 340) < .001);
    console.log('PASS A broken replacement stays silent until the host chooses the fallback');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
