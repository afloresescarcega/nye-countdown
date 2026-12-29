(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    Camera,
    ink,
    mix,
    fract,
    clamp,
    cubic,
    samples,
    path,
    chain,
    poly,
    rect,
    oval,
    gradient,
    sky,
    downtown,
    tree,
    hedge,
    person,
    lamp,
    agave
  } = S;
  const { navy, dark, teal, mint, gold, cream, sand, rust, brick } = ink;

  // Cross-sections [distance down the frame, left bank, right bank]. A single smooth
  // channel defines the water, promenades and sailing lanes, even on a hairpin bend.
  function channel(rows) {
    return (u, lane, offset = 0) => {
      const v = clamp(u) * (rows.length - 1);
      const i = Math.min(Math.floor(v), rows.length - 2);
      const f = v - i;
      const a = rows[Math.max(0, i - 1)],
        b = rows[i],
        c = rows[i + 1],
        d = rows[Math.min(i + 2, rows.length - 1)];
      function interpolate(k) {
        const slope = (c[k] - a[k]) * 0.5;
        const exit = (d[k] - b[k]) * 0.5;
        const step = c[k] - b[k];
        return b[k] + f * (slope + f * (3 * step - 2 * slope - exit + f * (slope + exit - 2 * step)));
      }
      return [mix(interpolate(1), interpolate(2), lane) + offset, interpolate(0)];
    };
  }

  const bayou = channel([
    [462, 320, 660],
    [490, 396, 692],
    [510, 452, 780],
    [530, 472, 843],
    [555, 463, 896],
    [575, 383, 909],
    [596, 262, 893],
    [620, 144, 856],
    [650, 55, 791],
    [680, -24, 741],
    [710, -62, 725]
  ]);
  const dallas = {
    route: bayou,
    camera: { horizon: 326, unit: 196 },
    fleet(p) {
      // Enter below the viaduct, pass under the cable deck and reappear downstream.
      const u = 0.365 + 0.344 * p;
      return [{ u, lane: 0.48, direction: 1, length: 56 + 48 * u, color: brick, roof: cream }];
    }
  };

  function reach(cam, route, lateral, from = 0, to = 1, n = 58) {
    return samples(n, f => {
      const u = mix(from, to, f);
      return cam.point(...route(u, lateral(u, f)));
    });
  }

  function bank(c, cam, route, side, a, b, inkColor) {
    const edge = width => samples(58, u => cam.point(...route(u, side, (side ? 1 : -1) * width * (0.24 + u))));
    poly(c, inkColor, edge(a).concat(edge(b).reverse()));
  }

  function water(c, cam, route, t, calm = false) {
    const shape = chain(reach(cam, route, () => 0).concat(reach(cam, route, () => 1).reverse()));
    c.save();
    c.clip(shape);
    rect(c, gradient(c, 0, 450, 0, 675, '#194354', '#367482', '#478a90'), 0, 0, 1200, 675);
    const bands = [
      [0, 0.09, navy],
      [0.11, 0.055, '#5b9794'],
      [0.21, 0.05, sand],
      [0.26, 0.13, mint],
      [0.41, 0.05, '#336b77'],
      [0.49, 0.09, navy],
      [0.61, 0.046, gold],
      [0.71, 0.08, mint],
      [0.82, 0.034, cream],
      [0.93, 0.054, '#275465']
    ];
    bands.forEach(([base, width, color], i) => {
      const center = u => base + 0.021 * Math.sin(u * 6 - i * 3 - 0.59 * t) + u * (i % 2 ? 0.05 : -0.016);
      const start = i % 3 === 1 ? 0 : 0.2 + Math.sin(i + t * 0.32) * 0.091;
      const end = i % 4 === 2 ? 0.81 + 0.058 * Math.sin(t + i) : 1;
      const left = reach(cam, route, center, start, end);
      const right = reach(
        cam,
        route,
        (u, f) =>
          center(u) +
          width * (0.9 + 0.23 * Math.cos(u * 7 - t - i)) * (start ? Math.min(1, f * 3.7) : 1) * (end < 1 ? 1 - f * f : 1),
        start,
        end
      );
      c.globalAlpha = calm ? 0.61 : 0.93;
      poly(c, color, left.concat(right.reverse()));
    });
    // Dashes of reflected light travel down the current, never through the stone coping.
    for (let i = 0; i < 44; i++) {
      const u = fract(i * 0.617 + t * (0.037 + 0.008 * (i % 5)));
      const lane = fract(i * 0.317);
      const [x, y] = route(u, lane);
      const k = 4.3 + Math.sin(i * 7 + t * 2) * 2.3;
      const w = (0.6 + u) * k * 4.5;
      c.globalAlpha = (0.25 + 0.22 * Math.sin(i * 4 + t * 1.8)) * Math.sin(Math.PI * u);
      poly(
        c,
        i % 3 ? cream : navy,
        cam.ground([
          [x - w, y],
          [x + w * 0.45, y - 0.8],
          [x + w, y],
          [x - w * 0.58, y + 1.8]
        ])
      );
    }
    for (let i = 0; i < 26; i++) {
      const u = 0.13 + 0.8 * fract(i * 0.723);
      const [x, y] = route(u, fract(i * 0.318));
      c.globalAlpha = 0.095 + 0.08 * Math.sin(t * 2 + i);
      for (let j = 0; j < 4; j++) {
        const dx = 9 * Math.cos(j * 2 + t * 1.5 + i);
        const w = ((i % 3) + 1) * 10 * (0.7 + 0.36 * Math.sin(i * 5 - t + j));
        const a = x + dx;
        const b = y + j * 2.6;
        poly(
          c,
          i % 2 ? sand : navy,
          cam.ground([
            [a - w, b],
            [a + w, b],
            [a + 1.22 * w, b + 2.4],
            [a - 0.91 * w, b + 2.1]
          ])
        );
      }
    }
    c.restore();
    return shape;
  }

  const corners = [
    [-0.49, -0.13],
    [0.31, -0.13],
    [0.47, -0.085],
    [0.52, 0],
    [0.47, 0.085],
    [0.31, 0.13],
    [-0.49, 0.13]
  ];
  function hull(c, { point, waterline, side }, color) {
    const rim = corners.map(([x, y]) => point(x, y, 0.122));
    poly(c, dark, waterline);
    for (let i = 0; i < corners.length; i++) {
      const j = (i + 1) % corners.length;
      const [a, b] = corners[i];
      const [d, e] = corners[j];
      // Only the faces oriented toward the viewer cover the hull's stripes.
      const x = rim[j][0] - rim[i][0];
      if (x > 0) continue;
      poly(c, cream, [waterline[i], waterline[j], rim[j], rim[i]]);
      poly(c, dark, [waterline[i], waterline[j], point(d * 0.96, e * 0.91, 0.041), point(a * 0.96, b * 0.91, 0.041)]);
      poly(c, color, [rim[i], rim[j], point(d * 0.98, e * 0.97, 0.077), point(a * 0.98, b * 0.97, 0.077)]);
      poly(c, gold, [point(a * 0.98, b * 0.97, 0.071), point(d * 0.98, e * 0.97, 0.071)], 1.3);
    }
    poly(c, color, rim);
    poly(
      c,
      navy,
      corners.map(([x, y]) => point(x * 0.93, y * 0.81, 0.125))
    );
    const near = side * 0.129;
    for (let i = 0; i < 7; i++) {
      const x = -0.36 + 0.092 * i;
      poly(c, teal, [
        point(x, near, 0.085),
        point(x + 0.052, near, 0.085),
        point(x + 0.046, near, 0.112),
        point(x + 0.01, near, 0.112)
      ]);
    }
  }

  function ferryPose(cam, route, { u, lane, direction, length }, t) {
    const [x, y] = route(u, lane);
    const focal = 628;
    // Recover the tangent on the water plane, not the angle on the screen.
    const world = s => {
      const [a, b] = route(s, lane);
      return [(a - 600) / cam.depth(b), -focal / cam.depth(b)];
    };
    const [ax, az] = world(u - 0.004);
    const [bx, bz] = world(u + 0.004);
    const angle = Math.atan2((bz - az) * direction, (bx - ax) * direction);
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    // Boat coordinates are lengths forward, abeam and up. Project bow and stern
    // separately so the hull actually turns and foreshortens as it rounds a bend.
    const heave = 0.006 * Math.sin(t * 2.4 + x * 0.025);
    function point(f, cross, up = 0) {
      const forward = length * (f * dx - cross * dy);
      const toward = length * (f * dy + cross * dx);
      const k = 1 / (1 - toward / focal);
      return cam.point(
        600 + (x - 600 + forward) * k,
        cam.horizon + (y - cam.horizon - length * (up + heave)) * k,
        cam.depth(y) * k
      );
    }
    const waterline = corners.map(([f, q]) => point(f * 0.92, q * 0.84));
    const side = Math.sign(point(0.5, 0)[0] - point(-0.5, 0)[0]);
    return { point, waterline, side, scale: length * cam.scale(cam.depth(y)) };
  }

  function ferry(c, cam, route, boat, t, surface) {
    const pose = ferryPose(cam, route, boat, t);
    const { point, scale: r } = pose;
    // Clip only the shadow and wake. The canopy can pass in front of the bank.
    c.save();
    c.clip(surface);
    const shadow = samples(30, f => point(Math.cos(f * S.TAU) * 0.55, Math.sin(f * S.TAU) * 0.155, -0.012));
    poly(c, '#0b293d9c', shadow);
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const phase = fract(t * 0.82 + i * 0.32);
        c.globalAlpha = 0.92 * Math.sin(phase * Math.PI);
        const trail = samples(12, f =>
          point(
            -0.39 - 0.46 * f - 0.28 * phase,
            sign * (0.114 + f * (0.095 + phase * 0.12) + 0.018 * Math.sin(8 * f - t * 4))
          )
        );
        poly(c, cream, trail, r * 0.018 * (1 - phase * 0.6));
      }
      const wave = samples(23, f =>
        point(
          0.49 - f * 0.94,
          sign * (0.044 + 0.101 * Math.sin(f * Math.PI * 0.72) ** 0.45 + 0.026 * f + 0.008 * Math.sin(19 * f - t * 3)),
          0.004
        )
      );
      poly(c, sand, wave, Math.max(1, r * 0.014));
    }
    c.restore();
    hull(c, pose, boat.color);
    function posts(side) {
      for (const f of [-0.39, 0, 0.32]) {
        poly(c, navy, [point(f, side * 0.104, 0.12), point(f, side * 0.104, 0.31)], r * 0.012);
        poly(c, gold, [point(f + 0.006, side * 0.104, 0.14), point(f + 0.006, side * 0.104, 0.286)], r * 0.0032);
      }
    }
    posts(-pose.side);
    const seats = [];
    for (let i = 0; i < 5; i++) {
      for (const sign of [-1, 1]) seats.push([i * 0.137 - 0.3, sign * 0.057, i + (sign + 1) * 2]);
    }
    seats.sort((a, b) => point(a[0], a[1])[1] - point(b[0], b[1])[1]);
    for (const [f, side, i] of seats) {
      const [px, py] = point(f, side, 0.16);
      const coat = [teal, gold, rust, navy, sand][i % 5];
      const skin = ['#b15d35', sand, '#ed9c57'][i % 3];
      oval(c, coat, px, py, r * 0.031, r * 0.043);
      oval(c, skin, px, py - r * 0.053, r * 0.018, r * 0.024);
      oval(c, dark, px, py - r * 0.069, r * 0.019, r * 0.013);
      if (i % 4 === 0) oval(c, gold, px, py - r * 0.073, r * 0.028, r * 0.006);
      if (i === 1 || i === 6) {
        const hand = [px + r * (0.05 + 0.012 * Math.sin(4 * t + i)), py - r * 0.081];
        poly(c, coat, [[px, py - r * 0.02], [px + r * 0.04, py - r * 0.036], hand], r * 0.013);
        oval(c, skin, ...hand, r * 0.009);
      }
    }
    posts(pose.side);
    const top = [
      [-0.417, -0.122],
      [0.36, -0.122],
      [0.36, 0.122],
      [-0.417, 0.122]
    ];
    poly(
      c,
      brick,
      top.map(([a, b]) => point(a, b, 0.297))
    );
    poly(
      c,
      boat.roof,
      top.map(([a, b]) => point(a, b, 0.315))
    );
    const edge = pose.side * 0.122;
    poly(c, cream, [point(-0.417, edge, 0.317), point(0.36, edge, 0.317)], 1.2);
    poly(c, '#22435849', [
      point(-0.417, 0, 0.316),
      point(0.36, 0, 0.316),
      point(0.36, -0.122, 0.316),
      point(-0.417, -0.122, 0.316)
    ]);
  }

  function car(c, cam, x, y, deckY, sign, size, index, slope) {
    const body = [rust, sand, '#50929a', gold, '#f7e7c3', '#b64a2c'][index % 6];
    const [px, py] = cam.point(x, y, cam.depth(deckY));
    const [nx, ny] = cam.point(x + 1, y + slope, cam.depth(deckY + slope));
    c.save();
    c.translate(px, py);
    c.rotate(Math.atan2(ny - py, nx - px));
    const k = size * cam.scale(cam.depth(deckY));
    c.scale(sign * k, k);
    rect(c, navy, -11, -4.8, 22, 3.8);
    path(c, body, 'M-13 -2 L-13 -6 L-8 -7 L-5 -11 H4 L9 -6 H12 L14 -3 L12 -2Z');
    path(c, dark, 'M-6 -7 L-4 -10 H-1 V-7Z M.2 -10 H3.3 L7.5 -7 H.2Z');
    for (const wheel of [-8, 8]) {
      oval(c, dark, wheel, -2.2, 2.4);
      oval(c, sand, wheel, -2.2, 1);
    }
    rect(c, cream, 11, -5.6, 2.5, 2);
    rect(c, '#ee6634', -13, -5.6, 2, 2);
    poly(c, '#ffeeb876', [
      [14, -5],
      [25, -2],
      [15, -3]
    ]);
    c.restore();
  }

  function traffic(c, cam, deck, t, size, count) {
    for (let i = 0; i < count; i++) {
      const direction = i % 2 ? 1 : -1;
      const x = 1480 * fract(i * 0.618 + direction * t * (0.055 + (i % 2) * 0.009)) - 140;
      const y = deck(x);
      car(c, cam, x, y - (direction > 0 ? 1 : 5) * size, y, direction, size, i, deck(x + 1) - y);
    }
  }

  function viaduct(c, cam, t) {
    const deck = x => 464 + x * 0.016 - 5 * Math.cos(x * 0.009);
    const rail = (dy, offset = 0) =>
      samples(34, f => {
        const x = 1510 * f - 155;
        return cam.point(x, deck(x) + dy, cam.depth(deck(x) + offset));
      });
    for (let x = -90; x < 1350; x += 80) {
      const y = deck(x);
      cam.stand(c, x, y);
      path(c, navy, 'M-20 4 H20 L6 14 V38 H-6 V14Z');
      rect(c, rust, 1, 12, 4, 24);
      c.restore();
    }
    poly(c, navy, rail(0).concat(rail(11).reverse()));
    poly(c, sand, rail(-2), 4);
    traffic(c, cam, deck, t, 0.57, 16);
    poly(c, gold, rail(0.5), 3.5);
    poly(c, cream, rail(2), 1);
  }

  function bridge(c, cam, t) {
    const deck = x => 539 + 0.045 * x;
    const beam = (dy, offset) =>
      samples(24, u => {
        const x = -90 + 1380 * u;
        return cam.point(x, deck(x) + dy, cam.depth(deck(x) + offset));
      });
    const arch = (u, back) => {
      const x = 346 + 550 * u + (back ? 60 - 119 * u : 0);
      const y = 608 + 25 * u - (back ? 582 : 721) * u * (1 - u) - (back ? 38 : 0);
      return cam.point(x, y, cam.depth(607 + 25 * u - (back ? 38 : 0)));
    };
    for (const x of [128, 278, 955, 1090]) {
      const y = deck(x);
      cam.stand(c, x, y + 24);
      rect(c, dark, -8, -24, 16, 55);
      rect(c, sand, -6, -24, 6.6, 55);
      c.restore();
    }
    const back = samples(55, u => arch(u, true));
    poly(c, gold, back, 9);
    poly(c, cream, back, 5.3);
    for (let i = 2; i < 19; i++) {
      const u = i / 20;
      const x = 365 + u * 514;
      poly(c, sand, [arch(u, true), cam.point(x, deck(x) - 4)], 1.34);
    }
    poly(c, dark, beam(-4, -5).concat(beam(18, 7).reverse()));
    poly(c, gold, beam(-5, -5).concat(beam(6, 7).reverse()));
    poly(c, cream, beam(-5, -5), 2.5);
    traffic(c, cam, deck, t, 1.07, 12);
    poly(c, sand, beam(2, 4), 5);
    poly(c, gold, beam(7, 7), 6);
    poly(c, cream, beam(11, 7), 3);
    for (let i = 1; i < 18; i++) {
      const u = i / 18;
      const x = 341 + 569 * u;
      const anchor = cam.point(x, deck(x) + 7, cam.depth(deck(x) + 7));
      poly(c, sand, [arch(0.5 + (u - 0.5) * 0.5, false), anchor], 1.68);
    }
    for (const u of [0, 1]) {
      const [x, y] = arch(u, false);
      const k = cam.scale(cam.depth(607 + u * 25));
      oval(c, '#102d405a', x + 12, y + 6, 36 * k, 4 * k);
      rect(c, navy, x - 17 * k, y - 2, 34 * k, 9 * k);
      rect(c, sand, x - 18 * k, y - 3, 36 * k, 3 * k);
    }
    const face = samples(56, u => arch(u, false));
    const width = 13 * cam.scale(cam.depth(615));
    poly(c, gold, face, width + 4);
    poly(c, cream, face, width);
    poly(
      c,
      '#ecb855',
      face.map(([x, y]) => [x + 1.2, y + 3.6]),
      2
    );
  }

  function pier(c, cam) {
    const a = [209, 570],
      b = [467, 557],
      m = [311, 565];
    const edge = [a, m, b];
    for (const [x, y] of [
      [364, 564],
      [444, 559]
    ]) {
      cam.stand(c, x, y);
      rect(c, navy, -6, 0, 12, 37);
      rect(c, brick, 0, 0, 5, 37);
      c.restore();
    }
    poly(c, navy, cam.ground([a, [313, 597], [465, 565], b]));
    poly(c, cream, cam.ground([[209, 563], [351, 548], [465, 552], b, m, a]));
    poly(c, rust, cam.ground(edge), 6);
    const upper = samples(11, u => {
      const x = mix(a[0], b[0], u);
      const y = mix(a[1], b[1], u);
      const top = cam.point(x, y - 17, cam.depth(y));
      poly(c, navy, [cam.point(x, y), top], 2);
      return top;
    });
    poly(c, navy, upper, 2.3);
  }

  function groves(c, cam) {
    for (let i = -1; i < 35; i++) {
      const x = i * 39;
      const y = 458 + 4 * Math.sin(i * 9);
      hedge(c, cam, x, y, 47, 17 + 7 * Math.cos(i), [navy, teal, brick, mint][(i + 5) % 4], i);
    }
  }

  function footpath(u, width) {
    return cubic(
      [
        [-81, 624 + width * 1.2],
        [37, 555 + width * 1.7],
        [491 + width * 2, 548 + width],
        [282, 469]
      ],
      u
    );
  }

  function parkPaths(c, cam) {
    // The fork is on the same plane as the main walkway and the pier. Its
    // inner and outer arcs converge under the viaduct at the far end.
    const arc = width => samples(39, u => cam.point(...footpath(u, width)));
    poly(c, '#e5a248', arc(-56).concat(arc(1).reverse()));
    poly(c, sand, arc(-16).concat(arc(8).reverse()));
    poly(c, cream, arc(-13), 2.2);
    poly(c, '#ffcd7a', arc(7), 1.6);
    for (const [x, y, w, h] of [
      [142, 528, 69, 14],
      [211, 540, 39, 9],
      [357, 523, 56, 12],
      [974, 556, 79, 16],
      [1014, 590, 47, 12],
      [782, 494, 68, 14]
    ]) {
      cam.stand(c, x, y);
      oval(c, mint, 0, 0, w, h, -0.087);
      oval(c, teal, -7, 0, w * 0.86, h * 0.88, -0.087);
      c.restore();
    }
  }

  function stroll(c, cam, t, p) {
    for (const [x, y, h] of [
      [317, 538, 57],
      [989, 576, 62],
      [921, 525, 43]
    ])
      lamp(c, cam, x, y, h, t);
    for (const [i, du] of [0, 0.024, 0.04].entries()) {
      const [x, y] = footpath(0.323 + 0.232 * p + du, i % 2 ? -8 : 2);
      person(c, cam, x, y, 19 + (i % 2) * 3, i + 5, t, 'walk');
    }
    // Follow the bend to the right of the water. Interpolate the feet on the
    // actual paving so the paths and walkers have the same vanishing point.
    for (let i = 0; i < 5; i++) {
      const u = 0.438 + i * 0.022 + 0.119 * p;
      const [x, y] = bayou(u, 1, 123 * (0.24 + u) + (i % 2) * 6);
      person(c, cam, x, y, 22 + (i % 3) * 3, i + 2, t, 'walk', -1, 185 * u);
    }
    for (const [x, y] of [
      [308, 527],
      [410, 541],
      [184, 535],
      [894, 518],
      [947, 550],
      [1001, 586]
    ]) {
      hedge(c, cam, x, y, 47, 14, navy, x);
      agave(c, cam, x + 7, y + 2, 0.71, teal, t);
    }
  }

  function riverIsland(c, cam, t, surface) {
    c.save();
    c.clip(surface);
    // The bridge, piers and island darken the channel beneath them. Break
    // those reflections into horizontal slivers on the moving water.
    poly(
      c,
      '#112e408e',
      cam.ground([
        [310, 486],
        [790, 507],
        [837, 524],
        [595, 511],
        [388, 504]
      ])
    );
    for (const x of [390, 470, 550, 630, 710, 790]) {
      for (let i = 0; i < 7; i++) {
        const y = 489 + i * 3 + x * 0.016;
        const w = 9 + i * 0.84;
        const left = x + 6 * Math.sin(3 * t - i * 2 + x) - w;
        poly(
          c,
          i % 2 ? '#0e304778' : '#cc7e463b',
          cam.ground([
            [left, y],
            [left + 2 * w, y],
            [left + 1.8 * w, y + 2],
            [left - 4, y + 2]
          ])
        );
      }
    }
    c.restore();
    const rim = (k, dy) =>
      samples(44, u => {
        const a = u * S.TAU;
        return cam.point(
          631 + k * (86 * Math.cos(a) + 11 * Math.sin(a)),
          499 + dy + k * (14 - 5 * Math.cos(a)) * Math.sin(a)
        );
      });
    poly(c, '#163c4cbd', rim(1.22, 11));
    poly(c, rust, rim(1, 4));
    poly(c, gold, rim(0.91, 0));
    for (let j = 0; j < 4; j++) hedge(c, cam, 583 + j * 30, 500, 32, 14, [teal, navy, mint, brick][j]);
  }

  function park(c, cam, key, t, p, crossing = viaduct) {
    rect(c, gold, -650, cam.point(0, 449)[1], 2500, 340);
    groves(c, cam);
    bank(c, cam, bayou, 0, 92, 630, rust);
    bank(c, cam, bayou, 0, 58, 92, cream);
    bank(c, cam, bayou, 0, 0, 24, '#c57139');
    bank(c, cam, bayou, 1, 0, 38, gold);
    bank(c, cam, bayou, 1, 38, 98, rust);
    bank(c, cam, bayou, 1, 98, 169, sand);
    bank(c, cam, bayou, 1, 169, 625, '#cb5333');
    parkPaths(c, cam);
    const surface = water(c, cam, bayou, t);
    crossing(c, cam, t);
    riverIsland(c, cam, t, surface);
    for (const [x, y, size] of [
      [246, 540, 92],
      [372, 548, 93],
      [870, 530, 70],
      [139, 599, 100],
      [1035, 553, 112]
    ]) {
      cam.stand(c, x, y);
      oval(c, '#973e2d57', -size * 0.19, 0, size * 0.61, size * 0.068, -0.04);
      c.restore();
    }
    const trees = [
      [201, 511, 85, 3],
      [611, 501, 60, 2],
      [636, 502, 65, 0],
      [665, 503, 62, 1],
      [858, 524, 95, 0],
      [904, 535, 100, 1],
      [957, 525, 101, 2],
      [287, 528, 101, 0],
      [259, 546, 103, 2],
      [383, 548, 115, 1],
      [418, 529, 79, 0],
      [1035, 552, 118, 1]
    ];
    trees.forEach(([x, y, h, color], i) => tree(c, cam, x, y, h, color, t, i));
    stroll(c, cam, t, p);
    if (key === 'dallas') {
      ferry(c, cam, bayou, dallas.fleet(p)[0], t, surface);
      bridge(c, cam, t);
    } else {
      pier(c, cam);
      for (let i = 0; i < 3; i++) person(c, cam, 290 + i * 16, 559 - i, 20, 3 + i, t, i ? 'still' : 'wave');
    }
    const front = [
      [139, 599, 163, 4],
      [41, 625, 209, 0],
      [1098, 593, 170, 0],
      [1156, 619, 192, 1],
      [986, 636, 160, 2]
    ];
    front.forEach(([x, y, h, color], i) => tree(c, cam, x, y, h, color, t, i));
    hedge(c, cam, 1157, 681, 305, 58, teal, 1);
    hedge(c, cam, 1159, 696, 266, 64, navy);
    hedge(c, cam, 90, 613, 59, 28, navy);
  }

  function city(c, t, p, key) {
    const west = key === 'dallas';
    const sweep = Math.sin(Math.PI * p);
    const { horizon, unit } = dallas.camera;
    const cam = new Camera(horizon, unit, {
      dolly: (west ? 0.19 : 0.356) * p,
      truck: (west ? -1 : 1) * (126 * p + 39 * sweep),
      pan: (west ? -1 : 1) * (71 * p + 23 * sweep),
      rise: (west ? -39 : -23) * p + 7 * sweep,
      tilt: -6 * p
    });
    sky(c, cam, key, t);
    downtown(c, cam, key, t);
    park(c, cam, key, t, p);
  }

  S.scenes.houston = (c, t, p) => city(c, t, p, 'houston');
  S.scenes.dallas = (c, t, p) => city(c, t, p, 'dallas');
  Object.assign(S, { channel, bank, water, ferry, ferryPose, park, car, waterways: { dallas } });
})();
