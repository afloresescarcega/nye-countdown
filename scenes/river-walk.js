(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    Camera,
    ink,
    path,
    rect,
    line,
    oval,
    poly,
    gradient,
    stamp,
    sky,
    tower,
    hedge,
    tree,
    garland,
    person,
    agave,
    channel,
    bank,
    water,
    ferry
  } = S;
  const { navy, dark, teal, mint, gold, cream, sand, rust, brick } = ink;
  const bend = channel([
    [455, 870, 920],
    [478, 812, 938],
    [493, 839, 982],
    [510, 849, 1017],
    [530, 833, 1048],
    [551, 765, 1060],
    [569, 650, 1054],
    [585, 524, 1036],
    [603, 426, 1000],
    [622, 346, 955],
    [649, 273, 892],
    [678, 217, 842],
    [720, 165, 793]
  ]);
  const sanantonio = {
    route: bend,
    camera: { horizon: 340, unit: 231 },
    fleet(p) {
      // Each barge keeps its identity as the middle boat passes the other two.
      const moves = [
        [0.136 + 0.207 * p, 0.694, 1, gold],
        [0.745 - 0.49 * p, 0.312, -1, mint],
        [0.448 + 0.279 * p, 0.71, 1, gold]
      ];
      return moves.map(([u, lane, direction, roof]) => ({
        u,
        lane,
        direction,
        roof,
        color: rust,
        length: 0.62 * (bend(u, lane)[1] - 340)
      }));
    }
  };

  function masonry(c, shape, x, y, w, h, shade = false) {
    c.save();
    c.clip(new Path2D(shape));
    const blocks = stamp('limestone-' + shade, 96, 72, ctx => {
      const colors = shade
        ? ['#bc643d', '#ce7844', '#cc6e39', '#a95132', '#c56739']
        : ['#f5d49c', '#fbdda8', '#f6cb83', '#ffecc1', '#f1c58a', '#efb961', '#fce5b1'];
      rect(ctx, shade ? '#a94b33' : '#dfaa65', 0, 0, 96, 72);
      for (let row = 0; row < 9; row++) {
        const count = 5 + (row % 4);
        for (let j = 0; j < count; j++) {
          const i = row * count + j;
          const dx = 96 / count;
          const left = dx * j;
          const top = row * 8;
          const color = colors[(i * 17 + row) % colors.length];
          path(ctx, color, `M${left + 0.5} ${top + 1} l${dx - 2} -.6 1 5 -2 2 h${3 - dx}Z`);
          oval(ctx, '#fff4d063', left + 3, top + 2, 1.8, 1);
        }
      }
    });
    const texture = c.createPattern(blocks, 'repeat');
    texture.setTransform(new DOMMatrix().scale(0.48));
    rect(c, texture, x, y, w, h);
    c.restore();
  }

  function archWindow(c, x, y, scale, door) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    path(c, cream, 'M-18 0 V-37 A18 18 0 0 1 18 -37 V0Z');
    path(c, brick, 'M-14 0 V-36 A14 14 0 0 1 14 -36 V0Z');
    path(c, navy, 'M-10 0 V-35 A10 10 0 0 1 10 -35 V0Z');
    if (door) {
      rect(c, '#743c2e', -9, -31, 18, 31);
      for (const dx of [-7.5, 1]) {
        for (let j = 0; j < 4; j++) {
          rect(c, navy, dx, -29 + j * 7.4, 6, 6);
          rect(c, brick, dx + 0.8, -28 + j * 7.4, 4.5, 4);
        }
      }
      line(c, sand, 0.7, -9, -32, 9, -32);
    } else {
      path(c, '#c07a3a', 'M-8 -2 V-34 Q-4 -47 3 -37 V-2Z');
      rect(c, gold, -6, -30, 6, 25);
    }
    rect(c, cream, -17, 0, 34, 3);
    c.restore();
  }

  function column(c, x, y, h) {
    rect(c, brick, x - 6, y, 12, h);
    rect(c, '#e4a560', x - 4, y, 8, h);
    rect(c, cream, x - 3, y, 3, h);
    for (const at of [y, y + h - 8]) {
      rect(c, brick, x - 9, at - 2, 18, 10);
      rect(c, sand, x - 8, at, 16, 6);
      rect(c, cream, x - 9, at, 18, 2);
    }
  }

  function missionFront(c) {
    const shape =
      'M0 212 V58 L84 62 V48 L110 49 V41 C132 37 138 30 150 20 H155 C160 -5 193 -5 200 18 H207 Q230 47 266 49 V66 L330 69 V212Z';
    masonry(c, shape, 0, 0, 331, 216);
    path(c, '#ffedc2', shape, 2);
    rect(c, '#cc7742', 0, 191, 330, 20);
    rect(c, sand, 0, 195, 330, 16);
    line(c, cream, 2.2, 0, 193, 330, 193);
    for (const x of [54, 289, 182]) {
      for (const y of [80, 143]) {
        if (x === 182 && y === 143) continue;
        rect(c, sand, x - 13, y - 6, 26, 36);
        rect(c, brick, x - 10, y - 4, 20, 30);
        rect(c, navy, x - 8, y - 2, 16, 26);
        for (let j = -5; j <= 6; j += 5) line(c, rust, 0.8, x + j, y - 3, x + j, y + 25);
        for (let j = 3; j < 24; j += 7) line(c, brick, 1, x - 9, y + j, x + 9, y + j);
        rect(c, cream, x - 14, y - 7, 28, 2);
        rect(c, cream, x - 14, y + 26, 28, 3);
      }
    }
    for (const dx of [129, 230]) archWindow(c, dx, 111, 0.84, false);
    oval(c, cream, 179, 18, 7, 8);
    path(c, '#f1b765', 'M176 12 H181 L186 23 H172Z');
    rect(c, brick, 104, 114, 146, 13);
    rect(c, cream, 102, 113, 148, 4);
    rect(c, '#ca8a51', 108, 120, 136, 4);
    for (const dx of [129, 230]) archWindow(c, dx, 181, 1.02, false);
    archWindow(c, 181, 211, 1.44, true);
    for (const x of [109, 148, 210, 248]) column(c, x, 125, 83);
    for (const x of [129, 230]) {
      rect(c, brick, x - 12, 185, 24, 24);
      rect(c, sand, x - 11, 186, 22, 22);
      rect(c, '#f0bb78', x - 7, 189, 14, 15);
      oval(c, cream, x, 196, 3, 6);
    }
    rect(c, cream, 99, 112, 157, 3);
    rect(c, brick, 104, 115, 148, 1.8);
  }

  function mission(c, cam) {
    // Recessed west wall, bell arcade and projecting carved limestone portal.
    const face = cam.depth(450);
    const back = cam.depth(430);
    const west = cam.point(268, 295, face);
    const end = cam.point(227, 311, back);
    poly(c, brick, [west, end, cam.point(227, 446, back), cam.point(268, 450, face)]);
    cam.plane(c, back);
    masonry(c, 'M163 448 V331 L277 324 V448Z', 163, 320, 120, 133, true);
    rect(c, navy, 194, 346, 13, 27);
    rect(c, cream, 190, 341, 18, 5);
    masonry(c, 'M563 447 V382 H679 V447Z', 562, 381, 122, 70);
    for (let j = 0; j < 2; j++) {
      const x = 591 + j * 46;
      path(c, navy, `M${x} 446 v-33 a16 16 0 0 1 32 0 v33Z`);
      rect(c, brick, x, 415, 5, 30);
    }
    c.restore();
    cam.plane(c, face);
    masonry(c, 'M229 452 V310 L268 294 V452Z', 228, 291, 44, 165, true);
    rect(c, navy, 244, 318, 9, 28);
    c.drawImage(stamp('alamo', 333, 218, missionFront), 267, 237, 333, 218);
    c.restore();
    cam.stand(c, 448, 453);
    poly(c, '#bc743f55', [
      [-32, 0],
      [30, 0],
      [68, 6],
      [-52, 7]
    ]);
    for (let i = 0; i < 3; i++) {
      rect(c, '#bc6c3b', -28 - 4 * i, -5 + i * 3, 56 + 8 * i, 4);
      rect(c, cream, -28 - 4 * i, -5 + i * 3, 56 + 8 * i, 2.5);
    }
    c.restore();
  }

  function skyline(c, cam, t) {
    cam.plane(c, 0.16);
    rect(c, '#346474', -20, 369, 1250, 97);
    c.restore();
    for (const spec of [
      [779, 39, 266, 8, 372],
      [924, 45, 291, 0, 373],
      [1032, 46, 251, 6, 376, 'steps'],
      [1088, 42, 306, 7, 380],
      [945, 36, 277, 3, 380],
      [729, 54, 260, 8, 381],
      [815, 39, 329, 1, 382],
      [971, 54, 322, 2, 382]
    ])
      tower(c, cam, spec, t);
    cam.stand(c, 889, 381);
    rect(c, sand, -4, -116, 8, 117);
    rect(c, '#99573c', -1, -115, 4, 115);
    line(c, cream, 1, 0, -153, 0, -128);
    oval(c, rust, 0, -128, 15, 5);
    oval(c, teal, 0, -123, 18, 6);
    path(c, navy, 'M-16 -122 L-11 -108 H11 L16 -122Z');
    for (let i = -3; i <= 3; i++) line(c, mint, 1.4, i * 4.2, -122, i * 3.4, -112);
    oval(c, mint, 0, -110, 12, 2.2);
    c.restore();
    for (let i = 0; i < 17; i++) hedge(c, cam, 85 * i - 35, 414, 99, 45 + (i % 4) * 7, [teal, navy, mint, teal][i % 4], i);
    tree(c, cam, 628, 431, 173, 3, t, 2);
    tree(c, cam, 592, 435, 165, 4, t, 1);
    tree(c, cam, 171, 427, 183, 1, t, 1);
    tree(c, cam, 123, 422, 159, 2, t, 1);
  }

  function stoneBridge(c, cam, t, p) {
    cam.stand(c, 888, 477);
    path(c, brick, 'M-96 12 L-84 -22 Q-16 -64 89 -15 L90 9 H55 Q15 -39 -59 9Z');
    const top = 'M-87 7 V-19 Q-3 -77 91 -23 V8 H63 Q3 -55 -67 8Z';
    masonry(c, top, -88, -56, 181, 68);
    path(c, cream, 'M-88 -19 Q-3 -77 92 -23', 5);
    path(c, cream, 'M-67 8 Q3 -55 63 8', 5);
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const a = -63 + 125 * u;
      const y = 5 - 125 * u * (1 - u);
      line(c, '#c5874d', 1, a, y, a * 1.06, y - 5);
    }
    c.restore();
    for (let i = 0; i < 3; i++) {
      const x = 827 + i * 17 + 94 * p;
      const u = (x - 800) / 180;
      person(c, cam, x, 458 - 4 * u - u * (1 - u) * 112, 19, i + 3, t, 'walk', 1, x, 477);
    }
  }

  function steps(c, cam, x, y, w, sign) {
    const outline = [
      [x - 7, y - 3],
      [x + w + 5, y - 10],
      [x + w + sign * 31 + 7, y + 23],
      [x + sign * 31 - 4, y + 30]
    ];
    poly(c, '#b65030', cam.ground(outline));
    poly(c, cream, cam.ground([outline[0], outline[3]]), 5);
    poly(c, cream, cam.ground([outline[1], outline[2]]), 4);
    for (let j = 0; j < 7; j++) {
      const x0 = x + j * sign * 5;
      const y0 = y + j * 4.5;
      const a = cam.point(x0, y0),
        b = cam.point(x0 + w, y0 - 7);
      const k = cam.scale(cam.depth(y0));
      poly(c, rust, [a, b, [b[0], b[1] + 6 * k], [a[0], a[1] + 6 * k]]);
      poly(c, cream, [a, b], 2.6 * k);
    }
  }

  function promenade(c, cam, t) {
    const ground = (color, points) => poly(c, color, cam.ground(points));
    rect(c, gradient(c, 0, 433, 0, 670, '#f2c47c', '#f9dda2', '#ebac5b'), 0, cam.point(0, 430)[1], 1200, 360);
    ground(sand, [
      [80, 462],
      [610, 442],
      [805, 457],
      [672, 503],
      [0, 547]
    ]);
    for (let i = 0; i < 14; i++) {
      const x = 80 + i * 46;
      poly(
        c,
        '#d99653',
        cam.ground([
          [x, 445],
          [x + 74, 513]
        ]),
        1.05
      );
    }
    for (let y = 454; y < 503; y += 11)
      poly(
        c,
        '#ca864e',
        cam.ground([
          [130, y + 19],
          [735, y - 6]
        ]),
        1.44
      );
    bank(c, cam, bend, 0, 0, 24, brick);
    bank(c, cam, bend, 0, 21, 96, cream);
    bank(c, cam, bend, 1, 0, 64, sand);
    bank(c, cam, bend, 1, 62, 81, rust);
    bank(c, cam, bend, 1, 78, 650, '#cd733e');
    bank(c, cam, bend, 1, 1, 5, cream);
    bank(c, cam, bend, 1, 69, 74, cream);
    bank(c, cam, bend, 0, 9, 19, '#844025');
    bank(c, cam, bend, 0, 39, 43, '#ffd28d');
    for (let j = 2; j < 17; j++) {
      const u = j / 17;
      const [x, y] = bend(u, 1);
      poly(
        c,
        '#e0a657',
        cam.ground([
          [x, y],
          [x + 65 * (0.24 + u), y + 1]
        ]),
        1.6
      );
      const [a, b] = bend(u, 0);
      poly(
        c,
        '#edb56b',
        cam.ground([
          [a - 22 * (0.24 + u), b],
          [a - 96 * (0.24 + u), b - 5]
        ]),
        1.2
      );
    }
    const surface = water(c, cam, bend, t, true);
    ground('#cf7339', [
      [0, 544],
      [152, 528],
      [289, 549],
      [641, 515],
      [669, 538],
      [0, 619]
    ]);
    ground('#f4ca88', [
      [0, 557],
      [152, 542],
      [290, 555],
      [661, 520],
      [672, 539],
      [0, 626]
    ]);
    ground(cream, [
      [0, 548],
      [163, 530],
      [289, 546],
      [638, 511],
      [668, 524],
      [287, 562],
      [151, 551],
      [0, 570]
    ]);
    ground('#326361', [
      [0, 475],
      [122, 471],
      [160, 521],
      [0, 550]
    ]);
    ground(cream, [
      [230, 495],
      [594, 482],
      [662, 516],
      [305, 554]
    ]);
    ground('#24495a', [
      [252, 497],
      [595, 489],
      [645, 513],
      [306, 546]
    ]);
    ground('#e2a957', [
      [313, 549],
      [658, 518],
      [670, 537],
      [300, 570]
    ]);
    ground(sand, [
      [315, 553],
      [660, 521],
      [669, 535],
      [308, 569]
    ]);
    ground('#a45233', [
      [79, 469],
      [290, 461],
      [294, 493],
      [91, 508]
    ]);
    ground('#f6d08d', [
      [80, 468],
      [308, 457],
      [318, 465],
      [90, 480]
    ]);
    ground(rust, [
      [0, 561],
      [132, 550],
      [190, 581],
      [0, 619]
    ]);
    ground(cream, [
      [0, 551],
      [130, 542],
      [186, 575],
      [0, 606]
    ]);
    ground(teal, [
      [0, 553],
      [127, 546],
      [165, 575],
      [0, 593]
    ]);
    ground(brick, [
      [686, 472],
      [768, 486],
      [812, 491],
      [779, 513],
      [709, 509]
    ]);
    ground(cream, [
      [692, 468],
      [769, 474],
      [811, 489],
      [779, 508],
      [705, 503]
    ]);
    ground(teal, [
      [701, 470],
      [782, 483],
      [796, 491],
      [765, 504],
      [711, 499]
    ]);
    ground(brick, [
      [1002, 458],
      [1210, 456],
      [1260, 519],
      [1051, 503]
    ]);
    ground(cream, [
      [998, 453],
      [1280, 444],
      [1250, 511],
      [1049, 498]
    ]);
    ground(teal, [
      [1031, 456],
      [1210, 459],
      [1250, 502],
      [1062, 494]
    ]);
    for (let i = 0; i < 23; i++) {
      const x = 19 + i * 26;
      const y = 592 - x * 0.092 + 4 * Math.cos(i * 4);
      poly(
        c,
        '#d37843',
        cam.ground([
          [x, y],
          [x + 11, y - 1],
          [x + 11, y + 3],
          [x, y + 4]
        ])
      );
    }
    steps(c, cam, 158, 545, 113, 1);
    steps(c, cam, 663, 502, 72, 1);
    steps(c, cam, 974, 461, 41, 1);
    for (const x of [298, 425, 522, 623]) {
      cam.stand(c, x, 503);
      rect(c, brick, -8, -31, 16, 33);
      rect(c, '#e99d58', -6, -29, 10, 28);
      rect(c, cream, -10, -33, 20, 4);
      c.restore();
    }
    cam.stand(c, 428, 503);
    for (let j = 0; j < 22; j++) rect(c, dark, 4 + j * 8.6, -24, 2, 23);
    rect(c, dark, 0, -26, 190, 3);
    rect(c, navy, 0, -3, 190, 3);
    c.restore();
    for (const [x, y, w] of [
      [310, 538, 58],
      [395, 529, 72],
      [499, 521, 61],
      [602, 517, 49],
      [100, 534, 89]
    ]) {
      hedge(c, cam, x, y, w, 22, teal, x);
      hedge(c, cam, x + 4, y + 5, w * 0.68, 19, navy, y);
    }
    for (const [x, y, k] of [
      [127, 568, 0.89],
      [354, 539, 0.74],
      [450, 531, 0.62],
      [539, 518, 0.74],
      [627, 511, 0.58],
      [780, 501, 0.86],
      [1060, 491, 0.77],
      [1075, 516, 0.87]
    ]) {
      agave(c, cam, x, y, k, rust, t, x % 3 === 0);
    }
    return surface;
  }

  function riverWalk(c, t, p) {
    const swing = Math.sin(Math.PI * p);
    const { horizon, unit } = sanantonio.camera;
    const cam = new Camera(horizon, unit, {
      dolly: 0.216 * p,
      truck: -78 * p - 27 * swing,
      pan: -36 * p - 12 * swing,
      rise: -48 * p,
      tilt: -3 * p
    });
    sky(c, cam, 'sanantonio', t);
    skyline(c, cam, t);
    const surface = promenade(c, cam, t);
    mission(c, cam);
    tree(c, cam, 244, 463, 109, 4, t, 2);
    hedge(c, cam, 225, 479, 90, 29, teal, 3);
    hedge(c, cam, 207, 485, 85, 21, navy, 2);
    cam.stand(c, 308, 500);
    const gate = 'M-23 2 V-42 A23 23 0 0 1 23 -42 V2 H13 V-41 A13 13 0 0 0 -13 -41 V2Z';
    masonry(c, gate, -24, -66, 48, 71, true);
    path(c, cream, 'M-13 1 V-41 A13 13 0 0 1 13 -41 V1', 2.5);
    c.restore();
    tree(c, cam, 381, 525, 80, 1, t, 2);
    stoneBridge(c, cam, t, p);
    tree(c, cam, 712, 469, 165, 0, t, 1);
    tree(c, cam, 775, 501, 192, 1, t, 0);
    tree(c, cam, 1035, 469, 156, 1, t, 1);
    hedge(c, cam, 739, 491, 84, 23, teal, 3);
    hedge(c, cam, 1093, 486, 84, 36, navy, 2);
    agave(c, cam, 743, 496, 0.9, gold, t, true);
    for (let i = 0; i < 5; i++)
      person(c, cam, 496 + i * 16 + (i > 2 ? 71 * p : 0), 463 + (i % 2) * 5, 27, i + 2, t, i > 2 ? 'walk' : 'still');
    person(c, cam, 409 + 66 * p, 566 - 6 * p, 40, 6, t, 'walk');
    person(c, cam, 424 + 66 * p, 562 - 6 * p, 36, 1, t, 'walk');
    const fleet = sanantonio.fleet(p).sort((a, b) => a.u - b.u);
    for (const boat of fleet) ferry(c, cam, bend, boat, t, surface);
    for (const [x, y, h, color, kind] of [
      [132, 577, 252, 3, 1],
      [55, 598, 374, 0, 0],
      [1158, 603, 322, 3, 1]
    ]) {
      tree(c, cam, x, y, h, color, t, kind);
    }
    garland(c, cam, [692, 347, 469], [776, 359, 501], 30, t, false, 0.76);
    garland(c, cam, [776, 359, 501], [1160, 359, 603], 52, t, false, 1.1);
    garland(c, cam, [776, 347, 501], [1033, 351, 469], 33, t, false, 0.62);
    garland(c, cam, [776, 376, 501], [1160, 401, 603], 44, t, false, 1.38);
    garland(c, cam, [-77, 255, 614], [135, 372, 577], 49, t, false, 1.2);
    garland(c, cam, [-48, 354, 614], [136, 405, 577], 52, t, false, 1.6);
    for (const [x, y] of [
      [-18, 654],
      [80, 650],
      [1120, 669],
      [1200, 637]
    ]) {
      hedge(c, cam, x, y, 130, 49, teal, x);
      hedge(c, cam, x, y + 23, 175, 56, navy, x + 2);
      agave(c, cam, x + 12, y + 5, 1.36, brick, t, true);
    }
  }

  S.waterways.sanantonio = sanantonio;
  S.scenes.sanantonio = riverWalk;
})();
