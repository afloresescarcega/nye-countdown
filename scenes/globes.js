(() => {
  'use strict';
  const S = window.TexasScenes;
  const { ink, TAU, rect, oval, poly, path, samples } = S;
  const { teal, mint, cream, sand } = ink;

  function generator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Painted in longitude and latitude. These are inks on the sphere, so the maria,
  // crater rims and rays compress and disappear at the limb as the camera passes.
  function* lunarMap(c, width) {
    const rnd = generator(2091);
    rect(c, '#ffe7ab', 0, 0, width, width / 2);
    c.save();
    c.translate(width / 2, width / 4);
    c.scale(width / TAU, width / TAU);
    const basins = [
      [-0.74, -0.34, 0.66, 0.5],
      [-1.08, 0.28, 0.36, 0.49],
      [-0.57, 0.21, 0.44, 0.35],
      [-0.36, -0.56, 0.4, 0.45],
      [0.14, -0.34, 0.19, 0.24],
      [0.39, -0.56, 0.27, 0.26],
      [0.48, -0.14, 0.31, 0.16],
      [0.75, 0.38, 0.26, 0.33],
      [0.95, -0.33, 0.18, 0.21],
      [-0.05, 0.15, 0.17, 0.12],
      [-1.46, -0.15, 0.25, 0.5],
      [0.24, 0.7, 0.21, 0.26],
      [1.48, 0.45, 0.32, 0.36],
      [1.25, -0.54, 0.21, 0.32],
      [-1.1, -0.99, 0.32, 0.14]
    ];
    function inkBlot(x, y, w, h, color, alpha) {
      const boundary = samples(48, u => {
        const a = u * TAU;
        const k = 0.7 + rnd() * 0.31 + 0.14 * Math.cos(a * 5) + 0.1 * Math.sin(3 * a);
        return [x + Math.cos(a) * w * k, y + Math.sin(a) * h * k];
      });
      c.globalAlpha = alpha;
      poly(c, color, boundary);
    }
    for (const [x, y, w, h] of basins) {
      yield;
      inkBlot(x, y, w, h, '#e8ab44', 0.72);
      inkBlot(x + 0.02, y - 0.02, w * 0.79, h * 0.88, '#ab6736', 0.58);
      for (let i = 0; i < 96; i++) {
        const a = rnd() * TAU;
        const r = 1.25 * Math.sqrt(rnd());
        const size = 0.014 + rnd() ** 2 * 0.074;
        const color = ['#ac6233', '#d18b3c', '#ffeebb', '#e19e36'][i % 4];
        inkBlot(x + r * w * Math.cos(a), y + r * h * Math.sin(a), size, size * (0.4 + rnd()), color, 0.13 + rnd() * 0.4);
      }
    }
    for (const [x, y, r] of [
      [-0.414, -0.125, 0.05],
      [-0.165, 0.61, 0.027],
      [0.254, -0.34, 0.032]
    ]) {
      for (let j = 0; j < 85; j++) {
        const a = rnd() * TAU;
        const size = r * (1 + rnd() * 11);
        c.globalAlpha = 0.04 + rnd() * 0.31;
        poly(c, cream, [
          [x, y],
          [x + Math.cos(a) * size, y + Math.sin(a) * size],
          [x + 0.65 * r * Math.sin(a), y - 0.65 * r * Math.cos(a)]
        ]);
      }
      c.globalAlpha = 1;
      oval(c, cream, x, y, r);
    }
    for (let i = 0; i < 3550; i++) {
      if (i % 500 === 0) yield;
      const x = (rnd() - 0.5) * 4.43,
        y = (rnd() - 0.5) * Math.PI;
      const r = 0.002 + 0.039 * rnd() ** 7;
      c.globalAlpha = 0.065 + rnd() * 0.55;
      oval(c, '#bc7835', x, y, r, r * 0.89);
      oval(c, '#fff3c4', x - r * 0.2, y + r * 0.14, r * 0.87, r * 0.8);
      if (r > 0.019) oval(c, '#cc9040', x - r * 0.04, y + r * 0.06, r * 0.54, r * 0.52);
    }
    // A coarse halftone in the highlights is part of the lunar surface.
    for (let j = 0; j < 225; j++) {
      if (j % 3 === 0) yield;
      for (let i = 0; i < 310; i++) {
        const x = (i - 155 + (j % 2) * 0.5) * 0.014,
          y = (j - 112) * 0.014;
        const strength = 0.5 + 0.24 * Math.sin(x * 8 + y * 21) + 0.26 * Math.sin(x * 23 - y * 3);
        c.globalAlpha = 0.17 + 0.29 * strength;
        oval(c, j % 2 ? '#ac6934' : '#ffefc1', x, y, 0.001 + strength * 0.004);
      }
    }
    c.restore();
  }

  // A brushstroke curls around each weather system. Paint it in the map so it
  // wraps around the horizon with the continental shelf instead of spinning flat.
  function cloudBand(c, x, y, angle, strength) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(strength, strength);
    c.globalAlpha = 0.71;
    path(c, '#d5e3bc', 'M-35 -1 Q-11 -9 2 -4 Q9 -2 8 3 Q7 10 0 6 Q8 8 4 2 Q1 -3 -9 -3 Q-18 -6 -35 -1');
    c.globalAlpha = 0.46;
    path(c, cream, 'M-30 -8 Q-1 -16 9 -3 Q-4 -12 -30 -8 M10 6 Q-1 17 -10 3 Q1 13 10 6');
    path(c, mint, 'M-18 1 Q-9 0 -2 4 Q2 6 2 2 Q-3 2 -8 0Z');
    c.restore();
  }

  function* earthMap(c, width) {
    rect(c, '#337a86', 0, 0, width, width / 2);
    c.save();
    c.translate(width / 2, width / 4);
    c.scale(width / 360, -width / 360);
    const land = [
      [
        [-166, 67],
        [-144, 72],
        [-125, 70],
        [-118, 75],
        [-100, 72],
        [-87, 67],
        [-94, 60],
        [-86, 53],
        [-81, 56],
        [-77, 64],
        [-65, 60],
        [-54, 50],
        [-65, 43],
        [-76, 39],
        [-81, 31],
        [-80, 24],
        [-84, 29],
        [-94, 29],
        [-97, 21],
        [-89, 19],
        [-85, 13],
        [-79, 8],
        [-84, 8],
        [-98, 16],
        [-110, 22],
        [-109, 27],
        [-115, 28],
        [-119, 35],
        [-125, 42],
        [-123, 52],
        [-134, 55],
        [-146, 60],
        [-159, 57],
        [-170, 62]
      ],
      [
        [-81, 8],
        [-75, 12],
        [-68, 11],
        [-54, 5],
        [-49, 0],
        [-36, -6],
        [-42, -23],
        [-50, -28],
        [-62, -43],
        [-67, -55],
        [-73, -53],
        [-74, -29],
        [-72, -18],
        [-80, -7],
        [-77, 2]
      ],
      [
        [-74, 78],
        [-55, 83],
        [-20, 80],
        [-19, 71],
        [-44, 60],
        [-54, 64],
        [-58, 72]
      ],
      [
        [-17, 14],
        [-11, 30],
        [-4, 36],
        [12, 36],
        [22, 31],
        [34, 31],
        [43, 15],
        [51, 11],
        [42, -5],
        [34, -21],
        [28, -34],
        [15, -34],
        [11, -17],
        [9, 1],
        [-5, 5],
        [-17, 7]
      ],
      [
        [-9, 37],
        [-9, 44],
        [-1, 47],
        [8, 54],
        [5, 62],
        [17, 70],
        [31, 65],
        [42, 69],
        [64, 68],
        [97, 73],
        [139, 64],
        [168, 65],
        [156, 47],
        [140, 44],
        [119, 31],
        [107, 17],
        [92, 24],
        [79, 7],
        [68, 25],
        [46, 25],
        [31, 40],
        [24, 44],
        [15, 37],
        [12, 44],
        [2, 42],
        [0, 36]
      ],
      [
        [105, -10],
        [121, -13],
        [139, -18],
        [149, -17],
        [155, -30],
        [141, -39],
        [129, -32],
        [114, -34]
      ],
      [
        [-9, 50],
        [-3, 59],
        [1, 53],
        [-5, 50]
      ],
      [
        [-84, 23],
        [-77, 23],
        [-74, 19],
        [-78, 20]
      ],
      [
        [-24, 64],
        [-17, 67],
        [-13, 63]
      ],
      [
        [-80, 71],
        [-69, 70],
        [-63, 64],
        [-72, 66]
      ]
    ];
    const rnd = generator(72);
    for (const continent of land) {
      const coast = [];
      for (const [i, [x, y]] of continent.entries()) {
        const [x2, y2] = continent[(i + 1) % continent.length];
        const n = Math.ceil(Math.hypot(x2 - x, y2) / 1.2);
        for (let j = 0; j < n; j++) {
          const rough = j === 0 ? 0 : 0.38 + Math.abs(y) * 0.013;
          coast.push([x + ((x2 - x) * j) / n + rough * (rnd() * 2 - 1), y + ((y2 - y) * j) / n + rough * (rnd() * 2 - 1)]);
        }
      }
      poly(c, '#86b3a1', coast, 3.2);
      poly(c, cream, coast);
    }
    for (const [x, y, w, h] of [
      [-87, 47, 4, 1.2],
      [-87, 43, 1, 2.7],
      [-83, 45, 1.3, 2.1],
      [-79, 42, 2, 0.74],
      [-112, 65, 5, 1.3],
      [-98, 57, 2.1, 4],
      [-94, 50, 1.45, 2.2],
      [-65, 53, 1.6, 1.1]
    ]) {
      oval(c, teal, x, y, w, h, 0.38);
    }
    for (const [x, y, w, h] of [
      [-71, 19, 3, 1.5],
      [-76, 18, 1.5, 0.45],
      [-66, 18, 1.8, 0.4],
      [-79, 26, 0.7, 1],
      [-51, 49, 1.7, 2.4],
      [-9, 53, 1.7, 2.2],
      [9, 40, 0.8, 1.6],
      [-39, 70, 2.3, 4.1]
    ]) {
      oval(c, sand, x, y, w, h);
    }
    for (let j = 0; j < 7; j++) oval(c, sand, -62 + 1.75 * Math.sin(j * 0.59), 17 - j * 0.92, 0.43, 0.36);
    yield;
    for (let i = 0; i < 1170; i++) {
      const x = rnd() * 360 - 180,
        y = rnd() * 134 - 67;
      c.globalAlpha = 0.07 + rnd() * 0.18;
      oval(c, i % 4 ? '#ecf0bd' : teal, x, y, 0.2 + rnd() * 1.6, 0.2 + rnd());
    }
    for (const group of [
      [-43, 34, 0.34, 1.04],
      [-27, 5, -0.84, 0.66],
      [-110, 14, -0.14, 0.64],
      [-95, -22, -0.66, 1],
      [-145, 50, 0.65, 1.04],
      [-33, -30, 0.04, 0.76],
      [-12, -53, 0.05, 1.74],
      [32, -19, 1.52, 0.61],
      [-5, 63, 0.08, 1.29]
    ])
      cloudBand(c, ...group);
    c.restore();
  }

  // Cache the orthographic ray/sphere intersections. Each frame only advances
  // longitude and interpolates the adjacent texels. No photos or frame reads.
  function* globe(size, width, paint, obliquity) {
    const map = document.createElement('canvas');
    map.width = width;
    map.height = width / 2;
    const paintCtx = map.getContext('2d', { alpha: false, willReadFrequently: true });
    yield* paint(paintCtx, width);
    yield;
    const texels = new Uint32Array(paintCtx.getImageData(0, 0, width, width / 2).data.buffer);
    const disk = document.createElement('canvas');
    disk.width = disk.height = size;
    const ctx = disk.getContext('2d');
    const frame = ctx.createImageData(size, size);
    const pixels = new Uint32Array(frame.data.buffer);
    const uv = new Int32Array(pixels.length);
    const cosine = Math.cos(obliquity),
      sine = Math.sin(obliquity);
    const mask = width - 1;
    for (let i = 0; i < uv.length; i++) {
      if (i % 16384 === 0) yield;
      const x = (((i % size) + 0.5) * 2) / size - 1,
        y = ((Math.floor(i / size) + 0.5) * 2) / size - 1;
      const r = x * x + y * y;
      if (r > 1) {
        uv[i] = -1;
        continue;
      }
      const z = Math.sqrt(1 - r);
      const latitude = Math.asin(y * cosine + z * sine);
      const longitude = Math.atan2(x, z * cosine - y * sine);
      const row = Math.floor((latitude / TAU + 0.25) * width);
      uv[i] = row * width + Math.floor((longitude / TAU + 0.5) * width);
    }
    return longitude => {
      const shift = (longitude * width) / TAU;
      const whole = Math.floor(shift);
      const u = Math.round(256 * (shift - whole));
      const v = 256 - u;
      for (let i = 0; i < uv.length; i++) {
        const ref = uv[i];
        if (ref < 0) continue;
        const row = ref & ~mask;
        const col = ref + whole;
        const a = texels[row + (col & mask)],
          b = texels[row + ((col + 1) & mask)];
        const rb = (((a & 0xff00ff) * v + (b & 0xff00ff) * u) >>> 8) & 0xff00ff;
        const g = (((a & 0xff00) * v + (b & 0xff00) * u) >>> 8) & 0xff00;
        pixels[i] = 0xff000000 | rb | g;
      }
      ctx.putImageData(frame, 0, 0);
      return disk;
    };
  }

  let lunar, terrestrial;
  function* prepare() {
    terrestrial = yield* globe(244, 1024, earthMap, -0.24);
    lunar = yield* globe(690, 2048, lunarMap, -0.058);
  }
  // Assemble the maps between frames during the welcome/clock. A direct seek to
  // Artemis can finish the same iterator immediately; no second copy of the maps.
  const preparation = prepare();
  function warm(deadline) {
    const limit = performance.now() + 3;
    while (!preparation.next().done) {
      if (deadline && (deadline.timeRemaining() <= 1 || performance.now() >= limit)) {
        window.requestIdleCallback(warm);
        return;
      }
    }
  }
  window.requestIdleCallback?.(warm);

  function planet(c, x, y, r, spin, isEarth) {
    if (!lunar) warm();
    const surface = isEarth ? terrestrial : lunar;
    c.save();
    c.translate(x, y);
    c.rotate(isEarth ? 0.27 : -0.11);
    c.drawImage(surface(spin), -r, -r, 2 * r, 2 * r);
    const g = c.createRadialGradient(r * 0.51, -r * 0.39, r * 0.36, r * 0.32, -r * 0.25, 1.43 * r);
    g.addColorStop(0, isEarth ? '#e2ffe219' : '#fff2c434');
    g.addColorStop(0.65, isEarth ? '#79b7ae27' : '#fed57816');
    g.addColorStop(0.93, isEarth ? '#0c2d42d9' : '#b16e3887');
    g.addColorStop(1, isEarth ? '#163548' : '#9f653e99');
    oval(c, g, 0, 0, r);
    c.beginPath();
    c.arc(0, 0, r - 0.6, 0, TAU);
    c.lineWidth = 1.85;
    c.strokeStyle = isEarth ? mint : sand;
    c.stroke();
    c.restore();
  }

  S.planet = planet;
})();
