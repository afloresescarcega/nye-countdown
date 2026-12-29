(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    Camera,
    ink,
    TAU,
    samples,
    path,
    rect,
    poly,
    oval,
    glow,
    star,
    gradient,
    stamp,
    tree,
    hedge,
    lamp,
    garland,
    person,
    sky,
    agave,
    cubic
  } = S;
  const { navy, dark, teal, mint, gold, cream, sand, rust, brick } = ink;

  // A window bay has a deep reveal, a sill and separate mullions. The same stonework
  // appears on the two projecting end pavilions and the long recessed wings.
  function sash(c, x, y, w, h, panes, color = dark) {
    rect(c, brick, x - 2, y - 3, w + 4, h + 6);
    rect(c, sand, x - 1, y - 1, w + 2, h + 2);
    rect(c, color, x, y, w, h);
    rect(c, '#102738a9', x, y, w, 3);
    rect(c, '#f8cd85', x - 4, y + h + 1, w + 8, 2.3);
    for (let i = 1; i < panes; i++) rect(c, '#e09450', x + (w * i) / panes - 1.3, y, 2.6, h);
    rect(c, '#f3bb7380', x, y + h * 0.51, w, 1.2);
    rect(c, '#ffe7a450', x + 1, y + 1, 1.2, h - 2);
  }

  function pillar(c, x, y, w, h) {
    rect(c, brick, x - w * 0.6, y, w * 1.2, h);
    rect(c, '#d78549', x - w * 0.5, y, w, h);
    rect(c, sand, x - w * 0.44, y, w * 0.63, h);
    rect(c, cream, x - w * 0.34, y, w * 0.21, h);
    for (const at of [y, y + h - 6]) {
      rect(c, '#ae502f', x - w * 0.74, at, w * 1.48, 7);
      rect(c, cream, x - w * 0.65, at, w * 1.3, 5);
      rect(c, sand, x - w * 0.76, at - 1, w * 1.52, 2);
    }
  }

  function entablature(c, x, y, w) {
    rect(c, brick, x - 4, y + 6, w + 8, 5);
    rect(c, gold, x - 2, y, w + 4, 6);
    rect(c, cream, x - 4, y - 2, w + 8, 3);
    rect(c, sand, x, y + 3, w, 3);
  }

  function wing(c, width, pavilion) {
    rect(c, gradient(c, 0, 0, 0, 141, '#d66d3c', '#dc914c', '#aa442c'), 0, 0, width, 147);
    rect(c, sand, 0, 0, width, 12);
    const count = pavilion ? 4 : 7;
    const dx = width / count;
    for (let i = 0; i < count; i++) {
      const x = dx * i;
      sash(c, x + 5, 21, dx - 10, 23, 2);
      sash(c, x + 5, 56, dx - 10, 25, 2);
      sash(c, x + 6, 96, dx - 12, 24, 2, navy);
      if (pavilion || i % 2 === 0) pillar(c, x + 1, 11, 5.5, 77);
    }
    entablature(c, 0, 5, width);
    entablature(c, 0, 84, width);
    rect(c, cream, 0, 129, width, 8);
    rect(c, sand, 0, -11, width, 13);
    rect(c, rust, 0, -6, width, 3);
    for (let i = 1; i < 4; i++) rect(c, cream, (width * i) / 4 - 2, -12, 4, 15);
    for (let x = 3; x < width; x += 5) rect(c, cream, x, 13, 3, 2.6);
  }

  function capitolWings(c, cam) {
    for (const side of [-1, 1]) {
      const inner = side === -1 ? 264 : 693;
      const outer = side === -1 ? 142 : 934;
      const d = cam.depth(523);
      const front = cam.depth(541);
      cam.plane(c, d);
      rect(c, teal, inner, 382, 244, 16);
      rect(c, mint, inner, 382, 244, 4);
      c.drawImage(
        stamp('wing', 254, 160, ctx => {
          ctx.translate(5, 12);
          wing(ctx, 244, false);
        }),
        inner - 5,
        387,
        254,
        160
      );
      c.restore();
      const edge = outer + (side === -1 ? 124 : 0);
      const other = edge - side * 27;
      poly(c, brick, [
        cam.point(edge, 382, front),
        cam.point(other, 395, d),
        cam.point(other, 532, d),
        cam.point(edge, 541, front)
      ]);
      for (const y of [395, 404, 445, 480]) {
        poly(c, '#ef9a58', [cam.point(edge, y, front), cam.point(other, y + 11, d)], 3.3);
      }
      cam.plane(c, front);
      const center = outer + 62;
      rect(c, sand, outer, 390, 124, 151);
      oval(c, mint, center, 382, 59, 21);
      poly(c, sand, [
        [center - 36, 362],
        [center, 344],
        [center + 36, 362]
      ]);
      rect(c, teal, center - 35, 358, 70, 5);
      rect(c, cream, center - 35, 362, 70, 3);
      star(c, cream, center, 344, 11);
      c.drawImage(
        stamp('pavilion', 136, 161, ctx => {
          ctx.translate(6, 13);
          wing(ctx, 124, true);
        }),
        outer - 6,
        381,
        136,
        161
      );
      c.restore();
    }
  }

  function dome(c, cam, t) {
    const d = cam.depth(522);
    // Rings of the rotunda are extruded in depth. Ribs meet the lantern, while each
    // pair of column feet stays fixed on its own section of the circular balcony.
    function ring(a, y, radius) {
      const k = 1 / (1 - (radius * Math.cos(a)) / 892);
      return cam.point(600 + radius * Math.sin(a) * k, cam.horizon + (y - cam.horizon) * k, d * k);
    }
    const arc = (y, r) => samples(36, u => ring((u - 0.5) * Math.PI, y, r));
    const course = (top, bottom, radius, fill) => poly(c, fill, arc(top, radius).concat(arc(bottom, radius).reverse()));
    const point = (x, y) => cam.point(x, y, d);
    const [cx, cy] = point(600, 211);
    const shell = gradient(c, cx - 66, cy, cx + 66, cy, '#d88a40', sand, cream, '#fff3c9');
    const rib = a =>
      samples(20, u => {
        const angle = (u * Math.PI) / 2;
        return ring(a, 211 - 74 * Math.sin(angle), 58 * Math.cos(angle));
      });
    poly(
      c,
      shell,
      rib(-Math.PI / 2)
        .reverse()
        .concat(rib(Math.PI / 2))
    );
    for (let i = 0; i <= 10; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 10;
      poly(c, '#ca783b', rib(angle), 1.5);
      poly(c, cream, rib(angle + 0.025), 1.4);
      if (i < 10) {
        const a = angle + Math.PI / 20;
        const [x, y] = ring(a, 184, 53);
        const w = 3.25 * (0.36 + 0.64 * Math.cos(a)) * cam.scale(d);
        oval(c, brick, x, y, w + 1.5, 7);
        oval(c, cream, x, y, w + 1, 6);
        oval(c, navy, x, y, w, 5);
      }
    }
    cam.stand(c, 600, 140, 1, d);
    path(c, sand, 'M-15 0 V-39 L-11 -41 Q-10 -51 0 -55 Q10 -51 11 -41 L15 -39 V0Z');
    path(c, brick, 'M-16 -38 L0 -51 L16 -38Z');
    rect(c, cream, -13, -40, 26, 3);
    rect(c, navy, -13, -35, 26, 18);
    for (let i = -2; i <= 2; i++) rect(c, gold, i * 6 - 1, -35, 2.4, 19);
    entablature(c, -14, -15, 28);
    path(
      c,
      cream,
      'M-8 -54 L-3 -67 L-4 -78 L-7 -81 L-4 -83 L0 -82 L3 -88 L6 -90 L8 -95 L9 -90 L6 -87 L4 -79 L3 -69 L9 -53Z'
    );
    oval(c, cream, -0.8, -85, 2.5, 3);
    glow(c, '#ffd77857', 6, -90, 14);
    star(c, cream, 7, -92, 3 + Math.sin(t * 3.5));
    c.restore();
    for (const [y0, y1, radius, count] of [
      [207, 249, 63, 18],
      [255, 337, 76, 20]
    ]) {
      course(y0 - 4, y1, radius, brick);
      course(y0 + 2, y1 - 9, radius - 1, navy);
      for (let i = -count / 4; i < count / 4; i++) {
        const a = ((i + 0.5) * TAU) / count;
        const [x, top] = ring(a, y0 + 11, radius - 2);
        const [, bottom] = ring(a, y1 - 6, radius - 2);
        const w = Math.max(0.5, Math.cos(a) * 7.6);
        rect(c, '#a5472d', x - w, top, w * 2, bottom - top);
        oval(c, '#b14b2e', x, top, w, 6);
        oval(c, dark, x, top + 4, w * 0.77, 4.8);
        rect(c, navy, x - w * 0.75, top + 12, w * 1.5, bottom - top - 13);
        if (y0 > 220) {
          oval(c, navy, x, top + 17, w * 0.75, 6);
          oval(c, sand, x, top + 3, w * 0.42, 2.6);
          rect(c, '#ed9751', x - w, top + 27, w * 2, 2.3);
        }
      }
      for (let i = -count / 4; i <= count / 4; i++) {
        const a = (i * TAU) / count;
        const [x, top] = ring(a, y0, radius + 2);
        const [, bottom] = ring(a, y1, radius + 2);
        pillar(c, x, top, cam.scale(d) * (4.5 + Math.cos(a) * 3), bottom - top);
      }
      for (const y of [y0 - 6, y1 - 10]) {
        course(y, y + 11, radius + 5, sand);
        poly(c, cream, arc(y, radius + 5), 2);
        poly(c, brick, arc(y + 10, radius + 5), 2.6);
      }
      for (let j = 0; j < 52; j++) {
        const a = Math.PI * (j / 52 - 0.5);
        poly(c, '#9f4d34', [ring(a, y1 - 8, radius + 5), ring(a, y1 - 2, radius + 5)], 1.34);
      }
    }
  }

  function portico(c) {
    rect(c, '#c65b38', -137, 369, 274, 166);
    rect(c, brick, -132, 375, 264, 154);
    for (const sign of [-1, 1]) {
      const x = sign === -1 ? -111 : 47;
      rect(c, '#efa85d', x, 354, 64, 181);
      rect(c, sand, x + 2, 366, 60, 117);
      sash(c, x + 15, 375, 34, 19, 3);
      sash(c, x + 16, 411, 32, 25, 2);
      sash(c, x + 16, 447, 32, 26, 2);
      sash(c, x + 17, 494, 30, 31, 2);
      pillar(c, x + 5, 363, 9, 169);
      pillar(c, x + 58, 363, 9, 169);
      entablature(c, x, 397, 64);
    }
    rect(c, brick, -61, 324, 122, 39);
    rect(c, cream, -58, 329, 116, 24);
    for (let i = -3; i <= 3; i++) rect(c, teal, i * 14 - 5, 332, 10, 9);
    path(c, brick, 'M-74 323 L0 292 L74 323Z');
    path(c, sand, 'M-66 321 L0 296 L66 321Z');
    path(c, navy, 'M-55 319 L0 299 L55 319Z');
    path(c, '#e78746', 'M-49 320 L0 302 L49 320Z');
    oval(c, cream, 0, 311, 7);
    oval(c, navy, 0, 311, 5);
    entablature(c, -62, 320, 124);
    entablature(c, -111, 346, 222);
    path(c, sand, 'M-47 524 V360 H47 V524 H37 V414 A37 37 0 0 0 -37 414 V524Z');
    path(c, cream, 'M-44 524 V414 A44 44 0 0 1 44 414 V524', 3.2);
    path(c, navy, 'M-37 523 V414 A37 37 0 0 1 37 414 V523Z');
    path(c, brick, 'M-33 525 V414 A33 33 0 0 1 33 414 V525Z');
    path(c, navy, 'M-32 407 A33 33 0 0 1 32 407Z');
    path(c, gold, 'M-34 408 H34 M0 407 V381', 2);
    for (const x of [-32, -12, 12, 32]) pillar(c, x, 413, 3.5, 111);
    for (let i = -1; i <= 1; i++) {
      const x = i * 24 - 9;
      sash(c, x, 412, 18, 27, 2);
      sash(c, x, 451, 18, 24, 2);
      sash(c, x, 493, 18, 30, 1);
    }
    entablature(c, -32, 476, 64);
    for (const x of [-41, 41]) pillar(c, x, 416, 7, 111);
    rect(c, cream, -116, 525, 232, 13);
  }

  function statehouse(c, cam, t) {
    capitolWings(c, cam);
    dome(c, cam, t);
    for (const sign of [-1, 1]) {
      const x = 600 + sign * 110;
      const d = cam.depth(537);
      const back = cam.depth(517);
      poly(c, brick, [
        cam.point(x, 347, d),
        cam.point(x + sign * 29, 359, back),
        cam.point(x + sign * 29, 522, back),
        cam.point(x, 537, d)
      ]);
    }
    cam.stand(c, 600, 0, 1, cam.depth(537));
    c.drawImage(
      stamp('portico', 278, 542, ctx => {
        ctx.translate(139, 0);
        portico(ctx);
      }),
      -139,
      0,
      278,
      542
    );
    c.restore();
    for (let i = 0; i < 11; i++) {
      const y = 531 + i * 4.4;
      const width = 147 + 5.5 * i;
      cam.stand(c, 600, y);
      rect(c, '#b65a34', -width / 2, 0, width, 5);
      rect(c, cream, -width / 2, 0, width, 2.7);
      rect(c, sand, -width / 2 - 10, -3, 10, 10);
      rect(c, sand, width / 2, -3, 10, 10);
      c.restore();
    }
    for (const x of [493, 707]) lamp(c, cam, x, 553, 66, t);
  }

  function boulevard(c, cam) {
    const ground = (color, p) => poly(c, color, cam.ground(p));
    rect(c, gold, 0, cam.point(0, 502)[1], 1200, 362);
    ground('#d87743', [
      [-360, 535],
      [1540, 535],
      [1490, 595],
      [-320, 595]
    ]);
    ground(cream, [
      [-360, 582],
      [1490, 582],
      [1490, 590],
      [-360, 590]
    ]);
    // Both curbs flare toward the camera. The outer lanes, lane markings and
    // pavement follow the same bend, all projected as part of the street.
    const curb = (sign, width) =>
      samples(30, u => {
        const [dx, y] = cubic(
          [
            [103, 588],
            [39, 609],
            [146, 634],
            [253, 752]
          ],
          u
        );
        return cam.point(600 + sign * (dx + width * (0.4 + u * 2.7)), y);
      });
    poly(c, '#db7540', curb(1, 0).concat(curb(-1, 0).reverse()));
    poly(
      c,
      '#ca5835',
      cam.ground([
        [545, 647],
        [658, 647],
        [705, 752],
        [506, 752]
      ])
    );
    for (const sign of [-1, 1]) {
      for (const [a, b, color] of [
        [0, 153, teal],
        [0, 26, '#5e8776'],
        [33, 39, sand],
        [134, 153, navy],
        [153, 312, cream],
        [300, 540, '#f6d398']
      ]) {
        poly(c, color, curb(sign, a).concat(curb(sign, b).reverse()));
      }
    }
    for (let i = 0; i < 6; i++) {
      const y = 590 + 4 * i * i;
      const w = 1.2 + 1.2 * i;
      ground(cream, [
        [600 - w, y],
        [600 + w, y],
        [601 + w, y + 2 + 4 * i],
        [599 - w, y + 2 + 4 * i]
      ]);
    }
  }

  function boulevardCrowd(c, cam, t, p) {
    for (const side of [-1, 1]) {
      const X = d => 600 + side * d;
      for (let i = 0; i < 5; i++) {
        const x = X(49 + i * 15 + p * 51);
        person(c, cam, x, 579 + (i % 2) * 4, i === 1 ? 20 : 31, 13 + i + (side + 1) * 2, t, 'walk', side);
      }
      const trees = [
        [166, 594, 107, 2],
        [232, 611, 159, 1],
        [307, 626, 184, 3],
        [385, 601, 153, 4],
        [461, 618, 203, 2],
        [554, 649, 258, side === 1 ? 1 : 0],
        [680, 692, 223, 2]
      ];
      for (const [i, [x, y, h, color]] of trees.entries()) {
        cam.stand(c, X(x), y);
        oval(c, '#882d262f', side * h * 0.22, -1, h * 0.37, h * 0.039, -side * 0.07);
        c.restore();
        tree(c, cam, X(x), y, h, color, t, i);
      }
      const posts = [
        [172, 496, 599],
        [345, 473, 645],
        [697, 380, 686]
      ];
      for (const [x, top, foot] of posts) lamp(c, cam, X(x), foot, foot - top, t);
      garland(c, cam, [X(108), 489, 553], [X(172), 496, 599], 18, t, false, 0.5);
      for (let i = 0; i < posts.length - 1; i++) {
        const [x, y, foot] = posts[i];
        const [x2, y2, foot2] = posts[i + 1];
        garland(c, cam, [X(x), y, foot], [X(x2), y2, foot2], 45 + i * 24, t, false, 1.11 + i * 0.43);
      }
    }
    const groups = [];
    // Families approach on the pavements, while two smaller groups cross the avenue.
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const index = i + (sign + 1) * 4;
        groups.push([
          600 + sign * (373 + i * 17),
          643 - (i % 2) * 3,
          i === 1 ? 34 : 56 + i,
          index + (sign === 1 ? 5 : 0),
          i === 3 ? 'wave' : 'still',
          -sign
        ]);
        const y = 601 + 23 * p + (i % 3) * 3;
        const offset = 160 + i * 14 + 124 * p;
        groups.push([600 + sign * offset, y, i === 2 ? 25 : 42 + 6 * p, 19 + index, 'walk', sign, 124 * p]);
      }
    }
    for (let i = 0; i < 4; i++) groups.push([411 + 239 * p + i * 15, 599 + (i % 2) * 4, 33, 3 + i, 'walk', 1]);
    for (let i = 0; i < 3; i++) groups.push([765 - 237 * p + i * 18, 618 + (i % 2) * 4, 40, 7 + i, 'walk', -1]);
    groups.sort((a, b) => a[1] - b[1]);
    for (const [x, y, h, i, pose, sign, dist] of groups) person(c, cam, x, y, h, i, t, pose, sign, dist);
    for (const x of [-49, 1240]) {
      hedge(c, cam, x, 652, 283, 39, teal, x);
      hedge(c, cam, x, 671, 243, 47, navy, x);
      agave(c, cam, x < 0 ? 47 : 1152, 658, 0.94, rust, t, true);
    }
  }

  function austin(c, t, p) {
    const sweep = Math.sin(Math.PI * p);
    const cam = new Camera(431, 212, {
      dolly: 0.243 * p,
      truck: 149 * p - 33 * sweep,
      pan: 62 * p - 14 * sweep,
      rise: -71 * p,
      tilt: 58 * p
    });
    sky(c, cam, 'austin', t);
    boulevard(c, cam);
    statehouse(c, cam, t);
    boulevardCrowd(c, cam, t, p);
  }

  S.scenes.austin = austin;
})();
