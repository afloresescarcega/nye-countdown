(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    ink,
    Camera,
    mix,
    TAU,
    samples,
    rect,
    oval,
    path,
    poly,
    line,
    gradient,
    glow,
    star,
    sky,
    lamp,
    garland,
    tree,
    hedge,
    person,
    agave
  } = S;
  const { navy, dark, teal, mint, gold, cream, sand, rust, brick } = ink;

  // Each corner gives the x, eave and pavement. Interpolate in world coordinates,
  // including inverse depth, so the two clock faces and the arcades turn as one.
  function wall(cam, a, b) {
    const da = cam.depth(a[2]),
      db = cam.depth(b[2]);
    return (u, v) => {
      const d = 1 / ((1 - u) / da + u / db);
      const w = (u * d) / db;
      const y = mix(mix(a[1], a[2], v), mix(b[1], b[2], v), w);
      return cam.point(mix(a[0], b[0], w), y, d);
    };
  }

  function panel(c, f, color, u, v, w, h) {
    poly(c, color, [f(u, v), f(u + w, v), f(u + w, v + h), f(u, v + h)]);
  }
  function arch(c, f, u, y, r, h, color) {
    const p = samples(10, a => f(u - r * Math.cos(a * Math.PI), y - 0.064 * Math.sin(a * Math.PI)));
    p.push(f(u + r, y + h), f(u - r, y + h));
    poly(c, color, p);
  }
  function bay(c, f, i, count, shade, portico) {
    const x = (i + 0.5) / count;
    const w = 0.281 / count;
    const trim = shade ? mint : cream;
    arch(c, f, x, 0.223, w * 1.22, 0.333, trim);
    arch(c, f, x, 0.225, w, 0.32, dark);
    arch(c, f, x, 0.238, w * 0.85, 0.29, shade ? '#9e573c' : '#e9a84b');
    panel(c, f, navy, x - w * 0.095, 0.187, w * 0.19, 0.347);
    for (const v of [0.305, 0.407]) panel(c, f, navy, x - w, v, 2 * w, 0.014);
    panel(c, f, trim, x - 1.23 * w, 0.545, w * 2.46, 0.021);
    panel(c, f, trim, x - 0.29 * w, 0.117, w * 0.58, 0.043);
    arch(c, f, x, 0.751, w * (portico ? 1.2 : 1.1), 0.16, shade ? teal : sand);
    arch(c, f, x, 0.751, w, 0.16, navy);
    if (!portico) {
      panel(c, f, shade ? brick : gold, x - w * 0.8, 0.76, w * 1.6, 0.134);
      panel(c, f, navy, x - w * 0.06, 0.76, w * 0.12, 0.134);
    }
    if (!portico) return;
    // The ground-floor arches are recessed below an open, sunlit colonnade.
    for (let k = 0; k < 5; k++) {
      for (const s of [-1, 1]) {
        const u = x + s * w * 1.13;
        panel(c, f, shade ? teal : '#b44f34', u - 0.21 * w, 0.752 + 0.031 * k, 0.43 * w, 0.026);
        panel(c, f, shade ? mint : sand, u - 0.21 * w, 0.774 + 0.031 * k, 0.43 * w, 0.004);
      }
    }
    panel(c, f, shade ? teal : brick, x - 0.68 * w, 0.771, 1.36 * w, 0.128);
    for (const u of [x - 0.61 * w, x + 0.06 * w]) panel(c, f, shade ? navy : dark, u, 0.782, 0.55 * w, 0.115);
    for (let j = 0; j <= 4; j++) {
      const angle = (j * Math.PI) / 4;
      poly(
        c,
        shade ? mint : cream,
        [f(x, 0.748), f(x + w * 0.87 * Math.cos(angle), 0.748 - 0.055 * Math.sin(angle))],
        0.85
      );
    }
    for (const j of [-1, 1]) {
      const u = x + (j * 0.5) / count;
      panel(c, f, shade ? teal : brick, u - 0.041, 0.052, 0.086, 0.566);
      panel(c, f, trim, u - 0.031, 0.072, 0.058, 0.52);
      panel(c, f, shade ? mint : '#cf8340', u + 0.011, 0.071, 0.017, 0.522);
      panel(c, f, trim, u - 0.047, 0.079, 0.098, 0.029);
      panel(c, f, trim, u - 0.047, 0.561, 0.098, 0.028);
    }
  }

  function balustrade(c, f, u, v, w, h, count, shade) {
    const color = shade ? mint : cream;
    panel(c, f, shade ? navy : brick, u, v, w, h);
    for (let i = 0; i < count; i++) {
      const x = u + ((i + 0.24) * w) / count;
      panel(c, f, color, x, v, (w / count) * 0.42, h);
      panel(c, f, color, x - (w / count) * 0.082, v + 0.23 * h, (w / count) * 0.58, h * 0.27);
    }
    panel(c, f, color, u - 0.012, v, w + 0.024, h * 0.18);
    panel(c, f, color, u - 0.012, v + h * 0.86, w + 0.024, h * 0.17);
  }

  function arcade(c, cam, a, b, count, shade = false, portico = false) {
    const f = wall(cam, a, b);
    const trim = shade ? mint : cream;
    panel(c, f, shade ? '#833b32' : '#d86641', 0, 0, 1, 1);
    panel(c, f, shade ? '#66382d' : '#ba472d', 0, 0.05, 1, 0.046);
    panel(c, f, shade ? navy : teal, 0, 0.901, 1, 0.099);
    for (let i = 0; i < count; i++) bay(c, f, i, count, shade, portico);
    panel(c, f, shade ? '#224558' : '#bb5431', 0, 0.666, 1, 0.016);
    panel(c, f, shade ? teal : gold, 0, 0.892, 1, 0.022);
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) / count;
      panel(c, f, shade ? mint : cream, x - 0.33 / count, 0.705, 0.66 / count, 0.011);
      panel(c, f, shade ? '#d89a50' : sand, x - 0.035, 0.681, 0.07, 0.032);
    }
    panel(c, f, trim, -0.035, -0.027, 1.07, 0.039);
    panel(c, f, navy, -0.05, 0.015, 1.1, 0.026);
    panel(c, f, trim, -0.04, 0.04, 1.08, 0.023);
    panel(c, f, trim, 0, 0.591, 1, 0.033);
    panel(c, f, shade ? dark : '#a94e31', 0, 0.622, 1, 0.021);
    for (let i = 0; i < 14; i++) panel(c, f, gold, i / 14, 0.019, 0.018, 0.011);
    if (portico) balustrade(c, f, 0, 0.556, 1, 0.052, 21, shade);
  }

  function gable(c, cam, a, b, peak, shade) {
    const foot = (a[2] + b[2]) * 0.5;
    const top = cam.point(peak[0], peak[1], cam.depth(foot));
    const [x1, y1] = cam.point(a[0], a[1], cam.depth(a[2]));
    const [x2, y2] = cam.point(b[0], b[1], cam.depth(b[2]));
    const trim = shade ? mint : cream;
    poly(c, trim, [[x1, y1], top, [x2, y2]]);
    const width = x2 - x1;
    const k = cam.scale(cam.depth(foot));
    for (const [n, color] of [
      [0.063, navy],
      [0.118, trim],
      [0.179, shade ? brick : gold]
    ]) {
      const inset = n * width;
      poly(c, color, [
        [x1 + inset, mix(y1, y2, n) - 4 * k],
        [top[0], top[1] + n * 77 * k],
        [x2 - inset, mix(y2, y1, n) - 4 * k]
      ]);
    }
    for (let j = 0; j < 15; j++) {
      const u = (j + 0.5) / 15;
      line(c, trim, 2, mix(x1, x2, u), mix(y1, y2, u) - 3 * k, mix(x1, x2, u), mix(y1, y2, u));
    }
    const y = mix(top[1], (y1 + y2) / 2, 0.65);
    oval(c, trim, top[0], y, 11 * k, 12 * k);
    oval(c, shade ? teal : gold, top[0], y, 8 * k, 9 * k);
    star(c, trim, top[0], y, 6.7 * k, 5, 0.45);
  }

  function dial(c, f, t) {
    const px = (a, r) => f(0.5 + r * 0.29 * Math.sin(a), 0.5 - r * 0.315 * Math.cos(a));
    poly(
      c,
      navy,
      samples(32, u => px(u * TAU, 1))
    );
    poly(
      c,
      cream,
      samples(32, u => px(u * TAU, 0.93))
    );
    for (let i = 0; i < 12; i++) poly(c, rust, [px((i * TAU) / 12, 0.75), px((i * TAU) / 12, 0.88)], 1.1);
    for (const [a, r] of [
      [-0.51, 0.55],
      [-0.21, 0.76],
      [(t * TAU) / 60, 0.88]
    ]) {
      poly(c, r === 0.88 ? rust : dark, [px(0, 0), px(a, r)], r === 0.88 ? 0.9 : 1.8);
    }
  }

  function clockTower(c, cam, t) {
    const d = cam.depth(542);
    cam.stand(c, 472, 0, 1, d);
    path(c, brick, 'M-43 180 Q-31 110 0 103 Q35 111 43 180Z');
    path(c, rust, 'M-15 180 Q-14 106 0 103 Q35 111 43 180Z');
    path(c, gold, 'M-16 170 Q-12 106 0 103 Q20 120 21 165', 2.4);
    rect(c, gold, -3, 72, 6, 36);
    for (const x of [-28, 21]) {
      oval(c, sand, x, 147, 10, 13);
      oval(c, teal, x, 147, 6, 9);
      rect(c, sand, x - 10, 145, 3, 17);
      rect(c, sand, x + 7, 145, 3, 17);
      line(c, cream, 2, x - 11, 141, x, 131);
      line(c, cream, 2, x, 131, x + 11, 141);
    }
    oval(c, gold, 0, 103, 5.5, 8);
    oval(c, sand, 0, 96, 4.5, 2);
    glow(c, '#ffd06892', 0, 65, 32 + 4 * Math.cos(t * 2));
    star(c, cream, 0, 65, 22, 5, 0.41);
    star(c, gold, 0, 65, 17, 5, 0.41);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      poly(c, sand, [
        [0, 65],
        [17 * Math.sin(a), 65 - 17 * Math.cos(a)],
        [5 * Math.sin(a + 0.63), 65 - 5 * Math.cos(a + 0.63)]
      ]);
    }
    c.restore();
    for (const [a, b, shade] of [
      [[421, 180, 528], [458, 164, 553], true],
      [[458, 164, 553], [517, 178, 536], false]
    ]) {
      const f = wall(cam, a, b);
      panel(c, f, shade ? teal : '#edab4c', 0, 0, 1, 0.55);
      const trim = shade ? mint : cream;
      const casing = shade ? navy : brick;
      panel(c, f, shade ? mint : sand, 0.107, 0.016, 0.786, 0.141);
      for (const x of [0, 0.873]) {
        panel(c, f, trim, x, 0.01, 0.111, 0.145);
        panel(c, f, casing, x + 0.002, 0.012, 0.027, 0.142);
        panel(c, f, shade ? teal : gold, x + 0.068, 0.022, 0.02, 0.121);
      }
      poly(c, trim, [f(-0.11, 0), f(0.5, -0.032), f(1.11, 0)]);
      poly(c, navy, [f(-0.05, -0.003), f(0.5, -0.029), f(1.05, -0.003)], 1.75);
      for (let j = 0; j < 3; j++) {
        panel(c, f, shade ? navy : brick, -0.06, j * 0.167, 1.12, 0.032);
        panel(c, f, shade ? mint : cream, -0.1, j * 0.167, 1.2, 0.017);
      }
      const clock = (u, v) => f(u, 0.013 + 0.15 * v);
      dial(c, clock, t);
      const mid = (u, v) => f(u, 0.172 + 0.172 * v);
      arch(c, mid, 0.5, 0.28, 0.258, 0.55, trim);
      arch(c, mid, 0.5, 0.306, 0.185, 0.51, navy);
      panel(c, mid, casing, 0.1, 0.123, 0.79, 0.03);
      panel(c, mid, trim, 0.468, 0.178, 0.064, 0.115);
      for (const x of [0, 0.82]) {
        panel(c, mid, casing, x, 0.11, 0.18, 0.84);
        panel(c, mid, trim, x, 0.11, 0.15, 0.84);
        panel(c, mid, shade ? teal : gold, x + 0.025, 0.13, 0.035, 0.75);
        panel(c, mid, trim, x - 0.024, 0.143, 0.232, 0.057);
      }
      balustrade(c, mid, -0.05, 0.672, 1.1, 0.201, 15, shade);
      panel(c, mid, trim, -0.094, 0.884, 1.19, 0.086);
      panel(c, mid, casing, -0.094, 0.97, 1.19, 0.058);
    }
  }

  function courthouse(c, cam, t) {
    clockTower(c, cam, t);
    const side = [196, 384, 557],
      corner = [307, 346, 572],
      center = [478, 355, 573];
    const A = [354, 329, 590],
      B = [434, 342, 583],
      C = [503, 349, 594],
      D = [622, 365, 587];
    const E = [649, 374, 580],
      F = [705, 382, 570];
    const at = ([x, y, foot]) => cam.point(x, y, cam.depth(foot));
    poly(c, brick, [side, corner, A, B, center, C, D, E, F, [675, 325, 566], [370, 275, 561], [245, 311, 554]].map(at));
    poly(c, teal, [[196, 384, 557], [240, 311, 550], [357, 325, 560], corner].map(at));
    for (let j = 0; j < 27; j++) {
      const x = 375 + j * 11;
      poly(
        c,
        '#d871474a',
        [
          [x, 279 + j * 1.81, 560],
          [x + 11, 359 + j, 567]
        ].map(at),
        1.1
      );
    }
    for (const [x, y, z, w] of [
      [367, 258, 576, 62],
      [646, 316, 565, 47]
    ]) {
      cam.stand(c, x, y, 1, cam.depth(z));
      poly(c, navy, [
        [-w * 0.75, 69],
        [-w * 0.36, 0],
        [w * 0.48, 4],
        [w, 86]
      ]);
      poly(c, rust, [
        [-w * 0.36, 0],
        [w * 0.48, 4],
        [w, 88],
        [-w * 0.56, 76]
      ]);
      path(c, cream, 'M-12 67 V41 L10 29 L26 37 V72Z');
      rect(c, navy, -4, 42, 23, 28);
      rect(c, gold, -3, 48, 20, 2);
      for (let i = 0; i < 5; i++) rect(c, teal, -3, 52 + 3 * i, 20, 1.3);
      path(c, navy, 'M-17 44 L9 27 L30 38 L10 33Z');
      for (let i = 0; i <= 10; i++) {
        const tx = -w * 0.39 + i * w * 0.087;
        line(c, gold, 1.2, tx, -6 + i * 0.4, tx, 3 + i * 0.4);
        oval(c, sand, tx, -6 + i * 0.4, 1.23);
      }
      line(c, sand, 2, -w * 0.4, 0, w * 0.48, 4);
      line(c, gold, 1, -w * 0.4, -4, w * 0.48, 0);
      c.restore();
    }
    arcade(c, cam, side, corner, 4, true, true);
    arcade(c, cam, corner, center, 5);
    arcade(c, cam, center, F, 7);
    arcade(c, cam, corner, A, 2, true);
    arcade(c, cam, A, B, 2);
    arcade(c, cam, center, C, 1, true);
    arcade(c, cam, C, D, 3, false, true);
    arcade(c, cam, E, F, 2);
    gable(c, cam, side, corner, [243, 318], true);
    gable(c, cam, C, D, [567, 305], false);
    for (let i = 0; i < 7; i++) {
      const l = 219 - 7 * i,
        r = 268 - 4 * i,
        y = 548 + 5 * i;
      const edge = cam.ground([
        [l, y],
        [r, y + 6],
        [r - 4, y + 11],
        [l - 7, y + 5]
      ]);
      poly(c, '#cd9354', edge);
      poly(c, navy, edge.slice(0, 2), 1.5);
    }
    for (let j = 0; j < 7; j++) {
      const y = 566 + j * 5;
      cam.stand(c, 565, y);
      rect(c, brick, -41 - 6 * j, 0, 82 + 12 * j, 5);
      rect(c, sand, -41 - 6 * j, 0, 82 + 12 * j, 3);
      c.restore();
    }
    for (const x of [532, 597]) {
      const a = cam.point(x, 555, cam.depth(570));
      const b = cam.point(x - 13, 579, cam.depth(591));
      poly(c, navy, [a, b], 2.2);
      line(c, navy, 1.8, ...b, b[0], b[1] + 16);
    }
  }

  function gazebo(c, cam, t) {
    const d = cam.depth(608);
    function rim(i, y, r) {
      const a = ((i + 0.5) * TAU) / 8;
      const k = 1 / (1 - (r * Math.cos(a)) / 800);
      return cam.point(943 + r * Math.sin(a) * k, cam.horizon + (y - cam.horizon) * k, d * k);
    }
    const floor = Array.from({ length: 8 }, (_, i) => rim(i, 595, 82));
    poly(c, navy, floor);
    const post = i => {
      const a = rim(i, 506, 79),
        b = rim(i, 598, 79);
      line(c, sand, 6, ...a, ...b);
      line(c, cream, 1.7, a[0] - 2, a[1], b[0] - 2, b[1]);
      glow(c, '#ffd57680', a[0], a[1] + 15, 16);
    };
    function rail(i, color) {
      const a = rim(i - 1, 566, 79),
        b = rim(i, 566, 79);
      const e = rim(i - 1, 595, 79),
        f = rim(i, 595, 79);
      poly(c, color, [a, b], 3);
      for (let j = 1; j < 9; j++) {
        const u = j / 9;
        const x = mix(a[0], b[0], u),
          y = mix(a[1], b[1], u);
        const tx = mix(e[0], f[0], u),
          ty = mix(e[1], f[1], u);
        line(c, color, 2, x, y, tx, ty);
        oval(c, color, mix(x, tx, 0.33), mix(y, ty, 0.33), 1.8, 2.7);
      }
    }
    for (let i = 2; i < 7; i++) {
      post(i);
      rail(i, teal);
    }
    for (let i = -2; i <= 2; i++) {
      post(i - 1);
      const e = rim(i - 1, 595, 79),
        f = rim(i, 595, 79);
      poly(c, brick, [e, f, rim(i, 612, 79), rim(i - 1, 612, 79)]);
      poly(c, cream, [e, f], 2.9);
      if (i !== 0) rail(i, sand);
      else {
        for (let j = 0; j < 5; j++) {
          const y = e[1] + j * 5;
          rect(c, navy, e[0] - 2 * j, y, f[0] - e[0] + 4 * j, 5);
          rect(c, rust, e[0] - 2 * j, y + 1, f[0] - e[0] + 4 * j, 3);
        }
      }
      const left = rim(i - 1, 504, 83),
        right = rim(i, 504, 83);
      const top = cam.point(943, 452, d);
      poly(c, [teal, gold, rust, navy, teal][i + 2], [left, right, top]);
      poly(c, sand, [left, top], 1.4);
      const arc = u => {
        const h = 533 - 21 * Math.sqrt(4 * u * (1 - u));
        const [ax, ay] = rim(i - 1, h, 79);
        const [bx, by] = rim(i, h, 79);
        return [mix(ax, bx, u), mix(ay, by, u)];
      };
      poly(c, gold, [right, left, ...samples(15, arc)]);
      poly(c, cream, samples(15, arc), 2.9);
      poly(c, sand, [left, right], 5);
      for (let j = 1; j < 7; j++) {
        const u = j / 7;
        const light = 1.7 + 0.6 * Math.sin(t * 3 + j);
        const [bx, by] = arc(u);
        line(c, gold, 1, bx, by, bx, by + 7);
        oval(c, cream, bx, by + 8, light);
      }
    }
    cam.stand(c, 943, 453, 1, d);
    rect(c, gold, -16, 0, 32, 13);
    path(c, brick, 'M-20 0 L0 -13 L20 0Z');
    line(c, cream, 1.7, 0, -11, 0, -27);
    c.restore();
  }

  function shops(c, cam) {
    cam.plane(c, cam.depth(562));
    for (let i = 0; i < 14; i++) {
      const x = i * 104 - 70;
      const h = 84 + 25 * Math.sin(i * 12.9);
      rect(c, [teal, rust, gold][i % 3], x, 562 - h, 107, h + 11);
      rect(c, sand, x, 562 - h, 106, 6);
      rect(c, navy, x + 9, 536, 87, 39);
      rect(c, teal, x + 11, 538, 27, 30);
      rect(c, teal, x + 65, 538, 27, 30);
      rect(c, sand, x + 39, 537, 3, 38);
      rect(c, sand, x + 60, 537, 3, 38);
      rect(c, gold, x + 45, 553, 1.4, 8);
      poly(c, '#f6d6a552', [
        [x + 69, 538],
        [x + 92, 538],
        [x + 92, 565]
      ]);
      rect(c, rust, x + 11, 568, 26, 3);
      rect(c, rust, x + 65, 568, 27, 3);
      for (let j = 0; j < 4; j++) {
        rect(c, sand, x + 8 + j * 23, 574 - h, 17, 31);
        rect(c, navy, x + 10 + j * 23, 578 - h, 13, 25);
      }
      for (let j = 0; j < 13; j++) {
        const left = x + j * 8;
        poly(c, j % 2 ? cream : i % 2 ? rust : teal, [
          [left, 523],
          [left + 8, 523],
          [left + 4, 538],
          [left - 4, 538]
        ]);
      }
    }
    c.restore();
  }

  function square(c, cam, t, p) {
    for (const x of [277, 829, 1098]) lamp(c, cam, x, 617, x === 277 ? 153 : 119, t);
    for (const [x, y, h, color] of [
      [20, 616, 377, 0],
      [1149, 600, 353, 1],
      [1198, 634, 305, 0],
      [157, 584, 109, 0]
    ]) {
      tree(c, cam, x, y, h, color, t, 0);
    }
    garland(c, cam, [133, 370, 613], [336, 373, 579], 61, t, false, 0.82);
    garland(c, cam, [74, 447, 635], [342, 367, 579], 42, t, false, 0.88);
    garland(c, cam, [385, 370, 581], [1108, 333, 616], 109, t, false, 0.88);
    garland(c, cam, [699, 406, 570], [1060, 425, 601], 28, t, false, 0.65);
    garland(c, cam, [705, 429, 570], [958, 465, 610], 40, t, false, 0.72);
    for (const [x, y, h, color] of [
      [734, 572, 97, 3],
      [755, 575, 82, 2],
      [1043, 578, 112, 1],
      [120, 579, 116, 3]
    ]) {
      tree(c, cam, x, y, h, color, t, 1);
      hedge(c, cam, x, y + 8, 50, 16, teal);
    }
    gazebo(c, cam, t);
    hedge(c, cam, 874, 621, 62, 25, teal);
    hedge(c, cam, 1021, 615, 57, 32, navy);
    for (const x of [851, 889, 995, 1041]) agave(c, cam, x, 622, 1.1, x < 900 ? navy : mint, t, true);
    const groups = [
      [74, 598, 39, 3],
      [133, 606, 48, 3],
      [461, 626, 56, 4],
      [632, 625, 54, 3],
      [685, 621, 48, 3],
      [1078, 607, 39, 4],
      [306, 638, 62, 2],
      [366, 646, 65, 3],
      [718, 646, 63, 3],
      [224, 658, 71, 2],
      [415, 661, 77, 3],
      [773, 664, 72, 3],
      [520, 671, 78, 4]
    ];
    for (const [x, y, h, n] of groups) {
      for (let i = 0; i < n; i++) {
        const id = Math.floor(x / 7) + i;
        const size = i === 1 && x % 2 ? h * 0.57 : h - (i % 3) * 2;
        const walking = x === 306 || x === 74;
        const pose = walking ? 'walk' : id % 4 === 0 ? 'wave' : 'still';
        person(
          c,
          cam,
          x + i * h * 0.34 + (walking ? 37 * p : 0),
          y - (i % 2) * 2,
          size,
          id,
          t,
          pose,
          walking || i < n / 2 ? 1 : -1
        );
      }
    }
    for (const x of [-36, 1233]) {
      hedge(c, cam, x, 649, 181, 49, teal);
      hedge(c, cam, x, 671, 285, 59, rust, 3);
      hedge(c, cam, x, 688, 347, 54, navy, 1);
      agave(c, cam, x < 0 ? 78 : 1128, 695, 1.82, teal, t, true);
    }
  }

  S.scenes.midterms = (c, t, p) => {
    const cam = new Camera(413, 219, {
      dolly: 0.171 * p,
      truck: -131 * p,
      pan: -73 * p + 14 * Math.sin(p * Math.PI),
      tilt: 59 * p,
      rise: -75 * p
    });
    sky(c, cam, 'midterms', t);
    rect(c, gradient(c, 0, 500, 0, 675, '#e6ad56', sand, '#f7d593'), 0, cam.point(0, 513)[1], 1200, 255);
    for (let i = 0; i < 12; i++) hedge(c, cam, i * 110, 520, 140, 84 + (i % 3) * 18, teal, i);
    shops(c, cam);
    poly(
      c,
      '#b1663545',
      cam.ground([
        [0, 573],
        [640, 576],
        [274, 616],
        [380, 683],
        [-33, 715]
      ])
    );
    poly(
      c,
      '#e4ad60',
      cam.ground([
        [955, 576],
        [1620, 555],
        [1550, 762],
        [741, 762]
      ])
    );
    const curb = samples(48, u => cam.point(840 + 475 * u, 680 - 107 * Math.sqrt(u)));
    poly(c, rust, curb, 9);
    poly(c, sand, curb, 6);
    for (const x of [0, 1200]) {
      const edge = samples(25, u => cam.point(x + (x === 0 ? 1 : -1) * 367 * u, 626 + 86 * u * u));
      poly(c, teal, edge.concat([cam.point(x, 728)]));
      poly(c, cream, edge, 2);
    }
    courthouse(c, cam, t);
    square(c, cam, t, p);
  };
})();
