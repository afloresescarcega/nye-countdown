(() => {
  'use strict';
  const S = window.TexasScenes;
  const { ink, mix, fract, ease, path, poly, oval, rect, line, glow, gradient, stamp, samples } = S;
  const { navy, dark, teal, rust, brick, gold, cream, sand } = ink;
  const leaves = [
    ['#e37940', '#c7482c', '#ab3c2a'],
    ['#76aaa0', '#47858a', '#305f6c'],
    ['#275066', '#18394e', '#112b3e'],
    ['#f3bd59', '#e19b38', '#c67334'],
    ['#528591', '#2c6175', '#194358'],
    ['#bd5437', '#a44630', '#79362c']
  ];

  function crown(index, kind) {
    return stamp(
      'tree-' + index + '-' + kind,
      114,
      110,
      c => {
        c.translate(57, 110);
        const [light, body, shade] = leaves[index];
        const base = gradient(c, -34, -94, 30, -11, light, body, body, shade);
        // Separate circular lobes and an offset second ink pass on the shaded side.
        const shapes = [
          [
            [-12, -75, 26],
            [18, -61, 22],
            [-29, -47, 24],
            [6, -34, 30],
            [31, -32, 23]
          ],
          [
            [0, -86, 21],
            [19, -57, 26],
            [-19, -56, 24],
            [4, -32, 26],
            [-8, -29, 26]
          ],
          [
            [-3, -70, 27],
            [-26, -44, 27],
            [23, -43, 29],
            [-9, -31, 28],
            [17, -24, 23]
          ]
        ][kind];
        for (const [x, y, r] of shapes) oval(c, base, x, y, r);
        c.globalAlpha = 0.14;
        const [x, y, r] = shapes[0];
        oval(c, light, x - r * 0.25, y - r * 0.22, r * 0.67);
        c.globalAlpha = 0.12;
        for (let j = 0; j < 470; j++) {
          const a = j * 2.4;
          const unit = Math.sqrt(j / 470);
          const [bx, by, br] = shapes[j % shapes.length];
          oval(
            c,
            j % 3 ? shade : cream,
            bx + br * unit * Math.cos(a),
            by + br * unit * Math.sin(a),
            0.27 + (j % 6) * 0.12
          );
        }
        c.globalAlpha = 0.22;
        const glint = shapes[1];
        oval(c, light, glint[0], glint[1] - 6, glint[2] * 0.69, glint[2] * 0.69);
      },
      1.6
    );
  }

  function tree(c, cam, x, foot, h, color, t, shape = 0) {
    const d = cam.depth(foot);
    const [px] = cam.point(x, foot, d);
    const clearance = 0.47 * h * cam.scale(d);
    if (px < (cam.left ?? 0) - clearance || px > (cam.right ?? 1200) + clearance) return;
    cam.stand(c, x, foot, h / 152);
    const shadow = color === 2 ? '#0b2535' : '#142f40';
    const lean = 0.017 * Math.sin(t * 1.45 + x * 0.08) + 0.009 * Math.sin(t * 2.7 + x);
    const variant = shape % 3;
    const width = variant === 1 ? 0.91 : 1.04;
    c.transform(width, 0, lean, 1, 0, 0);
    c.drawImage(crown(color, variant), -57, -155, 114, 110);
    const trunk = color === 2 ? (shape % 2 ? rust : teal) : shadow;
    const arms = [
      'M-3 0 L-2 -47 L-31 -82 L-2 -58 L-3 -84 L-18 -106 L-2 -91 L0 -124 L2 -94 L19 -116 L3 -86 L2 -61 L26 -84 L15 -70 L34 -71 L13 -67 L2 -54 L4 0Z',
      'M-4 0 L-2 -51 L-25 -73 L-2 -59 L-1 -83 L-26 -108 L0 -90 L2 -132 L3 -101 L16 -119 L3 -94 L3 -67 L28 -90 L3 -60 L4 0Z',
      'M-4 0 L-2 -49 L-25 -67 L-39 -70 L-26 -70 L-31 -81 L-4 -57 L-5 -93 L0 -70 L16 -83 L21 -101 L20 -86 L32 -92 L2 -64 L3 -49 L28 -63 L3 -43 L4 0Z'
    ];
    path(c, trunk, arms[variant]);
    if (h > 162 && color !== 2 && shape % 2) {
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const dx = sign * (9 + 4 * j);
          const y = -123 + 12 * j + sign * 4;
          oval(c, j % 2 ? '#ffe29972' : '#f6c66e90', dx, y, 1.65 + 0.22 * j, 4.4, 0.27 + sign * 0.71);
        }
      }
    }
    c.restore();
  }

  // Pointed agave blades and dots of desert bloom break up the broad ground inks.
  function agave(c, cam, x, y, size, color, t, bloom = false) {
    cam.stand(c, x, y, size);
    for (let j = -5; j <= 5; j++) {
      const h = (1 - 0.024 * j * j) * (21 + 5 * Math.sin(x + j * 4));
      const tip = 4 * j + 1.8 * Math.sin(t * 1.64 + x + j * 0.32);
      const a = j * 0.7;
      const b = new Path2D();
      b.moveTo(a - 2, 0);
      b.quadraticCurveTo(a + tip * 0.18, -h * 0.71, tip, -h);
      b.quadraticCurveTo(a + tip * 0.32, -h * 0.56, a + 2.8, 0);
      path(c, j % 3 ? color : teal, b);
    }
    if (bloom) {
      for (const j of [-1, 0, 1]) {
        const dx = j * 10 + 4 * Math.sin(t * 1.58 + x);
        const dy = -32 + j * 4;
        path(c, teal, `M0 0 Q${dx * 0.2} -24 ${dx} ${dy}`, 1);
        oval(c, j ? gold : cream, dx, dy, 2.3, 2.7);
      }
    }
    c.restore();
  }

  function hedge(c, cam, x, y, width, height, color, seed = 0) {
    cam.stand(c, x, y);
    const start = -width / 2;
    oval(c, '#5d352425', -width * 0.07, 1, width * 0.61, height * 0.115);
    c.beginPath();
    c.rect(start - height, -height * 1.4, width + height * 2, height * 1.4);
    c.clip();
    rect(c, color, start, -height * 0.32, width, height * 0.32);
    const count = Math.ceil(width / (height * 0.56));
    for (let i = 0; i <= count; i++) {
      const r = height * (0.51 + 0.15 * Math.cos(i * 4 + seed) + 0.12 * Math.sin(i * 2));
      const dx = start + (i * width) / count;
      oval(c, color, dx, -height * 0.26, r * 0.93, r);
      if (i % 2) oval(c, '#f3ce8710', dx - r * 0.1, -height * 0.34, r * 0.69, 0.83 * r);
    }
    c.restore();
  }

  function lamp(c, cam, x, y, height, t) {
    cam.stand(c, x, y, height / 140);
    path(c, dark, 'M-7 1 L-6 -11 L-4 -16 L-4 -22 L-2 -27 L-1.4 -117 H1.4 L2 -27 L4 -22 L4 -16 L6 -11 L7 1Z');
    rect(c, navy, -4, -119, 8, 4);
    glow(c, '#ffd57472', 0, -126, 22 + 2 * Math.sin(t * 3 + x));
    path(c, cream, 'M-7 -132 L-4 -119 H4 L7 -132Z');
    path(c, dark, 'M-9 -131 L-4 -134 L-1 -137 L0 -141 L1 -137 L4 -134 L9 -131Z');
    path(c, navy, 'M-7 -132 L-4 -119 H4 L7 -132', 1);
    c.restore();
  }

  function garland(c, cam, a, b, sag, t, pennants = false, size = 1) {
    const point = f =>
      cam.point(mix(a[0], b[0], f), mix(a[1], b[1], f) + 4 * sag * f * (1 - f), mix(cam.depth(a[2]), cam.depth(b[2]), f));
    const count = Math.ceil(Math.abs(b[0] - a[0]) / (21 * size));
    const pts = samples(count, point);
    poly(c, sand, pts, 1.2 * size);
    for (let i = 1; i <= count; i++) {
      const [x, y] = pts[i];
      const [prev, py] = pts[i - 1];
      const k = cam.scale(cam.depth(mix(a[2], b[2], i / count))) * size;
      if (pennants) {
        const wave = 5 * Math.sin(i * 0.65 - 3 * t);
        poly(c, [rust, gold, teal, sand][i % 4], [
          [prev, py],
          [mix(prev, x, 0.82), mix(py, y, 0.82)],
          [(x + prev) / 2 + k * wave, (py + y) / 2 + k * (16 + wave * 0.33)]
        ]);
      } else {
        const bright = Math.max(0, Math.sin(t * 2.45 - i * 0.75 + a[0]));
        const bulb = i % 3 ? cream : gold;
        line(c, sand, k, x, y, x, y + 5 * k);
        if (bright > 0.3) glow(c, '#ffcc6970', x, y + 6 * k, k * (9 + 7 * bright));
        oval(c, bulb, x, y + 6 * k, (3.2 + bright * 0.9) * k, 4.4 * k);
      }
    }
  }

  const coats = [navy, rust, '#f1b757', teal, '#b3452d', cream, '#245069', '#d88139'];
  const faces = ['#c4784b', '#f3b874', '#8b4937', '#e1925c'];
  function limb(c, a, b, end, color, width) {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    poly(c, color, [a, b, end], width);
  }

  function banner(c, x, y, t, index) {
    line(c, navy, 1.1, x, y + 3, x + 5, y - 21);
    const show = (f, offset) => [
      x + 5 + f * 21 - offset * 0.2,
      y - 21 + offset + 2.6 * Math.sin(f * 5 - t * 3 + index) * f
    ];
    for (let i = 0; i < 3; i++) {
      const upper = samples(8, f => show(f, i * 4));
      const lower = samples(8, f => show(f, (i + 1) * 4));
      poly(c, [rust, cream, teal][(i + index) % 3], upper.concat(lower.reverse()));
    }
  }

  function figure(c, index, time, pose, facing, distance) {
    const phase = time * 5.5 + 1.9 * index;
    const moving = pose === 'walk';
    // Stance consumes precisely half a stride of travel, so a planted foot
    // stays on its paving stone even while the camera changes speed.
    const cycle = fract(distance / 36 + index * 0.313);
    const walk = moving ? Math.cos(cycle * 2 * Math.PI) : 0;
    const top = coats[index % coats.length];
    const pants = [teal, dark, brick, navy][(index + 1) % 4];
    const skin = faces[(index * 3 + 1) % 4];
    const skirt = index % 5 === 1 || index % 8 === 3;
    const cheer = pose === 'cheer' || pose === 'flag' || pose === 'scarf';
    const jump = cheer ? Math.max(0, Math.cos(time * 3.3 + index * 4)) ** 4 : 0;
    c.scale(facing, 1);
    c.translate(0, -jump * 4);
    for (const sign of [-1, 1]) {
      const step = fract(cycle + (sign === 1 ? 0 : 0.5)) * 2;
      const foot = moving ? (step < 1 ? 9 - 18 * step : -9 + 18 * ease(step - 1)) : 3.7 * sign;
      const lift = moving && step > 1 ? Math.sin(Math.PI * (step - 1)) : 0;
      const ankle = -1.6 - 4.5 * lift;
      const knee = moving ? foot * 0.48 + lift * 4 : 2.9 * sign;
      limb(c, [sign * 2.7, -24], [knee, -13 - lift * 2], [foot, ankle], skirt ? skin : pants, 3.5);
      line(c, dark, 2.2, foot - 0.6, ankle, foot + 3.4, ankle);
    }
    c.translate(0.8 * Math.sin(phase * 0.5), Math.abs(walk) * 1.55);
    const bob = Math.cos(phase * 0.61);
    const hands = [];
    for (const sign of [-1, 1]) {
      const up = cheer || (pose === 'wave' && sign === 1);
      const swing = sign * walk;
      const armX = up ? sign * (12 + 2.2 * bob) : sign * 7 - swing * 4;
      const wristX = up ? sign * (15 + 2.8 * bob) : sign * 8 - swing * 9;
      const handY = up ? -61 + 3 * bob : -25 - 3 * Math.abs(walk);
      limb(c, [sign * 4, -42], [armX, up ? -49 : -33], [wristX, handY], top, 3.7);
      oval(c, skin, wristX, handY, 1.9, 2.4);
      hands.push([wristX, handY]);
    }
    if (pose === 'flag') banner(c, ...hands[1], time, index);
    if (pose === 'scarf') {
      const [[x, y], [x2]] = hands;
      path(c, rust, `M${x} ${y - 3} Q0 ${y + 2} ${x2} ${y - 3} l2 10 -4 -4 Q0 ${y + 7} ${x + 1} ${y + 2} l-3 6Z`);
      rect(c, gold, -9, y, 18, 1);
    }
    rect(c, skin, -2.5, -50, 5, 6);
    path(
      c,
      top,
      skirt ? 'M-6 -44 Q0 -49 6 -44 L5 -34 L10 -15 Q1 -12 -10 -15 L-5 -34Z' : 'M-6 -44 Q0 -48 6 -44 L7 -23 Q1 -21 -7 -23Z'
    );
    path(c, '#0d2a3b24', 'M-6 -42 L-2 -37 L-3 -23 L-7 -23Z');
    if (index % 4 === 2) {
      path(c, cream, 'M-5 -45 Q0 -42 5 -45 L3 -41 H1 V-34 H-2 V-42Z');
      rect(c, brick, -2, -39, 3, 1.5);
    }
    oval(c, skin, 0.9, -52, 4.6, 5.7);
    const hair = index % 3 ? dark : '#623729';
    path(c, hair, 'M-4 -49 Q-8 -59 1 -58 Q6 -58 5 -54 L3 -55 L2 -52 L1 -51 L1 -47 L-3 -47Z');
    if (index % 6 === 1) oval(c, hair, -3, -49, 3.6, 5.5);
    if (index % 4 === 0) {
      const hat = index % 8 ? gold : sand;
      path(c, hat, 'M-5 -55 L-4 -60 Q-3 -62 0 -60 Q4 -62 4 -60 L5 -55Z');
      oval(c, hat, 0, -55, 8.9, 2.1, -0.12);
      line(c, brick, 1.2, -5, -56, 4, -57.1);
    }
  }

  function person(c, cam, x, y, height, index, t, pose = 'still', facing = 1, distance = x * facing, floor = y) {
    cam.stand(c, x, y, height / 60, cam.depth(floor));
    poly(c, '#a34e3042', [
      [-6, 0],
      [6, 0],
      [31, 15],
      [35, 19],
      [29, 19],
      [19, 13],
      [22, 17],
      [17, 16]
    ]);
    oval(c, '#8a473a26', 1, 0, 8.5, 2.1);
    figure(c, index, t, pose, facing, (distance * 60) / height);
    c.restore();
  }

  Object.assign(S, { tree, hedge, lamp, garland, person, agave });
})();
