(() => {
  'use strict';
  const S = window.TexasScenes;
  const { Camera, ink, TAU, mix, fract, samples, cubic, oval, path, poly, star, glow, sky, planet } = S;
  const { navy, dark, teal, mint, cream, sand, rust, gold, brick } = ink;

  // Three contiguous arcs, measured in the opening camera. The third coordinate is
  // inverse distance. The far arc disappears behind both worlds, the near arc passes
  // in front of the Moon. The spacecraft travels the same path as the colored ribbon.
  const orbit = [
    [
      [908, 140, 0.21],
      [624, 148, 0.34],
      [116, 368, 0.69],
      [74, 499, 0.96]
    ],
    [
      [74, 499, 0.96],
      [27, 637, 1.17],
      [553, 566, 1.22],
      [846, 418, 1.14]
    ],
    [
      [846, 418, 1.14],
      [1047, 315, 1.084],
      [1180, 92, 0.43],
      [908, 140, 0.21]
    ]
  ];
  const focal = 940;
  function track(u) {
    const i = Math.min(2, Math.floor(u));
    return cubic(orbit[i], u - i);
  }
  function world(u) {
    const [x, y, d] = track(u);
    return [(x - 600) / d, (y - 338) / d, focal / d];
  }
  const subtract = (a, b) => a.map((v, i) => v - b[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => {
    const length = Math.hypot(...a);
    return a.map(v => v / length);
  };

  function ribbon(c, cam, start, end, t, near) {
    const section = samples(100, u => {
      const s = mix(start, end, u);
      const p = cam.point(...track(s));
      const q = cam.point(...track(s + 0.001));
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const d = track(s)[2];
      const w = cam.scale(d) * d * (near ? 28 : 26);
      return [p, [-Math.sin(a) * w, Math.cos(a) * w]];
    });
    function side(distance) {
      return section.map(([[x, y], [dx, dy]], i) => {
        const v = typeof distance === 'function' ? distance(i / section.length) : distance;
        return [x + v * dx, y + v * dy];
      });
    }
    for (const [from, to, color] of [
      [-1, 1, gold],
      [-0.73, 0.69, mint],
      [-0.01, 0.45, cream],
      [-0.2, 0.02, teal]
    ]) {
      poly(c, color, side(from).concat(side(to).reverse()));
    }
    for (let j = 0; j < 3; j++) {
      const a = fract(j * 0.37 + t * 0.114);
      const p = Math.floor(100 * a);
      const shine = side(j % 2 ? -0.85 : 0.855).slice(Math.max(0, p - 10), p + 1);
      if (shine.length > 1) poly(c, cream, shine, 2.3 * Math.sin(Math.PI * a));
    }
  }

  function orbitRing(c, center, r, front, t) {
    const [x, y] = center;
    const portion = u => {
      const a = Math.PI * (u + (front ? 0 : 1));
      const dx = 1.61 * r * Math.cos(a);
      const dy = 0.4 * r * Math.sin(a);
      return [x + dx * 0.91 + dy * 0.42, y - dx * 0.42 + dy * 0.91];
    };
    poly(c, front ? cream : mint, samples(46, portion), front ? 3.2 : 2.1);
    const travel = fract(t * 0.12);
    if (travel < 0.5 === front) {
      const [sx, sy] = portion(fract(2 * travel));
      star(c, cream, sx, sy, 7);
    }
  }

  // Local axes follow the 3-D orbital tangent. Banking rotates the panels about the
  // hull, while foreshortening, endcap visibility and the bell follow the line of sight.
  function shipFrame(cam, u) {
    const origin = world(u);
    const forward = unit(subtract(world(u + 0.007), world(u - 0.007)));
    const down = unit([-forward[1], forward[0], 0]);
    const normal = [forward[2] * down[1], -forward[2] * down[0], forward[1] * down[0] - forward[0] * down[1]];
    const observer = [cam.truck, -cam.rise, focal * cam.dolly];
    const view = unit(subtract(observer, origin));
    const facing = Math.atan2(dot(view, down), dot(view, normal));
    function vertex(x, r, a) {
      const y = r * Math.sin(a),
        z = r * Math.cos(a);
      const xyz = origin.map((n, i) => n + forward[i] * x + down[i] * y + normal[i] * z);
      const scale = focal / (xyz[2] - observer[2]);
      return [600 + cam.pan + (xyz[0] - observer[0]) * scale, 338 + (xyz[1] - observer[1]) * scale];
    }
    return { vertex, facing, aft: dot(view, forward) < 0 };
  }

  function engineFire(c, frame, t) {
    const [x, y] = frame.vertex(-129, 0, 0);
    const [x1, y1] = frame.vertex(-54, 0, 0);
    const k = Math.hypot(x1 - x, y1 - y) / 71;
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(y1 - y, x1 - x));
    c.scale(k, k);
    const length = 108 + 14 * Math.sin(t * 14) + 6 * Math.cos(t * 9);
    path(c, rust, `M0 -19 Q-48 -26 ${-length} -17 L-69 -11 L${-length * 1.48} 3 L-84 8 L${-length} 19 Q-48 15 0 23Z`);
    path(c, gold, `M0 -16 Q-52 -17 ${-length * 0.8} -5 L-58 -6 L${-length * 1.13} 3 L-53 9 L-70 17 L0 13Z`);
    path(c, cream, `M0 -11 L${-length * 0.67} -3 L-54 1 L${-length * 0.82} 5 L0 12Z`);
    glow(c, '#fff1b791', -8, 0, 30);
    c.restore();
  }

  function spacecraft(c, frame, t, p) {
    const { vertex, facing, aft } = frame;
    const roll = 0.32 * Math.sin(p * 4.1) - 0.16;
    const arc = (x, r, a = -1.56, b = 1.56) => samples(18, u => vertex(x, r, facing + mix(a, b, u)));
    function band(x1, r1, x2, r2, color, a, b) {
      poly(c, color, arc(x1, r1, a, b).concat(arc(x2, r2, a, b).reverse()));
    }
    function seam(x, r, color, w = 1.5) {
      poly(c, color, arc(x, r), w);
    }
    function cap(x, r, color) {
      poly(
        c,
        color,
        samples(36, u => vertex(x, r, u * TAU))
      );
    }
    function detail(angle, x, r) {
      const point = (n, h) => vertex(x + n, r + h, angle + roll);
      poly(c, navy, [point(-4, -6), point(-3, 13), point(4, 13), point(4, -6)]);
      poly(c, sand, [point(-1.4, -4), point(-1, 13), point(1, 13), point(1.6, -4)]);
      poly(c, navy, [point(-16, 9), point(-17, 17), point(17, 17), point(16, 9)]);
      for (const side of [-1, 1]) {
        poly(c, rust, [point(side * 4, 11), point(side * 15, 10), point(side * 15, 16), point(side * 4, 15)]);
      }
      poly(c, sand, [point(-4, 10), point(-4, 17), point(4, 17), point(4, 10)]);
    }
    function service() {
      band(-55, 48, 53, 48, cream);
      band(-55, 48, 53, 48, gold, -0.92, 0.27);
      band(-55, 48, 53, 48, rust, 0.01, 0.6);
      band(-55, 48, 53, 48, mint, 0.62, 1.51);
      band(-55, 48, 53, 48, navy, 0.84, 1.03);
      band(-55, 48, 53, 48, navy, -1.25, -1.15);
      band(-55, 48, 53, 48, cream, -0.83, -0.77);
      band(-50, 49, -13, 49, sand);
      seam(-54, 49, navy, 2);
      seam(-50, 49, cream, 1.4);
      for (let j = 0; j < 9; j++) {
        const x = -49 + 4.2 * j;
        band(x, 49, x + 2.3, 49, teal, -1.28 + roll, -0.45 + roll);
        band(x, 49, x + 2.3, 49, rust, 0.22 + roll, 0.93 + roll);
        band(x, 49, x + 2.3, 49, mint, 0.94 + roll, 1.4 + roll);
      }
      seam(-12, 49, rust, 2.1);
      band(-8, 48, 36, 48, sand, -1.17, -0.96);
      band(-4, 48, 31, 48, '#fac16a', -0.58, -0.13);
      band(-10, 48, 38, 48, dark, 1.21, 1.3);
      band(-5, 48, 36, 48, cream, 1.29, 1.35);
      seam(36, 48, brick, 1.5);
      band(40, 49, 58, 49, gold);
      for (let i = -3; i < 4; i++)
        band(41, 49, 58, 49, i % 2 ? teal : cream, i * 0.44 - 0.18 + roll, i * 0.44 + 0.18 + roll);
      for (let i = 0; i < 6; i++) band(41 + 2.65 * i, 49, 42.3 + 2.65 * i, 49, navy, 0.21 + roll, 1.26 + roll);
      seam(39, 49, navy, 2.4);
      for (const a of [-1.45, 0.046, 1.59]) detail(a, 18, 48);
      const patch = (x, a) => vertex(x, 49, a + roll);
      poly(c, navy, [patch(6, -0.19), patch(29, -0.19), patch(29, 0.11), patch(6, 0.11)]);
      poly(c, sand, [patch(8, -0.15), patch(27, -0.15), patch(27, 0.065), patch(8, 0.065)]);
      band(10, 50, 26, 50, teal, -0.035 + roll, 0.016 + roll);
      for (let j = 0; j < 5; j++) capDot(-6 + j * 8, 49, -1.069);
      capDot(32, 49, 0.415);
    }
    function capsule() {
      band(56, 48, 67, 47, navy);
      band(65, 47, 133, 18, rust);
      band(65, 47, 133, 18, cream, -1.52, -0.62);
      band(65, 47, 133, 18, teal, 0.21, 0.92);
      band(65, 47, 133, 18, navy, 0.58, 1.48);
      band(72, 44, 84, 39, navy, -1.33, -0.83);
      band(78, 42, 113, 27, dark, -0.46 + roll, 0.21 + roll);
      band(81, 41, 110, 28, rust, -0.38 + roll, 0.147 + roll);
      band(84, 40, 107, 29, teal, -0.31 + roll, 0.086 + roll);
      band(89, 38, 101, 32, cream, 0.64 + roll, 0.98 + roll);
      band(85, 39, 119, 25, navy, -1.25, -1.14);
      band(83, 39, 125, 22, sand, -0.701, -0.622);
      band(114, 26, 129, 20, dark, -0.52 + roll, 0.04 + roll);
      band(115, 26, 127, 21, mint, -0.48 + roll, -0.05 + roll);
      for (let j = 0; j < 3; j++) capDot(70, 45, -0.34 + 0.179 * j + roll);
      seam(66, 47, dark, 2.2);
      seam(112, 27, dark, 1.6);
      band(130, 20, 138, 15, navy);
      band(133, 19, 137, 16, sand, -1.35, 0.33);
      if (!aft) cap(138, 15, teal);
    }
    function capDot(x, r, a) {
      const [px, py] = vertex(x, r, a);
      oval(c, navy, px, py, 2.1);
      oval(c, cream, px, py, 1);
    }
    function engine() {
      band(-66, 45, -55, 49, rust);
      seam(-63, 46, navy, 1.9);
      seam(-59, 47, gold, 1.2);
      if (aft) {
        cap(-66, 45, dark);
        cap(-67, 38, rust);
        cap(-68, 36, navy);
        cap(-69, 26, teal);
        cap(-71, 19, dark);
        for (let i = 0; i < 9; i++) {
          const [x, y] = vertex(-68, 39, (i * TAU) / 9);
          oval(c, gold, x, y, 2.2);
        }
      }
      band(-77, 14, -64, 13, teal);
      band(-95, 16, -77, 10, navy);
      band(-128, 27, -78, 11, navy);
      band(-125, 25, -79, 10, rust, -1.44, 0.32);
      band(-126, 25, -81, 11, teal, 0.49, 1.32);
      band(-128, 27, -111, 22, mint);
      band(-128, 27, -111, 22, navy, 0.49, 1.29);
      band(-128, 27, -111, 22, cream, -1.51, -0.64);
      band(-126, 26, -81, 11, navy, 0.29, 0.42);
      band(-126, 26, -81, 11, cream, -0.84, -0.75);
      seam(-125, 26, navy, 1.6);
      seam(-110, 22, navy, 2.1);
      if (aft) {
        cap(-129, 27, rust);
        cap(-130, 24, navy);
        cap(-131, 15, '#ec7643');
        cap(-132, 9 + Math.sin(t * 14), cream);
      }
    }
    if (aft) {
      capsule();
      service();
      engine();
    } else {
      engine();
      service();
      capsule();
    }
  }

  S.scenes.artemis = (c, t, p) => {
    const cam = new Camera(338, 1, { dolly: 0.3 * p, truck: 148 * p, pan: 33 * p, rise: -20 * p });
    sky(c, cam, 'artemis', t);
    ribbon(c, cam, 0, 1, t, false);
    ribbon(c, cam, 2.72, 3, t, false);
    const earth = cam.point(890, 144, 0.29);
    const radius = 67 * cam.scale(0.29);
    orbitRing(c, earth, radius, false, t);
    planet(c, ...earth, radius, -1.27 + 0.79 * p, true);
    orbitRing(c, earth, radius, true, t);
    const moon = cam.point(470, 356, 0.857);
    planet(c, ...moon, 194 * cam.scale(0.857), -0.284 + 0.587 * p, false);
    ribbon(c, cam, 1, 2.72, t, true);
    // Match velocity across the two Bézier spans, whose handles differ in length.
    const join = 0.615;
    const u = p < join ? mix(1.55, 2, p / join) : mix(2, 2.41, (p - join) / (1 - join));
    const frame = shipFrame(cam, u);
    engineFire(c, frame, t);
    spacecraft(c, frame, t, p);
  };
})();
