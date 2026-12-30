// Headless, offline scene and player regressions. Run with the same Playwright setup as countdown.cjs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const films = ['liftoff', 'across'];

function inspectFrames({ key, duration }) {
  const S = window.TexasScenes;
  const width = 480,
    height = 270;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  // Pin Chrome's raster backend across the readbacks. A switch after the
  // first frame changes anti-aliasing on thin spokes despite identical paths.
  const c = canvas.getContext('2d', { willReadFrequently: false });
  const cameras = new Set();
  const project = S.Camera.prototype.point;
  let firstCamera;
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  S.Camera.prototype.point = function (...args) {
    cameras.add(this);
    firstCamera ??= this;
    return project.apply(this, args);
  };
  CanvasRenderingContext2D.prototype.drawImage = function (src, ...args) {
    if (src instanceof HTMLImageElement || src instanceof HTMLVideoElement) {
      throw new Error(key + ' sampled external artwork');
    }
    return draw.call(this, src, ...args);
  };
  function sample(time, progress) {
    firstCamera = null;
    c.save();
    c.clearRect(0, 0, width, height);
    if (progress === undefined) S.render(c, key, time, duration);
    else {
      // Freeze the performers and the sky, then move only the camera and the
      // subjects following a route. A change in the fireworks alone cannot pass.
      c.scale(width / 1200, height / 675);
      S.scenes[key](c, time, progress);
    }
    c.restore();
    const data = c.getImageData(0, 0, width, height).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] !== 255) throw new Error(key + ' has uncovered pixels at ' + time);
    }
    return data;
  }
  // Two markers coincide in the opening view. An ordinary 2D pan or zoom
  // leaves them together. A camera travelling through the scene separates them.
  function parallax() {
    const near = firstCamera.point(744, 568, 0.9);
    const far = firstCamera.point(744, 568, 0.22);
    return [near[0] - far[0], near[1] - far[1]];
  }
  function difference(a, b, from = 0, to = 1) {
    const start = Math.floor(height * from) * width * 4,
      end = Math.floor(height * to) * width * 4;
    let changed = 0;
    for (let i = start; i < end; i += 4) {
      const delta = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (delta > 24) changed++;
    }
    return (changed * 4) / (end - start);
  }
  try {
    const middle = sample(duration / 2);
    sample(0);
    sample(duration);
    const replay = sample(duration / 2);
    const from = sample(4, 0.02);
    const initial = parallax();
    const to = sample(4, 0.98);
    const final = parallax();
    const ambient = sample(5, 0.98);
    return {
      replay: difference(middle, replay),
      middle: difference(from, to, 0.3, 0.73),
      foreground: difference(from, to, 0.73, 1),
      ambient: difference(to, ambient),
      parallax: Math.hypot(final[0] - initial[0], final[1] - initial[1]),
      cameras: cameras.size,
      maxDolly: Math.max(...Array.from(cameras, cam => Math.abs(cam.dolly)))
    };
  } finally {
    S.Camera.prototype.point = project;
    CanvasRenderingContext2D.prototype.drawImage = draw;
  }
}

function checkRoutes() {
  const S = window.TexasScenes;
  const results = {};
  // Both channels run from the horizon toward the viewer, so a binary search
  // locates the two stone edges level with each point along the hull.
  function clearance(route, [x, y]) {
    let a = 0,
      b = 1;
    for (let j = 0; j < 16; j++) {
      const mid = (a + b) / 2;
      if (route(mid, 0)[1] < y) a = mid;
      else b = mid;
    }
    return Math.min(x - route(b, 0)[0], route(b, 1)[0] - x);
  }
  function separation(a, b) {
    // Separating axis test. A positive distance means clear water between hulls.
    return Math.max(
      ...a.map(([x, y], i) => {
        const [nx, ny] = a[(i + 1) % a.length];
        const len = Math.hypot(nx - x, ny - y);
        const project = ([u, v]) => ((u - x) * (ny - y) - (v - y) * (nx - x)) / len;
        const left = a.map(project),
          right = b.map(project);
        return Math.max(Math.min(...left) - Math.max(...right), Math.min(...right) - Math.max(...left));
      })
    );
  }
  for (const [city, { route, camera, fleet }] of Object.entries(S.waterways)) {
    const cam = new S.Camera(camera.horizon, camera.unit);
    let bank = Infinity,
      between = Infinity,
      speed = 0;
    const first = fleet(0).map(boat => route(boat.u, boat.lane));
    const last = fleet(1).map(boat => route(boat.u, boat.lane));
    const travel = Math.min(...last.map(([x, y], i) => Math.hypot(x - first[i][0], y - first[i][1])));
    let prev;
    for (let i = 0; i <= 600; i++) {
      const p = i / 600;
      const hulls = fleet(p).map(boat => S.ferryPose(cam, route, boat, 18 * p).waterline);
      for (const [index, hull] of hulls.entries()) {
        if (prev)
          speed = Math.max(speed, ...hull.map(([x, y], j) => Math.hypot(x - prev[index][j][0], y - prev[index][j][1])));
        for (const [j, pt] of hull.entries()) {
          const next = hull[(j + 1) % hull.length];
          for (const q of [0, 0.25, 0.5, 0.75]) {
            const sample = pt.map((x, k) => x + (next[k] - x) * q);
            bank = Math.min(bank, clearance(route, sample));
          }
        }
        for (const other of hulls.slice(index + 1)) {
          between = Math.min(between, Math.max(separation(hull, other), separation(other, hull)));
        }
      }
      prev = hulls;
    }
    results[city] = { bank, between, speed, travel };
  }
  return results;
}

// Freeze camera travel, advance local time and compare the actual pavement and
// water pixels on either side of the coping. Moving a cutout would drag both.
function riverMotion() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const { route } = TexasScenes.waterways.sanantonio;
  function pixels(t) {
    TexasScenes.scenes.sanantonio(c, t, 0);
    return c.getImageData(0, 0, 1200, 675).data;
  }
  const a = pixels(1.1);
  const b = pixels(4.7);
  function changes(inland) {
    let total = 0;
    let changed = 0;
    for (const side of [0, 1]) {
      for (let j = 0; j < 70; j++) {
        const [x, y] = route(0.7 + 0.003 * j, side);
        for (let offset = 4; offset < 29; offset++) {
          const col = Math.round(x) + (side === 1 ? 1 : -1) * (inland ? offset : -5 * offset);
          const index = (Math.round(y) * 1200 + col) * 4;
          if (Math.abs(a[index] - b[index]) + Math.abs(a[index + 1] - b[index + 1]) > 10) changed++;
          total++;
        }
      }
    }
    return changed / total;
  }
  return { bank: changes(true), water: changes(false) };
}

function beamMotion() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const c = canvas.getContext('2d');
  const gradient = c.createLinearGradient.bind(c);
  const beams = [];
  c.createLinearGradient = (x, y, tx, ty) => {
    // Observe the long upward cones in canvas space, including any transform
    // leaked from the rotating fireworks.
    if (y - ty > 400) {
      const world = c.getTransform();
      const foot = world.transformPoint({ x, y });
      const end = world.transformPoint({ x: tx, y: ty });
      beams.push({ foot: [foot.x, foot.y], end: [end.x, end.y] });
    }
    return gradient(x, y, tx, ty);
  };
  return [1, 3, 6].map(t => {
    TexasScenes.scenes.starbase(c, t, 0.46);
    return beams.splice(0);
  });
}

function cityBounds() {
  const stage = currentStage;
  const caption = document.querySelector(stage === 'midnight' ? '.midnight-city' : '#clock-subtitle');
  const space = 1 - caption.getBoundingClientRect().bottom / innerHeight;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  return [0, 0.5, 1].map(p => {
    c.clearRect(0, 0, 1200, 675);
    TexasScenes.clock(c, 4, p, stage === 'midnight', space);
    const data = c.getImageData(0, 0, 1200, 675).data;
    const row = Math.floor(data.findIndex((v, i) => i % 4 === 3 && v === 255) / (4 * 1200));
    return { coverage: 1 - row / 675, space };
  });
}

async function verifyPlayer(page) {
  const jump = async s => {
    await page.evaluate(seconds => setSimTime(seconds, true), s);
    await page.evaluate(async () => {
      for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
    });
  };
  const view = () =>
    page.evaluate(() => {
      const isFilm = currentStage === 'motion';
      const media = document.getElementById(isFilm ? 'motion-video' : currentStage + '-custom-img');
      const art = isFilm ? document.getElementById('film-art') : media.nextElementSibling;
      const box = art.getBoundingClientRect();
      const source = media.getBoundingClientRect();
      const visible = Boolean(box.width && box.height);
      const opaque = visible && art.getContext('2d').getImageData(0, 0, 1, 1).data[3] === 255;
      return {
        opaque,
        visible,
        original: media.style.opacity !== '0',
        matches: ['left', 'top', 'width', 'height'].every(k => Math.abs(box[k] - source[k]) < 1),
        width: box.width,
        height: box.height,
        src: media.getAttribute('src')
      };
    });
  const slots = await page.evaluate(() => {
    let remaining = 300;
    return SHOW_SLOTS.map(slot => {
      remaining -= 6 + slot.duration;
      return { id: slot.landmarkId || slot.editorialId, time: remaining + slot.duration / 2 };
    });
  });
  for (const { id, time } of slots) {
    if (!id || id === 'concerts') continue;
    await jump(time);
    const state = await view();
    assert.equal(state.src, 'assets/' + id + '.jpg');
    assert.ok(state.opaque && state.matches && !state.original, id + ' missed its canvas or changed framing');
  }
  for (const s of [43, 23]) {
    await jump(s);
    const state = await view();
    assert.ok(state.opaque && state.matches && !state.original, 'film does not fill the poster');
  }
  console.log('PASS All eleven built-in scenes replace their media in the offline player');

  // Seek straight from the long Houston card to the short cut at exactly
  // nine seconds in. The cache has to account for the different camera speed.
  const snapshot = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('#landmark-custom-img').nextElementSibling;
      const sample = document.createElement('canvas');
      sample.width = 128;
      sample.height = 72;
      const c = sample.getContext('2d', { willReadFrequently: true });
      c.drawImage(canvas, 0, 0, 128, 72);
      return Array.from(c.getImageData(0, 0, 128, 72).data);
    });
  const difference = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length;
  await jump(21600 - 15 - 9);
  const long = await snapshot();
  await jump(285);
  const short = await snapshot();
  const shift = difference(long, short);
  assert.ok(shift > 5, 'stale 30-second camera position on 14-second card. Pixel delta ' + shift);
  await jump(21600 - 15 - 9);
  const replay = difference(long, await snapshot());
  assert.ok(replay < 0.5, 'same long shot did not replay in the same place. Pixel delta ' + replay);

  await page.evaluate(() => {
    const clock = TexasScenes.clock;
    TexasScenes.clock = (c, t, p, ...args) => {
      window.lastCityProgress = p;
      return clock(c, t, p, ...args);
    };
  });
  for (const seconds of [297, 54, 33, 21592.5, 54]) {
    await jump(seconds);
    assert.equal(await page.evaluate(() => window.lastCityProgress), 0.5, 'wrong camera position at ' + seconds);
  }
  console.log('PASS All clock lengths and both feature lengths seek to the intended camera position');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const s of [23, 285, 107]) {
    await jump(s);
    const state = await view();
    assert.ok(!state.visible && state.original, 'reduced-motion fallback');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => document.querySelector('#editorial-custom-img').style.opacity === '0');
  await page.evaluate(async () => {
    const img = document.createElement('canvas');
    img.width = 100;
    img.height = 150;
    const blob = await new Promise(resolve => img.toBlob(resolve));
    customAssets.landmarks.houston = URL.createObjectURL(blob);
    customAssets.videos[1] = customAssets.videos[0];
  });
  await jump(285);
  await page.waitForFunction(() => document.querySelector('#landmark-custom-img').naturalWidth === 100);
  const replacement = await view();
  assert.ok(replacement.visible && !replacement.opaque && replacement.original);
  assert.ok(Math.abs(replacement.width / replacement.height - 2 / 3) < 0.01, 'custom portrait must use contain');
  await jump(23);
  assert.ok((await view()).original, 'replacement video must be visible');
  await page.evaluate(() => {
    URL.revokeObjectURL(customAssets.landmarks.houston);
    customAssets.landmarks.houston = null;
  });
  await jump(199);
  await jump(285);
  assert.equal((await view()).visible, false, 'missing landmark retained a stale canvas');
  console.log('PASS Reduced motion, portrait artwork, replacement video and missing artwork use their fallbacks');

  for (const [width, height] of [
    [1366, 768],
    [1280, 800],
    [1920, 1080],
    [3840, 2160]
  ]) {
    await page.setViewportSize({ width, height });
    for (const seconds of [294.1, -21]) {
      await jump(seconds);
      const heights = await page.evaluate(cityBounds);
      for (const { coverage, space } of heights) {
        assert.ok(coverage > 0.15 && coverage < space - 0.01, 'skyline touches text at ' + width + '×' + height);
      }
      assert.ok(heights[2].coverage > heights[0].coverage + 0.02, 'city does not grow on approach');
    }
  }
  console.log('PASS Clock and midnight skyline grow and clear both captions through 4K');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({ offline: true, viewport: { width: 1366, height: 768 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', request => {
      if (/^https?:/.test(request.url())) errors.push(request.url());
    });
    await page.goto(pathToFileURL(path.resolve(__dirname, '../lone-star-midnight-2027.html')).href);
    await page.waitForFunction(
      () =>
        customAssets.videos.every(Boolean) &&
        Object.keys(customAssets.landmarks).length === 5 &&
        Object.keys(customAssets.editorial).length === 4
    );
    const prints = await page.evaluate(() => SHOW_SLOTS
      .filter(s => s.landmarkId || customAssets.editorial[s.editorialId])
      .map(s => ({ key: s.landmarkId || s.editorialId, duration: s.duration })));
    assert.equal(prints.length, 9);
    for (const { key, duration } of prints.concat(films.map(key => ({ key, duration: 10 })))) {
      const stats = await page.evaluate(inspectFrames, { key, duration });
      assert.ok(stats.cameras && stats.replay === 0, key + ' does not seek consistently');
      assert.ok(
        stats.parallax > 20 && stats.middle > 0.07 && stats.foreground > 0.07,
        key + ' lacks spatial motion ' + JSON.stringify(stats)
      );
      assert.ok(stats.ambient > 0.003, key + ' lacks independent motion');
      if (key === 'across') assert.equal(stats.maxDolly, 0, 'panorama crops in');
      else assert.ok(stats.maxDolly > 0.1, key + ' camera is stationary');
      console.log('PASS ' + key + ' covers the frame, moves at multiple depths and replays deterministically');
    }
    const routes = await page.evaluate(checkRoutes);
    for (const [key, metrics] of Object.entries(routes)) {
      assert.ok(metrics.bank > 8 && metrics.between > 8, key + ' unsafe hull clearance ' + JSON.stringify(metrics));
      assert.ok(metrics.travel > 60 && metrics.speed < 2.5, key + ' stationary or teleporting ferry');
    }
    console.log('PASS 601 samples per route keep barges apart and in the water');
    const motion = await page.evaluate(riverMotion);
    assert.ok(motion.bank < 0.01 && motion.water > 0.1, 'river motion crossed the bank ' + JSON.stringify(motion));
    console.log('PASS San Antonio water moves while both sidewalks stay fixed in a locked camera');
    const [first, ...later] = await page.evaluate(beamMotion);
    assert.equal(first.length, 4);
    for (const frame of later) {
      assert.deepEqual(
        frame.map(b => b.foot),
        first.map(b => b.foot)
      );
      for (const [i, beam] of frame.entries()) assert.notDeepEqual(beam.end, first[i].end);
    }
    console.log('PASS Starbase searchlights sweep from fixed lamps as the bursts rotate');
    await verifyPlayer(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
