(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    Camera,
    ink,
    TAU,
    samples,
    rect,
    line,
    path,
    oval,
    poly,
    star,
    glow,
    gradient,
    tree,
    hedge,
    lamp,
    garland,
    person,
    agave,
    sky,
    fract,
    mix,
    cubic
  } = S;
  const { navy, teal, mint, cream, gold, rust, brick, sand } = ink;

  // A single oval in world space. Radius goes from the pitch to the roof. Altitude,
  // angle and depth are shared by the rake of the seating, the sill and the foundations.
  function stadium(cam) {
    const d = cam.depth(473);
    function field(x, z, y) {
      const k = 1 / (1 - 0.266 * z);
      return cam.point(600 + x * k, cam.horizon + (y - cam.horizon) * k, d * k);
    }
    const point = (a, r, y) => field(433 * r * Math.sin(a), r * Math.cos(a), y);
    const ring = (r, y) => samples(100, u => point(u * TAU, r, y));
    function strip(c, color, r, y, r2, y2) {
      poly(c, color, ring(r, y).concat(ring(r2, y2).reverse()));
    }
    return { field, point, ring, strip };
  }

  function floodlight(c, cam, x, y, t, i) {
    const d = cam.depth(i % 2 ? 405 : 476);
    const k = cam.scale(d);
    const [px, py] = cam.point(x, y, d);
    const [tx, ty] = cam.point(600 + 165 * Math.sin(t * 0.67 + 2.5 * i), 431, 0.57);
    const span = 94 * k;
    cam.stand(c, x, y, 1, d);
    for (let j = 0; j < 6; j++) {
      const a = 9 + j;
      const v = 19 + j * 24;
      poly(
        c,
        rust,
        [
          [-a, v],
          [a + 1, v + 24],
          [-a - 1, v + 24],
          [a, v]
        ],
        1.8
      );
      line(c, '#bd6c43', 2.3, -a, v, -a - 1, v + 24);
      line(c, '#cf794d', 2.3, a, v, a + 1, v + 24);
    }
    c.rotate(x > 600 ? -0.166 : 0.166);
    rect(c, navy, -19, -22, 38, 44);
    rect(c, i % 2 ? sand : rust, -18, -21, 36, 42);
    rect(c, teal, -16, -19, 32, 38);
    const lit = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 2);
    for (let j = 0; j < 5; j++) {
      for (let n = 0; n < 6; n++) oval(c, i % 2 ? cream : gold, -12 + j * 6, -15 + n * 6, 1.97 + 0.49 * lit);
    }
    glow(c, i % 2 ? '#ffdc8588' : '#ffbf5744', 0, 0, 44 + 13 * lit);
    c.restore();
    const a = x > 600 ? -1 : 1;
    const g = gradient(c, px, py, tx, ty, '#ffdf8cae', '#ffcf7166', '#ffe7ac12');
    poly(c, g, [
      [px - a * 15 * k, py + 10],
      [px + a * 13 * k, py - 7],
      [tx + a * span, ty],
      [tx - a * span, ty]
    ]);
    poly(c, '#ffe8a738', [
      [px - a * 12 * k, py + 12],
      [px + a * 10 * k, py],
      [tx + a * span * 0.25, ty],
      [tx - a * span * 0.4, ty]
    ]);
  }

  // A pass begins and ends at the moving player's foot, with a separate ground shadow.
  function football(c, field, t) {
    const formation = [
      [187, -0.22],
      [149, 0.16],
      [136, -0.4],
      [106, -0.14],
      [76, 0.33],
      [73, -0.32],
      [51, -0.04],
      [9, -0.21],
      [-32, 0.06],
      [-64, -0.33]
    ];
    function run(i) {
      const [x, z] = formation[i % 10];
      const sign = i < 10 ? -1 : 1;
      return [sign * x + 14 * Math.sin(i * 4 + t), z + 0.071 * Math.cos(i * 5 + t * 0.71)];
    }
    const passes = [5, 7, 9, 13, 12, 16, 17, 19, 6, 3];
    const position = t * 0.62;
    const index = Math.floor(position);
    const from = run(passes[index % passes.length]);
    const to = run(passes[(index + 1) % passes.length]);
    const f = fract(position);
    const ballX = mix(from[0], to[0], f);
    const ballZ = mix(from[1], to[1], f);
    const players = Array.from({ length: 20 }, (_, i) => [...run(i), i < 10 ? rust : cream, i]);
    for (const side of [-1, 1]) players.push([side * 210, ballZ * 0.27, teal, side]);
    players.sort((a, b) => a[1] - b[1]);
    for (const [x, z, color, i] of players) {
      const [px, py] = field(x, z, 427);
      const step = 1.46 * Math.sin(t * 9 + i);
      oval(c, '#303b393d', px + 1, py + 1, 3.8, 1.2);
      line(c, navy, 1.2, px, py - 3, px - step, py + 0.5);
      line(c, navy, 1.2, px, py - 3, px + step, py + 0.5);
      oval(c, navy, px, py - 7, 1.45, 1.62);
      line(c, color, 3.35, px, py - 5.9, px, py - 2.4);
    }
    oval(c, '#303b3977', ...field(ballX, ballZ, 427), 2.5, 1.1);
    const ball = field(ballX, ballZ, 425 - 44 * f * (1 - f));
    oval(c, navy, ...ball, 2.4);
    oval(c, cream, ...ball, 1.87);
  }

  function match(c, model, t) {
    const { field, ring } = model;
    const at = (x, z) => field(x, z, 427);
    poly(c, '#a9a457', ring(0.714, 427));
    for (let i = 0; i < 8; i++) {
      const x = -224 + 56 * i;
      poly(c, i % 2 ? '#bcb46a' : '#8d985e', [at(x, -0.52), at(x + 56, -0.52), at(x + 56, 0.52), at(x, 0.52)]);
    }
    poly(c, cream, [at(-223, -0.52), at(223, -0.52), at(223, 0.52), at(-223, 0.52), at(-223, -0.52)], 1.4);
    poly(c, cream, [at(0, -0.52), at(0, 0.52)], 1.5);
    poly(
      c,
      cream,
      samples(35, u => at(36 * Math.cos(u * TAU), 0.12 * Math.sin(u * TAU))),
      1.2
    );
    for (const side of [-1, 1]) {
      poly(c, cream, [at(side * 223, -0.3), at(side * 162, -0.3), at(side * 162, 0.3), at(side * 223, 0.3)], 1.6);
      poly(c, cream, [at(side * 223, -0.17), at(side * 201, -0.17), at(side * 201, 0.17), at(side * 223, 0.17)], 1);
      for (let i = -3; i <= 3; i++) {
        const z = i * 0.04;
        poly(c, '#ffebbca0', [at(side * 244, z), field(side * 233, z, 412), field(side * 223, z, 410)], 1);
      }
      poly(
        c,
        cream,
        [at(side * 223, -0.12), field(side * 223, -0.12, 410), field(side * 223, 0.12, 410), at(side * 223, 0.12)],
        2
      );
    }
    football(c, field, t);
  }

  function bowl(c, model, t) {
    const { ring, point, strip } = model;
    poly(c, navy, ring(1, 366));
    strip(c, gold, 1, 367, 0.64, 423);
    strip(c, rust, 0.98, 368, 0.65, 421);
    strip(c, navy, 0.802, 394, 0.76, 401);
    strip(c, cream, 0.81, 393, 0.8, 395);
    for (let i = 0; i < 33; i++) {
      const a = 1.43 + i * 0.104;
      const at = (v, da = 0) => point(a + da, 0.976 - 0.31 * v, 369 + 50 * v);
      poly(c, '#efad5b', [at(0), at(0, 0.015), at(1, 0.014), at(1)]);
      poly(c, navy, [at(0.355, 0.03), at(0.355, 0.056), at(0.46, 0.056), at(0.46, 0.03)]);
      for (let j = 0; j < 48; j++) {
        const v = 0.05 + Math.floor(j / 6) * 0.122;
        if (v > 0.48 && v < 0.62) continue;
        const [x, y] = at(v, 0.025 + 0.013 * (j % 6) + 0.003 * Math.cos(j + i * 4));
        const wave = Math.max(0, Math.cos(t * 2.2 + i * 0.41)) ** 6;
        const sparkle = Math.cos(t * 3 + i * 0.44 - j);
        oval(c, [cream, gold, navy, sand, mint][(i + j) % 5], x, y - 2.3 * wave, 1.1 + 0.26 * sparkle);
      }
    }
    match(c, model, t);
    poly(c, cream, ring(1, 366), 5.6);
    poly(c, sand, ring(0.98, 368), 2.4);
  }

  function stadiumArch(c, model, a, w) {
    const point = (u, y, r = 0.97) => model.point(a + u * w, r, y);
    const section = (color, r, y, r2, y2) => {
      const top = samples(5, u => point(u, y, r));
      const base = samples(5, u => point(u, y2, r2));
      poly(c, color, top.concat(base.reverse()));
    };
    section(navy, 0.99, 370, 0.97, 475);
    section(teal, 0.97, 394, 0.97, 454);
    section(rust, 0.97, 445, 0.97, 457);
    function vault(color, offset, top, bottom) {
      const p = samples(14, f =>
        point(0.5 - (0.34 - offset) * Math.cos(f * Math.PI), 417 - (417 - top) * Math.sin(f * Math.PI))
      );
      poly(c, color, p.concat([point(0.84 - offset, bottom), point(0.16 + offset, bottom)]));
    }
    vault(cream, 0, 402, 447);
    vault(rust, 0.04, 403, 442);
    poly(c, gold, [point(0.23, 425), point(0.77, 425), point(0.77, 437), point(0.23, 437)]);
    vault('#f0ab4a', 0.128, 409, 439);
    poly(c, cream, [point(0.14, 437), point(0.86, 437), point(0.88, 446), point(0.12, 446)]);
    for (const x of [0.35, 0.65]) poly(c, '#c96437', [point(x, 411), point(x, 437)], 1.1);
    poly(c, gold, [point(0.44, 399), point(0.56, 399), point(0.55, 405), point(0.45, 405)]);
    section(navy, 0.97, 453, 0.97, 474);
    section(rust, 0.97, 451, 0.97, 454);
    poly(c, navy, [point(-0.1, 388), point(0.13, 388), point(0.15, 475), point(-0.11, 475)]);
    poly(c, gold, [point(0, 391), point(0, 474), point(0.068, 474), point(0.087, 401), point(0.16, 392)]);
    section(navy, 0.99, 373, 0.99, 391);
    section(gold, 1, 368, 1, 380);
    section(cream, 1, 365, 1, 369);
    section(rust, 0.99, 386, 0.99, 389);
    poly(c, cream, [point(0, 368, 1), point(0, 380, 1)], 4.1);
  }

  function shell(c, model) {
    const count = 56;
    const width = TAU / count;
    // Only the outward faces on the near half of the oval occlude the field.
    // Determine the silhouette from the projected edges, not a fixed screen mask.
    for (let i = -19; i <= 18; i++) {
      const a = i * width;
      if (model.point(a + width, 1, 380)[0] > model.point(a, 1, 380)[0]) stadiumArch(c, model, a, width);
    }
    for (const sign of [-1, 1]) {
      const a = 0.408 * sign;
      const corner = (u, y, r = 1.034) => model.point(a + u, y === 360 ? r + 0.008 : r, y);
      const front = (color, u, y, w, h) =>
        poly(c, color, [corner(u, y), corner(u + w, y), corner(u + w, y + h), corner(u, y + h)]);
      const side = 0.057 * sign;
      poly(c, navy, [corner(side, 360), corner(side, 360, 0.964), corner(side, 475, 0.964), corner(side, 475)]);
      front(brick, -0.059, 360, 0.118, 115);
      front(sand, -0.054, 361, 0.103, 113);
      front('#d5763d', -0.047, 365, 0.09, 108);
      front(rust, -0.04, 369, 0.08, 23);
      const [x, y] = corner(0, 380);
      star(c, cream, x, y, 17, 5, 0.46);
      star(c, gold, x, y, 13.8, 5, 0.45);
      for (let i = -2; i <= 2; i++) front(gold, i * 0.014 - 0.002, 399, 0.005, 42);
      front(sand, -0.053, 448, 0.109, 5);
      front(navy, -0.04, 453, 0.076, 22);
    }
    const at = (x, y) => model.field(x, 1.02, y);
    poly(c, navy, [at(-71, 450), at(71, 450), at(71, 474), at(-71, 474)]);
    for (let i = -4; i < 5; i++) {
      const x = i * 14;
      poly(c, cream, [at(x, 456), at(x + 12, 456), at(x + 12, 474), at(x, 474)]);
      poly(c, gold, [at(x, 456), at(x + 12, 456), at(x + 12, 460), at(x, 460)]);
      poly(c, rust, [at(x + 1, 467), at(x + 11, 467)], 1.5);
    }
    poly(c, rust, [at(-81, 449), at(81, 449), at(77, 455), at(-76, 455)]);
    poly(c, sand, [at(-81, 449), at(81, 449)], 2.3);
  }

  function palm(c, cam, x, y, h, t) {
    cam.stand(c, x, y, h / 95);
    path(c, navy, 'M-6 0 Q2 -44 -2 -68 Q9 -55 4 0Z');
    c.translate(0, -65);
    for (let i = 0; i < 11; i++) {
      c.save();
      c.rotate(-2.1 + i * 0.39 + 0.05 * Math.sin(i + 2 * t));
      const r = 32 + 12 * Math.cos(i * 3);
      const color = [teal, navy, mint, navy][i % 4];
      const sign = i < 5 ? -1 : 1;
      c.scale(sign, 1);
      path(c, color, `M0 0 Q-10 ${-r * 0.81} 10 ${-r} Q3 ${-r * 0.79} 4 -7 L0 -14Z`);
      for (let j = 0; j < 4; j++) line(c, color, 2, 0, -5 - j * 4, -8, -10 - j * 4);
      c.restore();
    }
    c.restore();
  }

  function approach(c, cam, t, p) {
    for (const sign of [-1, 1]) {
      const x = n => 600 + sign * n;
      // Both side walks turn around the bowl and narrow towards the far promenade.
      const edge = offset =>
        samples(26, u =>
          cam.point(
            ...cubic(
              [
                [x(426), 451],
                [x(654 + offset), 499],
                [x(497 + offset), 531],
                [x(210 + offset), 653]
              ],
              u
            )
          )
        );
      poly(c, sand, edge(-63).concat(edge(45).reverse()));
      poly(c, cream, edge(39), 2.1);
      poly(c, rust, edge(-59), 3.9);
      for (let i = 0; i < 4; i++) {
        const dx = 609 - 19 * i;
        hedge(c, cam, x(dx), 475 + i * 18, 65, 26 + 14 * i, [navy, mint, teal, brick][i], i + 3);
      }
      lamp(c, cam, x(514), 494, 51, t);
      lamp(c, cam, x(557), 542, 73, t);
      garland(c, cam, [x(514), 450, 494], [x(557), 478, 542], 15, t, true, 0.42);
      for (let i = 0; i < 8; i++) {
        const k = i % 4;
        const dx = (i < 4 ? 519 : 466) - k * 9 - 43 * p;
        const y = (i < 4 ? 499 : 534) + (i % 3) * 4 + 13 * p;
        person(c, cam, x(dx), y, 17 + 6 * Math.floor(i / 4), i + 3, t, 'walk', -sign);
      }
    }
  }

  function fans(c, cam, t, p) {
    for (const sign of [-1, 1]) {
      const x = n => 600 + sign * n;
      poly(
        c,
        teal,
        cam.ground([
          [x(660), 552],
          [x(425), 561],
          [x(292), 610],
          [x(206), 701],
          [x(700), 715]
        ])
      );
      poly(
        c,
        navy,
        cam.ground([
          [x(635), 588],
          [x(497), 565],
          [x(289), 663],
          [x(292), 720],
          [x(700), 720]
        ])
      );
      for (const [dx, y, h] of [
        [491, 556, 58],
        [356, 606, 98],
        [239, 657, 101]
      ]) {
        palm(c, cam, x(dx), y, h, t);
      }
      for (let i = 0; i < 5; i++) {
        const dx = 323 + i * 62;
        tree(c, cam, x(dx), 594 + 10 * i, 94 + i * 16, [2, 0, 4, 1, 3][i], t, i);
        hedge(c, cam, x(dx), 618 + 11 * i, 82, 23 + i * 6, [teal, mint, navy, rust, gold][i], i);
        agave(c, cam, x(dx - 29), 638 + 9 * i, 1.17 + i * 0.14, i % 2 ? gold : mint, t, i % 2 === 0);
      }
      for (const [dx, y, h] of [
        [114, 589, 93],
        [271, 666, 126]
      ])
        lamp(c, cam, x(dx), y, h, t);
      garland(c, cam, [x(114), 498, 589], [x(271), 542, 666], 23, t, true, 0.62);
      garland(c, cam, [x(271), 542, 666], [x(697), 552, 697], 57, t, true, 1);
      hedge(c, cam, x(552), 684, 414, 56, teal, 1);
      hedge(c, cam, x(573), 698, 324, 63, navy);
      palm(c, cam, x(508), 685, 129, t);
      for (let i = 0; i < 5; i++) {
        const dx = 8 + 17 * i + 13 * p;
        person(c, cam, x(dx), 560 + 10 * p + (i % 2) * 4, 19 + (i % 3), i + 5, t, 'walk', sign);
      }
      for (let i = 0; i < 9; i++) {
        const dist = 34 + 19 * i;
        const y = 571 + (i % 3) * 13 + 19 * p;
        person(c, cam, x(dist + 56 * p), y, 26 + (i % 3) * 4, i + (sign + 1) * 4, t, 'walk', sign);
      }
    }
    const people = [
      [392, 650, 48],
      [423, 659, 47],
      [456, 671, 59],
      [495, 620, 35],
      [515, 642, 41],
      [539, 626, 39],
      [554, 657, 49],
      [573, 660, 45],
      [619, 664, 42],
      [638, 660, 46],
      [653, 662, 49],
      [669, 622, 34],
      [705, 662, 41],
      [740, 664, 50],
      [772, 661, 41],
      [799, 636, 36],
      [814, 638, 34]
    ];
    for (const [i, [x, y, h]] of people.entries()) {
      const pose = ['cheer', 'flag', 'scarf', 'wave', 'flag', 'cheer', 'cheer', 'flag', 'still'][i % 9];
      person(c, cam, x, y, h, i + 2, t, pose, i % 2 ? -1 : 1);
    }
  }

  S.scenes.worldcup = (c, t, p) => {
    const cam = new Camera(235, 420, {
      dolly: 0.179 * p,
      truck: 173 * p + 64 * Math.sin(p * Math.PI),
      pan: 89 * p + 28 * Math.sin(p * Math.PI),
      rise: 64 * p,
      tilt: -132 * p
    });
    sky(c, { pan: cam.pan * 0.5, tilt: cam.tilt * 0.32 }, 'worldcup', t);
    rect(c, teal, 0, cam.point(0, 410)[1], 1200, 552);
    for (let i = 0; i < 22; i++) S.tower(c, cam, [i * 64 - 60, 52, 385 + (i % 4) * 12, 6, 440], t);
    rect(c, gold, 0, cam.point(0, 450)[1], 1200, 569);
    for (let i = 0; i < 23; i++) hedge(c, cam, i * 59 - 20, 460, 78, 32 + (i % 3) * 8, navy, i);
    for (const x of [70, 1137, 1041, 137]) palm(c, cam, x, 481, 63, t);
    approach(c, cam, t, p);
    poly(
      c,
      sand,
      cam.ground([
        [497, 524],
        [696, 524],
        [1025, 770],
        [161, 770]
      ])
    );
    for (let i = 0; i < 13; i++) {
      const x = 523 + i * 13;
      const v = 266 + i * 53;
      poly(
        c,
        '#ffedc5a0',
        cam.ground([
          [x, 541],
          [x + 7, 541],
          [v + 26, 719],
          [v, 719]
        ])
      );
    }
    [221, 404, 977, 796].forEach((x, i) => floodlight(c, cam, x, 274, t, i));
    const model = stadium(cam);
    bowl(c, model, t);
    shell(c, model);
    fans(c, cam, t, p);
  };
})();
