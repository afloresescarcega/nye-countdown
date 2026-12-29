(() => {
  'use strict';
  const S = window.TexasScenes;
  const { ink, TAU, fract, ramp, rect, oval, poly, line, path, gradient, glow, star } = S;
  const { cream, gold, rust, mint, navy } = ink;

  const left = [145, 138, 89, 'dots'];
  const right = [1058, 132, 88, 'solar'];
  const small = [88, 281, 39, 'rays'];
  const halo = [464, 100, 60, 'orbit'];
  const nova = [842, 124, 68, 'nova'];
  const wheel = [685, 170, 64, 'wheel'];
  const city = [
    left,
    right,
    nova,
    halo,
    wheel,
    small,
    [286, 79, 34, 'sun'],
    [932, 190, 30, 'ice'],
    [1136, 250, 29, 'red'],
    [656, 66, 20, 'ice'],
    [743, 71, 26, 'red']
  ];
  const skies = {
    houston: [...city, [354, 183, 62, 'rays']],
    dallas: city,
    sanantonio: [...city, [354, 183, 62, 'rays'], [538, 213, 48, 'rays'], [255, 241, 30, 'red']],
    austin: [
      left,
      right,
      nova,
      halo,
      small,
      [354, 183, 62, 'rays'],
      [286, 79, 34, 'sun'],
      [694, 111, 34, 'sun'],
      [769, 257, 56, 'wheel'],
      [932, 232, 42, 'ice'],
      [1100, 295, 50, 'rays'],
      [259, 264, 36, 'sun'],
      [444, 278, 37, 'red']
    ],
    spacecenter: [
      left,
      right,
      [850, 158, 70, 'nova'],
      [730, 267, 73, 'wheel'],
      [362, 214, 65, 'rays'],
      [132, 308, 48, 'rays'],
      [286, 79, 34, 'sun'],
      [926, 286, 39, 'ice'],
      [1073, 307, 48, 'rays'],
      [377, 436, 31, 'sun'],
      [834, 378, 51, 'rays'],
      [1136, 240, 26, 'red']
    ],
    starbase: [
      left,
      right,
      [520, 111, 63, 'nova'],
      [348, 214, 77, 'rays'],
      [931, 241, 49, 'nova'],
      [1072, 299, 49, 'rays'],
      [286, 79, 34, 'sun'],
      [88, 281, 40, 'rays'],
      [1140, 235, 26, 'red'],
      [585, 205, 26, 'ice'],
      [639, 68, 19, 'ice'],
      [455, 330, 47, 'nova'],
      [235, 311, 31, 'ice'],
      [306, 367, 34, 'rays'],
      [134, 374, 23, 'sun']
    ],
    midterms: [
      left,
      right,
      nova,
      wheel,
      [310, 92, 46, 'rays'],
      [288, 222, 49, 'rays'],
      [767, 297, 58, 'rays'],
      [895, 273, 45, 'rays'],
      [932, 190, 34, 'ice'],
      [743, 71, 26, 'red']
    ],
    artemis: [
      left,
      [1058, 535, 92, 'solar'],
      [590, 117, 69, 'nova'],
      [94, 340, 42, 'rays'],
      [286, 79, 34, 'sun'],
      [714, 241, 63, 'wheel'],
      [765, 89, 27, 'red'],
      [827, 269, 23, 'red'],
      [1105, 383, 44, 'red'],
      [788, 598, 42, 'wheel'],
      [931, 612, 27, 'ice']
    ],
    worldcup: [
      [145, 138, 90, 'ball'],
      [1058, 132, 89, 'dots'],
      [842, 124, 64, 'pinwheel'],
      [464, 100, 52, 'ballDots'],
      [685, 170, 64, 'ball'],
      [354, 183, 62, 'ball'],
      small,
      [286, 79, 35, 'sun'],
      [932, 190, 30, 'ice'],
      [743, 71, 26, 'red'],
      [867, 240, 29, 'red']
    ]
  };
  const sparks = [
    [266, 151, 9],
    [366, 87, 11],
    [554, 56, 10],
    [542, 102, 7],
    [581, 85, 16],
    [616, 114, 11],
    [575, 142, 16],
    [594, 192, 8],
    [774, 185, 9],
    [875, 197, 6],
    [936, 70, 25],
    [984, 230, 9],
    [1088, 296, 12],
    [1140, 335, 7],
    [195, 278, 10],
    [331, 282, 8],
    [353, 301, 12],
    [451, 196, 11],
    [676, 261, 10],
    [724, 316, 8],
    [61, 351, 8],
    [528, 312, 10],
    [800, 338, 11]
  ];
  const spaceSparks = [
    [65, 257, 11],
    [271, 149, 9],
    [357, 106, 16],
    [401, 67, 14],
    [478, 115, 8],
    [703, 132, 16],
    [792, 143, 13],
    [1076, 79, 14],
    [1135, 92, 6],
    [1027, 209, 18],
    [971, 254, 9],
    [1126, 299, 11],
    [1034, 417, 8],
    [895, 546, 29],
    [695, 620, 16],
    [624, 600, 14],
    [514, 625, 8],
    [162, 504, 14],
    [81, 421, 10],
    [147, 274, 15],
    [683, 342, 11],
    [757, 324, 9],
    [937, 491, 10]
  ];
  const streaks = {
    austin: [
      [181, 322, -20, 81],
      [292, 362, -17, 56],
      [391, 339, -19, 87],
      [853, 302, -5, 94],
      [873, 355, 26, 78],
      [994, 309, 20, 82],
      [1008, 308, 36, 69],
      [157, 357, -31, 46]
    ],
    midterms: [
      [215, 305, -21, 78],
      [365, 235, -36, 86],
      [579, 296, 45, 84],
      [604, 305, 43, 60],
      [851, 416, 25, 93],
      [947, 390, 62, 181],
      [981, 354, 38, 69],
      [837, 427, -27, 78]
    ],
    spacecenter: [
      [231, 396, -43, 156],
      [213, 437, -32, 78],
      [433, 438, -43, 152],
      [654, 482, 35, 142],
      [979, 427, 62, 149],
      [965, 401, 42, 164],
      [837, 309, -11, 58],
      [860, 322, 17, 82]
    ],
    starbase: [
      [211, 457, -43, 156],
      [222, 442, 12, 79],
      [385, 461, -38, 72],
      [407, 461, 22, 77],
      [960, 400, -13, 100],
      [971, 404, 47, 173],
      [985, 414, 47, 77]
    ],
    worldcup: [
      [332, 311, -99, 120],
      [500, 311, -76, 98],
      [554, 326, -60, 166],
      [581, 322, -20, 122],
      [632, 327, 19, 92],
      [713, 337, 81, 160],
      [828, 325, 29, 59],
      [911, 330, 72, 134],
      [199, 346, -66, 52]
    ],
    artemis: []
  };

  function ball(c, r, angle, fill) {
    c.save();
    c.rotate(angle);
    oval(c, fill, 0, 0, r);
    for (let i = 0; i < 5; i++) {
      c.rotate(TAU / 5);
      poly(
        c,
        navy,
        [
          [0, -r * 0.33],
          [r * 0.09, -r * 0.69],
          [-r * 0.04, -r * 0.96],
          [-r * 0.44, -r * 0.8],
          [-r * 0.37, -r * 0.54],
          [r * 0.09, -r * 0.69]
        ],
        r * 0.054
      );
      poly(c, navy, [
        [-r * 0.44, -r * 0.8],
        [-r * 0.37, -r * 0.54],
        [r * 0.09, -r * 0.69],
        [0, -r]
      ]);
    }
    star(c, navy, 0, 0, r * 0.43, 5, 0.81);
    c.restore();
  }

  function rings(c, r, t) {
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      c.arc(0, 0, r * (0.24 + 0.18 * j + 0.018 * Math.sin(t * 2 - j)), 0, TAU);
      c.lineWidth = 2.4;
      c.strokeStyle = [cream, rust, rust, gold][j];
      c.stroke();
    }
    star(c, cream, 0, 0, r * 0.41, 18, 0.28);
    for (let i = 0; i < 8; i++) {
      c.rotate(TAU / 8);
      line(c, cream, 1.8, 0, -r * 0.1, 0, -r);
    }
  }

  function spoke(c, kind, i, r, t, flash) {
    const color = [cream, rust, gold, rust, cream, gold, cream, rust][i % 8];
    const even = i % 2 === 0;
    switch (kind) {
      case 'dots':
      case 'ballDots':
        for (let j = 2; j <= 9; j++) {
          const size = (j + 1.3) * r * 0.0047 * (1 + 0.23 * Math.sin(j - 4 * t + i));
          oval(c, even ? gold : cream, 0, (-r * j) / 9, size);
        }
        break;
      case 'pinwheel':
        path(
          c,
          color,
          `M0 ${-r * 0.28} Q${r * 0.36} ${-r * 0.56} ${r * 0.28} ${-r * 0.85} Q${r * 0.5} ${-r * 0.54} 0 ${-r * 0.28}`
        );
        oval(c, color, 0, -r, 3.6);
        break;
      case 'nova':
        if (i % 4 === 0) line(c, cream, r * 0.057, 0, 0, 0, -r);
        else {
          line(c, rust, r * (even ? 0.044 : 0.032), 0, 0, 0, -r * (even ? 0.72 : 0.56));
          oval(c, rust, 0, -r * 0.85, r * 0.052);
          if (!even) oval(c, rust, 0, -r * 0.68, r * 0.032);
        }
        break;
      case 'sun':
      case 'red':
      case 'ice':
        line(c, { sun: gold, red: rust, ice: mint }[kind], 1.85, 0, 0, 0, -r * (even ? 1 : 0.76));
        break;
      default: {
        const origin = { solar: 0, wheel: 0.19, rays: 0.21, ball: 0.275 }[kind];
        const length = even ? 1 : 0.79 + 0.08 * Math.sin(i + t);
        const width = r * (kind === 'ball' ? 0.029 : 0.023);
        poly(c, flash ? cream : color, [
          [-0.55, -r * origin],
          [-width, -r * length],
          [width, -r * length],
          [0.55, -r * origin]
        ]);
        if (kind === 'rays' && i % 3 === 1) oval(c, color, 0, -r * 0.97, r * 0.041);
      }
    }
  }

  function burst(c, spec, t, index) {
    const [x, y, radius, kind] = spec;
    const cycle = fract(t / (7.4 + (index % 5)) + 0.16 + fract(index * 0.623) * 0.68);
    const live = ramp(0, 0.095, cycle) * (1 - ramp(0.91, 1, cycle));
    const pulse = 0.975 + 0.038 * Math.sin(1.65 * t + index);
    const r = radius * pulse * (0.24 + 0.76 * live);
    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.18 + 0.82 * live;
    c.rotate((index % 2 ? -1 : 1) * t * (kind === 'pinwheel' ? 0.32 : 0.087));
    if (kind === 'orbit') rings(c, r, t);
    else {
      const count = {
        dots: 16,
        ballDots: 24,
        ball: 32,
        wheel: 24,
        solar: 32,
        rays: 28,
        nova: 32,
        pinwheel: 22,
        sun: 16,
        ice: 14,
        red: 16
      }[kind];
      for (let i = 0; i < count; i++) {
        spoke(c, kind, i, r, t, fract(i / count - t * 0.19) < 0.05);
        c.rotate(TAU / count);
      }
    }
    if (kind === 'solar' || kind === 'nova' || cycle < 0.14) {
      const size = r * (0.24 + 0.11 * Math.cos(2 * t + index));
      glow(c, '#ffbf629e', 0, 0, size * 1.65);
      star(c, cream, 0, 0, size, 12, 0.28);
    }
    if (kind === 'wheel') oval(c, gold, 0, 0, r * 0.14);
    if (['ball', 'ballDots', 'pinwheel'].includes(kind)) {
      ball(c, r * 0.241, t * 0.36, [cream, gold, rust][index % 3]);
    }
    c.restore();
  }

  function launchTrail(c, [x, y, dx, height], t, i) {
    const phase = fract(t * 0.21 + i * 0.43 + 0.3);
    const u = 1 - (1 - phase) ** 3;
    const tip = [x + dx * (u + u * u) * 0.5, y - u * height];
    const color = [gold, rust, mint, cream][i % 4];
    c.save();
    c.globalAlpha = ramp(0, 0.2, phase) * (1 - ramp(0.72, 1, phase));
    const tail = new Path2D();
    tail.moveTo(x, y);
    tail.quadraticCurveTo(x + dx * u * 0.2, y - height * u * 0.48, tip[0] - 2.4, tip[1]);
    tail.lineTo(tip[0] + 2.4, tip[1]);
    tail.quadraticCurveTo(x + dx * u * 0.2 + 3.6, y - height * u * 0.48, x, y);
    path(c, color, tail);
    oval(c, color, ...tip, 2.4);
    c.restore();
  }

  function waterfall(c, t) {
    c.save();
    c.translate(1098, 279);
    star(c, cream, 0, 0, 18, 10, 0.22);
    for (let i = -4; i <= 4; i++) {
      const reach = i * 13;
      const rise = 30 + 27 * Math.cos(i * 4);
      for (let j = 0; j < 16; j++) {
        const u = (j + fract(t * 3)) / 16;
        const x = reach * (2 * u - u * u);
        const y = 106 * u * u - 4 * rise * u * (1 - u);
        c.globalAlpha = 1 - ramp(0.8, 1, u);
        oval(c, i % 3 ? gold : cream, x, y, 1.6 + 0.42 * Math.sin(31 * u));
      }
    }
    c.restore();
  }

  function sky(c, cam, key, t, offset = 0) {
    const space = key === 'artemis';
    const coast = key === 'starbase' || key === 'spacecenter';
    const bottom = coast ? '#275468' : '#1c4052';
    rect(c, gradient(c, 0, 0, 0, 580, '#162f40', '#183444', space ? '#163144' : bottom), 0, 0, 1200, 675);
    c.save();
    c.translate(cam.pan * 0.54, cam.tilt * 0.56 + offset);
    const stars = space ? spaceSparks : sparks;
    stars.forEach(([x, y, r], i) => {
      if (!space && key === 'austin' && Math.abs(x - 600) < 75) return;
      const beat = 0.74 + 0.29 * Math.cos(2.1 * t + i * 3.45);
      const color = [mint, rust, gold, cream, cream][i % 5];
      star(c, color, x, y, r * beat, i % 6 ? 4 : 8, i % 3 ? 0.22 : 0.31, 0.12 * Math.sin(t + i));
    });
    const trails = streaks[key] || [
      [174, 322, -14, 80],
      [391, 307, -19, 57],
      [838, 292, -15, 59],
      [855, 278, 13, 65],
      [994, 303, 20, 79]
    ];
    trails.forEach((spec, i) => launchTrail(c, spec, t, i));
    if (key === 'worldcup') waterfall(c, t);
    skies[key].forEach((spec, i) => burst(c, spec, t, i));
    c.restore();
  }

  // Each beam pivots around its own lamp. No sky or pyrotechnic shares these vertices.
  function beam(c, x, y, direction, width, height, intensity = '88') {
    const tx = x + Math.sin(direction) * height;
    const ty = y - Math.cos(direction) * height;
    const g = gradient(c, x, y, tx, ty, '#ffe3a8' + intensity, '#ffd09435', '#ffd19900');
    poly(c, g, [
      [x - 6, y],
      [tx - width, ty],
      [tx + width, ty],
      [x + 6, y]
    ]);
  }

  Object.assign(S, { sky, beam, burst });
})();
