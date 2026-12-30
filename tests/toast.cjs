// Exercise the actual offline canvas paths and the Web Audio output clock.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

// Rasterize each bowl separately on the two pixels straddling the center line.
// This excludes the decorative star, which deliberately spans the point of contact.
function measureFlutes() {
  const canvas = document.getElementById('toast-art');
  const c = canvas.getContext('2d');
  const probe = document.createElement('canvas');
  probe.width = 2;
  probe.height = canvas.height;
  const mask = probe.getContext('2d', { willReadFrequently: true });
  const frames = [];
  const clip = c.clip, stroke = c.stroke;
  let bowl;
  const contact = [];
  let crossed = false;
  function measure(path) {
    const transform = c.getTransform();
    const left = transform.e < canvas.width / 2;
    transform.e -= canvas.width / 2 - 1;
    mask.resetTransform();
    mask.clearRect(0, 0, 2, probe.height);
    mask.setTransform(transform);
    mask.lineWidth = c.lineWidth;
    mask.fill(path);
    mask.stroke(path);
    const data = mask.getImageData(0, 0, 2, probe.height).data;
    const own = left ? 3 : 7;
    const opposite = left ? 7 : 3;
    let touches = false;
    for (let i = 0; i < data.length; i += 8) {
      if (data[i + own] > 127) touches = true;
      if (data[i + opposite] > 127) crossed = true;
    }
    frames.push(touches);
  }
  c.clip = function (path) {
    bowl = path;
    return clip.apply(this, arguments);
  };
  c.stroke = function (path) {
    if (path && path === bowl) measure(path);
    return stroke.apply(this, arguments);
  };
  try {
    for (let frame = 0; frame < 480; frame++) {
      window.drawInsert('editorial', null, frame / 60, false);
      if (frames.at(-1) && frames.at(-2)) contact.push(frame);
    }
  } finally {
    c.clip = clip;
    c.stroke = stroke;
  }
  return { contact, crossed, bowls: frames.length };
}

async function verifyCue(page) {
  await page.evaluate(() => {
    window.taps = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when) {
      if (this.buffer === sound.clinkBuffer) taps.push(when);
      return start.apply(this, arguments);
    };
    setSimTime(13.1);
  });
  await page.waitForFunction(() => sound.clink);
  const result = await page.evaluate(() => {
    const { buffer, clinkBuffer, voice, clink } = sound;
    const rate = buffer.sampleRate;
    const tap = clinkBuffer.getChannelData(0);
    let peak = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const music = buffer.getChannelData(channel);
      for (let i = 0; i < tap.length; i++) peak = Math.max(peak, Math.abs(music[288 * rate + i] + tap[i]));
    }
    window.originalVoice = voice;
    return { offset: taps[0] - voice.start, first: tap.findIndex(x => Math.abs(x) > .01) / rate,
      duration: clink.buffer.duration, peak };
  });
  assert.ok(Math.abs(result.offset - 288) < .001);
  assert.ok(result.first >= 0 && result.first < .002);
  assert.ok(result.peak < 1 && result.duration < 2);
  await page.waitForFunction(() => showRemaining < 9.95);
  assert.ok(await page.evaluate(() => taps.length === 1 && !sound.clink && sound.voice === originalVoice && currentStage === 'finale'));
  console.log('PASS One clink at the contact sample with headroom, ending before ten and no music restart', result);
}

async function verifyTransport(page) {
  const jump = (remaining, pause) => page.evaluate(([s, p]) => {
    setSimTime(s, p);
    return new Promise(requestAnimationFrame);
  }, [remaining, pause]);
  await jump(12.8, false);
  await page.waitForFunction(() => sound.clink);
  await page.keyboard.press('h');
  await page.click('#btn-play-pause');
  assert.ok(await page.evaluate(() => simPaused && !sound.clink && !sound.voice));
  await page.evaluate(() => { taps.length = 0; });
  await jump(12, true);
  await jump(11.9, false);
  await page.waitForFunction(() => sound.voice);
  assert.equal(await page.evaluate(() => taps.length), 0);
  await page.click('#btn-mute');
  await jump(12.4, false);
  await page.waitForFunction(() => showRemaining < 11.9);
  assert.equal(await page.evaluate(() => taps.length), 0);
  await page.click('#btn-mute');
  await page.click('#btn-music');
  await jump(12.4, false);
  await page.waitForFunction(() => showRemaining < 11.9);
  assert.ok(await page.evaluate(() => !sound.voice && !sound.clink && !taps.length));
  await page.click('#btn-music');
  await page.getByRole('button', { name: 'Replay finale' }).click();
  await page.waitForFunction(() => taps.length > 0);
  await page.waitForFunction(() => showRemaining < 11.9);
  assert.equal(await page.evaluate(() => taps.length), 1);
  console.log('PASS Pause cancels the pending tap, mute, music off and late seeks stay quiet, replay taps once');
}

async function verifyOutput(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const result = await page.evaluate(async () => {
    setSimTime(15, true);
    await new Promise(requestAnimationFrame);
    const canvas = document.getElementById('toast-art');
    const still = canvas.toDataURL();
    // Substitute silence only in this tab to hear the tap in isolation at the master.
    const ctx = sound.ctx;
    sound.buffer = ctx.createBuffer(1, ctx.sampleRate * 24, ctx.sampleRate);
    sound.setHit(20);
    sound.setVolume(.35);
    const meter = ctx.createAnalyser();
    sound.master.connect(meter);
    const samples = new Float32Array(meter.fftSize);
    setSimTime(12.6);
    let peak = 0;
    while (showRemaining > 11.6) {
      await new Promise(requestAnimationFrame);
      meter.getFloatTimeDomainData(samples);
      for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    }
    return { peak, frozen: still === canvas.toDataURL() };
  });
  assert.ok(result.frozen, 'the flutes moved with reduced motion enabled');
  assert.ok(result.peak > .05 && result.peak < .2, 'clink missing or too loud at 35% volume');
  console.log('PASS Reduced motion keeps the flutes still and the tap reaches the master at the selected volume');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    await page.goto(pathToFileURL(path.resolve(__dirname, '../lone-star-midnight-2027.html')).href);
    await page.click('#btn-preview-window');
    await page.waitForFunction(() => sound.buffer && sound.clinkBuffer);
    await page.evaluate(() => setSimTime(14, true));
    await page.locator('#toast-art').waitFor();
    const { contact, crossed, bowls } = await page.evaluate(measureFlutes);
    assert.equal(bowls, 960);
    assert.equal(crossed, false, 'flutes crossed the center line');
    assert.deepEqual(contact, [360, 361, 362]);
    console.log('PASS Both flutes touch once at T−12 and stay on their own sides across 480 frames');
    await verifyCue(page);
    await verifyTransport(page);
    await verifyOutput(page);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
