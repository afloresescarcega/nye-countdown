(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    ink,
    Camera,
    TAU,
    samples,
    fract,
    mix,
    ramp,
    rect,
    poly,
    oval,
    path,
    star,
    gradient,
    tree,
    hedge,
    downtown,
    tower,
    sky,
    park,
    water,
    ferry,
    car,
    lamp,
    person
  } = S;
  const { navy, teal, mint, gold, cream, sand, rust, brick } = ink;

  function clock(c, t, p, midnight, space = 0.34) {
    const cam = new Camera(302, 214, {
      dolly: 0.38 * p,
      truck: 198 * p - 68 - 24 * Math.sin(p * Math.PI),
      pan: 104 * p - 32,
      tilt: -3 * p,
      rise: -18 * p + 10 * Math.sin(p * Math.PI)
    });
    // Leave a clear line below the measured subtitle, including at 1366 × 768.
    const scaleY = Math.min(0.44, ((space - 0.019) * 675) / 588);
    const scaleX = Math.max(0.53, Math.min(0.62, scaleY * 1.39));
    cam.left = 600 - 620 / scaleX;
    cam.right = 600 + 620 / scaleX;
    c.save();
    c.translate(600, 675);
    c.scale(scaleX, scaleY);
    c.translate(-600, -675);
    downtown(c, cam, 'houston', t);
    // Extend the boulevard into the wings of the wide clock composition.
    for (let i = 0; i < 10; i++) {
      const roof = [322, 290, 300, 221, 269, 325, 207, 286, 359, 375][i];
      const side = -585 + 65 * i;
      tower(c, cam, [side, 52, roof, [8, 0, 3, 4][i % 4], 445], t);
      tower(c, cam, [1150 - side, 49, roof - 12, [10, 1, 4, 9][i % 4], 446], t);
    }
    park(c, cam, 'houston', t, p);
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 10; i++) hedge(c, cam, 600 + sign * (638 + i * 51), 472, 75, 36, teal, i);
      for (let i = 0; i < 8; i++) hedge(c, cam, 600 + sign * (623 + i * 62), 678, 98, 53, navy, i);

      for (let i = 0; i < 17; i++) {
        const x = 600 + sign * (529 + 39 * i);
        tree(c, cam, x, 495 + (i % 4) * 30, 98 + ((i * 71) % 126), [1, 0, 2, 3, 4][i % 5], t, i);
      }
    }
    c.restore();
    const tint = midnight ? '#14243714' : '#10263c61';
    rect(c, gradient(c, 0, 400, 0, 675, '#10263c00', tint, tint), 0, 400, 1200, 275);
  }

  // The western reach winds past the audience, drops below the frame and
  // comes back as the Houston bayou. Use actual lateral distance for the long
  // tracking shot: a near trunk passes faster than the deck or the skyline.
  function river(u, lane) {
    const distance = 4020 * u - 1680;
    const bend = 287 * ramp(1130, 2240, distance);
    const bank = 510 + 12 * Math.sin(0.0048 * distance) + 6 * Math.sin(0.008 * distance + 0.9);
    const width = 98 + 24 * Math.cos(0.004 * distance - 1) + 17 * Math.cos(0.007 * distance);
    const y = bank + width * lane + bend;
    return [600 + (distance * (y - 390)) / 160, y];
  }

  function westBank(c, cam, t) {
    for (const [a, b, color] of [
      [-0.44, -0.16, rust],
      [-0.16, 0, sand],
      [1, 2.3, rust],
      [1, 1.51, gold],
      [1, 1.24, cream]
    ]) {
      const edge = f => samples(108, u => cam.point(...river(u, f)));
      poly(c, color, edge(a).concat(edge(b).reverse()));
    }
    const surface = water(c, cam, river, t);
    for (let i = 0; i < 27; i++) {
      const [x, y] = river(0.114 + i * 0.021, -0.128);
      tree(c, cam, x, y, 49 + ((i * 37) % 56), [0, 4, 1, 2, 3][i % 5], t, i);
      hedge(c, cam, x + 19, y + 4, 49, 19, teal, i);
    }
    for (const [i, u] of [0.414 - t * 0.016, 0.526 + t * 0.012, 0.73 - t * 0.006].entries()) {
      const boat = {
        u,
        lane: i === 1 ? 0.68 : 0.43,
        direction: i === 1 ? 1 : -1,
        length: 90,
        color: brick,
        roof: i % 2 ? gold : sand
      };
      ferry(c, cam, river, boat, t, surface);
    }
  }

  // One elevated road runs all the way into the last composition. Each axle and
  // bridge pier is on the same projected deck, including on the two banked curves.
  function highway(c, cam, t) {
    const deck = x => 487 + 19 * Math.sin(0.00185 * x - 0.18);
    const map = (x, y) => [600 + x * cam.depth(y), y];
    const edge = dy =>
      samples(122, u => {
        const a = 6890 * u - 1960;
        const [x, y] = map(a, deck(a));
        return cam.point(x, y + dy, cam.depth(y));
      });
    for (let i = -10; i < 33; i++) {
      const a = i * 153;
      const [x, y] = map(a, deck(a));
      cam.stand(c, x, y);
      path(c, navy, 'M-17 6 H17 L6 14 V47 H-6 V14Z');
      rect(c, rust, 1, 12, 3, 35);
      c.restore();
    }
    poly(c, navy, edge(-1).concat(edge(12).reverse()));
    poly(c, sand, edge(-2), 2.5);
    for (let i = 0; i < 36; i++) {
      const direction = i % 2 ? 1 : -1;
      const a = 6890 * fract(i * 0.618 + direction * t * 0.019) - 1960;
      const [x, y] = map(a, deck(a));
      const slope = (deck(a + 1) - y) / cam.depth(y);
      car(c, cam, x, y - (direction === 1 ? 1 : 4), y, direction, 0.64, i, slope);
    }
    poly(c, gold, edge(1), 3.6);
    poly(c, cream, edge(3), 1);
  }

  function promenade(c, cam, t) {
    const lane = n => samples(78, u => cam.point(...river(0.11 + 0.73 * u, n)));
    poly(c, navy, lane(1.28).concat(lane(1.37).reverse()));
    poly(c, sand, lane(1.35).concat(lane(1.71).reverse()));
    for (let i = 0; i < 20; i++) {
      const u = 0.178 + i * 0.028;
      const [x, y] = river(u, 1.23);
      tree(c, cam, x, y, 87 + ((i * 61) % 78), [0, 2, 1, 3, 4][i % 5], t, i);
      const world = (x - 600) / cam.depth(y);
      hedge(c, cam, 600 + (world - 23) * cam.depth(y + 5), y + 5, 96, 28, i % 2 ? teal : navy, i);
      if (i % 3 === 1) lamp(c, cam, x + 81, y + 4, 125, t);
      if (i % 3 === 2) {
        for (let j = 0; j < 3; j++) {
          const [px, py] = river(u + 0.005 * j - 0.01 - 0.003 * t, 1.4);
          person(c, cam, px, py, 40 - 9 * (j % 2), i + j, t, 'walk', -1);
        }
      }
    }
  }

  // A fairground on the strip of park between the two bends. The axle and
  // gondolas have different depths; gravity keeps each car level on the turn.
  function wheel(c, cam, t) {
    const d = cam.depth(538);
    const x = 600 + 1850 * d;
    const centre = cam.point(x, 433, d);
    if (centre[0] < -128 || centre[0] > 1328) return;
    const at = (a, r, z = 0) => {
      const k = 1 / (1 - (z + Math.cos(a) * r * 0.29) / 940);
      return cam.point(600 + (x - 600 + r * 0.956 * Math.cos(a)) * k, 390 + (43 + r * Math.sin(a)) * k, d * k);
    };
    for (const side of [-1, 1]) {
      const bottom = cam.point(x + 43 * side, 538, d);
      poly(c, navy, [centre, bottom], 9);
      poly(c, gold, [centre, bottom], 4);
    }
    for (const z of [-7, 7]) {
      poly(
        c,
        z > 0 ? sand : brick,
        samples(56, u => at(TAU * u, 86, z)),
        3.2
      );
      poly(
        c,
        z > 0 ? rust : navy,
        samples(56, u => at(TAU * u, 75, z)),
        2
      );
    }
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24 + t * 0.19;
      const [px, py] = at(a, 86);
      poly(c, cream, [at(a - 0.13, 77), at(a, 86), at(a + 0.13, 77)], 1.5);
      poly(c, i % 2 ? sand : gold, [centre, at(a, 86)], 1.15);
      oval(c, cream, px, py, 2.4);
      rect(c, navy, px - 4, py + 3, 8, 6);
      rect(c, [teal, rust, gold, cream][i % 4], px - 5, py + 6, 10, 4);
      rect(c, sand, px - 5.5, py + 2, 11, 1.6);
    }
    oval(c, navy, ...centre, 15);
    star(c, gold, ...centre, 13, 5, 0.44);
  }

  function fairground(c, cam, t) {
    const at = (a, y) => [600 + a * cam.depth(y), y];
    const ground = (a, y) => cam.point(...at(a, y));
    const pathEdge = v =>
      samples(62, u => {
        const y = 506 + 190 * u;
        const a = 1960 + 75 * Math.sin(u * 6) - 59 * Math.cos(9 * u);
        return ground(a + v * (34 + 96 * u), y);
      });
    for (const [size, color] of [
      [2.84, rust],
      [2.67, teal],
      [2.2, mint],
      [1.24, gold],
      [1, sand]
    ]) {
      poly(c, color, pathEdge(-size).concat(pathEdge(size).reverse()));
    }
    wheel(c, cam, t);
    for (let i = 0; i < 13; i++) {
      const [x, y] = at(1360 + 79 * i, 522 + (i % 4) * 7);
      tree(c, cam, x, y, 57 + ((i * 23) % 48), [4, 3, 0, 1, 2][i % 5], t, i);
      hedge(c, cam, ...at(1373 + 79 * i, y + 6), 67, 18, i % 3 ? teal : navy, i);
    }
    for (const [x, y] of [
      [1714, 570],
      [2195, 587],
      [2210, 657],
      [1840, 653]
    ]) {
      const foot = at(x, y);
      const d = cam.depth(y);
      oval(c, '#973e2d57', ...cam.point(...foot), 47 * d, 7 * d);
      tree(c, cam, ...foot, 114 * d, x % 5, t, x % 3);
      hedge(c, cam, ...at(x - 23, y + 9), 73, 32, navy, x);
    }
    for (const side of [-1, 1]) {
      lamp(c, cam, ...at(2021 + side * 154, 610), 112, t);
      for (let j = 0; j < 4; j++) {
        const a = 1987 + side * (12 + j * 17 + 3 * t);
        person(c, cam, ...at(a, 592 + 14 * side + 2 * (j % 2)), j === 1 ? 27 : 38, 7 + j + 4 * side, t, 'walk', side);
      }
    }
  }

  function across(c, t, p) {
    // Two coordinate origins on the same street. Neither focal length nor
    // camera distance changes. Ease the truck to rest over the Houston pier.
    const distance = S.routeLength * mix(p, S.ease(p), 0.63);
    const cam = new Camera(390, 160, { truck: distance });
    const houston = new Camera(390, 160, { truck: distance - S.routeLength });
    sky(c, cam, 'dallas', t);
    downtown(c, cam, 'across', t);
    park(c, houston, 'houston', t, p, () => {
      for (let i = 0; i < 45; i++) {
        const x = 600 + (i * 117 - 1460) * cam.depth(459);
        hedge(c, cam, x, 459, 76, 26 + (i % 3) * 5, [navy, teal, brick, mint][i % 4], i);
      }
      westBank(c, cam, t);
      highway(c, cam, t);
      fairground(c, cam, t);
    });
    promenade(c, cam, t);
  }
  S.clock = clock;
  S.scenes.across = across;
})();
