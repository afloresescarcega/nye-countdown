(() => {
  'use strict';
  const S = window.TexasScenes;
  const {
    ink,
    Camera,
    TAU,
    mix,
    clamp,
    fract,
    ramp,
    samples,
    cubic,
    path,
    oval,
    rect,
    line,
    poly,
    star,
    gradient,
    sky,
    beam,
    tree,
    hedge,
    garland,
    person,
    saturn,
    booster,
    gantry,
    arms,
    plume,
    cloud,
    contrails,
    agave,
    cradle
  } = S;
  const { navy, teal, mint, sand, cream, gold, rust, brick } = ink;

  function grasses(c, cam, x, y, size, t, color, oats = false) {
    cam.stand(c, x, y, size);
    for (let i = -6; i <= 6; i++) {
      const h = (22 + 11 * Math.sin(i * 7 + x)) * (oats ? 2.1 : 1);
      const root = i * 4;
      const base = -Math.abs(i) * 0.36 + 2.2 * Math.sin(i * 9 + x);
      const wind = 5 * Math.sin(t * 2.3 + x * 0.2 + i * 0.5) + 2 * Math.cos(t * 3.17 - i);
      const dx = i * 3 + wind - 10;
      const blade = new Path2D();
      blade.moveTo(root - 2, base);
      blade.quadraticCurveTo(root - 0.5, -h * 0.68, root + dx, -h);
      blade.quadraticCurveTo(root + 4, -h * 0.67, root + 2, base);
      path(c, i % 3 ? color : teal, blade);
      if (oats && i % 2 === 0) {
        const tip = root + dx - 21;
        const stem = u => [
          root + (dx + 7) * 2 * u * (1 - u) + (tip - root) * u * u,
          (-h - 12) * 2 * u * (1 - u) + (-h - 39) * u * u
        ];
        poly(c, gold, samples(15, stem), 1.6);
        for (let j = 0; j < 8; j++) {
          const a = 0.65 + j * 0.045;
          const [px, py] = stem(a);
          const bladeWidth = 17 - j * 1.5;
          poly(c, gold, [[px, py], [px - bladeWidth, py - bladeWidth * 0.59], stem(a - 0.045)]);
        }
      }
    }
    c.restore();
  }

  function breaker(c, cam, x, y, k, t) {
    const u = fract(t * 0.137);
    const surge = 0.5 - 0.5 * Math.cos(u * TAU);
    cam.stand(c, x + 32 * surge, y + 4 * Math.sin(u * TAU), k);
    const crest = -42 - 18 * surge;
    path(
      c,
      '#17455b',
      `M-261 14 Q-127 -5 -81 ${crest + 18} Q-21 ${crest - 34} 8 -19 Q39 -8 113 -23 Q33 5 -36 5 Q-114 24 -261 14Z`
    );
    path(
      c,
      '#518e89',
      `M-240 17 Q-90 -8 -57 ${crest + 12} Q-63 -22 -14 -13 Q-52 -35 -34 ${crest + 10} Q-5 3 74 -12 Q-19 13 -64 5 Q-148 13 -240 17Z`
    );
    for (let j = 0; j < 4; j++) {
      const xx = -118 + j * 29;
      path(c, '#1d4b60', `M${xx} -16 q-28 14 22 24 q-25 -12 -22 -24Z`);
    }
    path(
      c,
      cream,
      `M-256 -20 Q-145 -28 -95 ${crest + 4} Q-23 ${crest - 26} 9 -33 L34 -30 Q49 -46 80 -36 Q107 -22 146 -41 Q113 -15 51 -22 Q9 -12 -14 -34 Q-49 ${crest - 4} -94 ${crest + 17} Q-165 -16 -256 -20Z`
    );
    for (let j = 0; j < 21; j++) {
      const a = fract(j * 0.319 + t * 0.69);
      const xx = 1 + j * 6 + 26 * a;
      const yy = -29 - 5 * Math.sin(j * 3 + t * 3) - Math.sin(Math.PI * a) * (9 + j * 0.64);
      oval(c, cream, xx, yy, 1.3 + (1 - a) ** 3 * 12, 1.3 + (1 - a) ** 4 * 9);
    }
    c.restore();
  }

  function coast(c, cam, t) {
    const top = cam.point(0, 507, 0.09)[1];
    rect(c, gradient(c, 0, top, 0, top + 183, teal, mint, '#8aafa0'), 0, top, 1200, 402);
    for (let i = 0; i < 22; i++) {
      const phase = i * 0.31 + t * 0.72;
      const x = fract(i * 0.733 + t * 0.016) * 782;
      const y = top + 6 + i * 5;
      const w = 12 + 33 * Math.cos(phase);
      poly(c, i % 3 ? '#1c485f8a' : '#ffedc59e', [
        [x - w, y],
        [x + w, y - 1.4],
        [x + w * 1.4, y + 1.1],
        [x, y + 2.5]
      ]);
    }
    // The distant shore precedes the pad. The nearest wave and plants each have
    // their own ground contacts, never a warped copy of the coast.
    cam.plane(c, 0.24);
    path(
      c,
      brick,
      'M250 511 Q310 510 356 497 Q422 512 507 492 Q574 516 660 489 L1510 449 V735 H731 Q682 535 563 521 Q406 515 250 511Z'
    );
    path(c, gold, 'M282 513 Q405 505 563 508 Q593 509 758 480 H1480 V785 H636 Q677 558 581 536 Q471 513 282 513Z');
    c.restore();
    const shore = u => [
      455 + 102 * Math.sin(u * 4.9 + 0.15) - 220 * u ** 3 + 23 * Math.sin(16 * u - t * 0.68),
      518 + 188 * u,
      0.24 + 1.37 * u
    ];
    const sandline = samples(63, u => cam.point(...shore(u)));
    poly(
      c,
      sand,
      sandline.concat([
        [1800, 2400],
        [1800, sandline[0][1]]
      ])
    );
    poly(c, cream, sandline, 9);
    for (let i = 0; i < 5; i++) {
      const u = 0.09 + i * 0.164;
      const surf = samples(25, f => {
        const [x, y, d] = shore(u + f * 0.155);
        return cam.point(x - 4 - 8 * Math.sin(Math.PI * f) - i * 2, y, d);
      });
      poly(c, '#fff0c1b0', surf, 1.9 + i * 0.63);
    }
    breaker(c, cam, 396, 577, 0.62, t + 2.8);
    breaker(c, cam, 242, 622, 1, t);
  }

  function dunes(c, cam, t) {
    const layers = [
      [
        0.53,
        rust,
        'M365 514 Q409 502 507 506 Q562 521 679 496 Q757 468 847 512 Q932 461 1015 488 L1600 433 V838 H731 L708 563 Q670 509 365 514Z'
      ],
      [
        0.65,
        gold,
        'M533 536 Q557 500 673 524 Q882 548 1017 477 Q1226 433 1496 454 V997 H676 Q729 620 648 586 Q612 545 533 536Z'
      ],
      [
        0.76,
        sand,
        'M562 552 C632 537 686 582 865 502 Q948 462 890 501 C787 548 1101 508 1186 476 L1440 481 V840 H461 Q375 695 532 652 C848 593 586 568 562 552Z'
      ],
      [0.86, rust, 'M645 573 Q883 582 1071 483 Q1111 463 1203 466 L1631 451 V954 H600 Q840 652 645 573Z'],
      [
        1.09,
        '#f1ac46',
        'M277 713 C493 631 811 628 738 608 Q760 584 852 564 C981 559 940 522 1122 484 Q1182 469 1540 509 V896 H100Z'
      ],
      [1.21, cream, 'M222 716 C562 592 684 708 926 596 Q1106 491 1495 549 V928 H229Z'],
      [1.34, '#d98039', 'M299 725 Q471 655 738 652 C998 647 1063 536 1424 567 V978 H51Z'],
      [1.51, rust, 'M669 733 C775 607 919 714 1024 631 Q1199 568 1514 619 V1006Z']
    ];
    for (const [d, color, profile] of layers) {
      cam.plane(c, d);
      path(c, color, profile);
      c.restore();
    }
    grasses(c, cam, 764, 537, 0.58, t, teal);
    grasses(c, cam, 857, 548, 0.73, t, navy);
    grasses(c, cam, 973, 590, 1.3, t, brick);
    grasses(c, cam, 909, 619, 0.88, t, teal);
    grasses(c, cam, 795, 647, 0.96, t, rust);
    grasses(c, cam, 1110, 541, 1.48, t, navy, true);
    agave(c, cam, 1140, 543, 2.18, navy, t);
    grasses(c, cam, 1057, 642, 1.18, t, navy);
  }

  function starbase(c, t, p) {
    // Look down the beach as the booster brakes and settles on the chopsticks.
    // The later Texas to the Stars film makes the opposite trip, up off the pad.
    const descent = Math.max(0, 1 - p / 0.816) ** 1.54;
    const lift = cradle.lift + 183 * descent;
    const cam = new Camera(403, 175, {
      dolly: 0.238 * p,
      truck: -169 * p - 37 * Math.sin(Math.PI * p),
      rise: 88 * descent - 63 * p,
      pan: -104 * p - 14 * Math.sin(Math.PI * p),
      tilt: 45 * descent + 44 * p
    });
    const d = cradle.depth(cam);
    const open = 1 - ramp(0.29, 0.787, p);
    const heat = 1 - ramp(0.79, 0.855, p);
    sky(c, cam, 'starbase', t, 12 * descent);
    for (const [i, [x, angle]] of [
      [506, 0.51],
      [674, -0.62],
      [729, 0.5],
      [986, -0.49]
    ].entries()) {
      const [px, py] = cam.point(x, 505, d * 0.94);
      beam(c, px, py, angle + 0.145 * Math.sin(t * 0.64 + i * 1.7), 62, 610 * cam.scale(d), 'b9');
    }
    coast(c, cam, t);
    gantry(c, cam, true, t);
    cam.stand(c, 809, 499, 1, d);
    path(c, navy, 'M-43 -68 H35 V-27 H74 V0 H-43Z');
    path(c, brick, 'M-38 -69 H0 V-32 H73 V-27 H18 V0 H-35Z');
    rect(c, rust, 4, -32, 6, 33);
    rect(c, navy, 31, -14, 35, 13);
    c.restore();
    arms(c, cam, true, open, true);
    plume(c, cam, 700, d, 348 - lift, 510, heat, t);
    booster(c, cam, d, lift);
    arms(c, cam, true, open);
    cloud(c, cam, 700, d, 503, t, (0.68 + 0.52 * ramp(0.06, 0.76, p)) * (1 - ramp(0.829, 1.04, p)), 163 + 114 * p);
    dunes(c, cam, t);
  }

  function visitorCenter(c, cam) {
    cam.stand(c, 774, 557);
    path(c, sand, 'M-112 -55 L49 -77 L105 -70 V0 H-112Z');
    rect(c, navy, -100, -51, 144, 51);
    for (let i = 0; i < 10; i++) {
      rect(c, teal, -99 + 14 * i, -47, 11, 44);
      rect(c, gold, -99 + 14 * i, -47, 1.3, 44);
    }
    rect(c, sand, -99, -24, 146, 2);
    poly(c, gold, [
      [-111, -57],
      [5, -66],
      [126, -52],
      [126, -43],
      [2, -55],
      [-111, -47]
    ]);
    rect(c, sand, 43, -41, 80, 42);
    rect(c, cream, 55, -37, 67, 9);
    rect(c, teal, 62, -21, 58, 19);
    c.restore();
  }

  function modelRocket(c, cam, x, y, height, red) {
    cam.stand(c, x, y, height / 176);
    const trim = red ? rust : navy;
    rect(c, gold, -30, -6, 60, 6);
    rect(c, cream, -26, -11, 52, 6);
    path(c, trim, 'M-24 -12 L-9 -57 H9 L24 -12 L12 -23 H-12Z');
    path(c, sand, 'M-10 -23 V-108 L-6 -128 V-147 L0 -164 L6 -147 V-128 L10 -108 V-23Z');
    path(c, trim, 'M-6 -136 V-147 L0 -164 L6 -147 V-136Z');
    rect(c, trim, -10, -112, 20, 3);
    rect(c, trim, -10, -73, 20, 2.3);
    rect(c, cream, -7, -104, 4, 76);
    rect(c, trim, 3, -104, 4, 82);
    path(c, trim, 'M-4 -9 L0 -65 L4 -9Z');
    if (!red) {
      rect(c, navy, -9, -134, 18, 23);
      for (let j = -2; j <= 2; j++) rect(c, cream, j * 3.6, -132, 1.5, 20);
      line(c, rust, 2, 0, -157, 0, -178);
    }
    c.restore();
  }

  function museum(c, cam, t) {
    const lawn = cam.point(0, 522)[1];
    rect(c, gradient(c, 0, lawn, 0, lawn + 174, '#486f61', '#939454', '#326966'), 0, lawn, 1200, 453);
    for (let i = 0; i < 22; i++) hedge(c, cam, i * 62, 546, 80, 40 + 14 * Math.cos(i), navy, i);
    const walk = (curve, start, end, color) => {
      const edge = sign =>
        samples(38, u => {
          const [x, y] = cubic(curve, u);
          const [ax, ay] = cubic(curve, u - 0.001);
          const [bx, by] = cubic(curve, u + 0.001);
          const dx = (bx - ax) * 0.21,
            dy = by - ay;
          const offset = (sign * mix(start, end, u * u)) / Math.hypot(dx, dy);
          return cam.point(x + dy * offset, y - 0.21 * dx * offset);
        });
      poly(c, color, edge(-1).concat(edge(1).reverse()));
    };
    poly(
      c,
      '#2f6161',
      cam.ground([
        [162, 609],
        [418, 633],
        [747, 625],
        [682, 643],
        [541, 645],
        [236, 659]
      ])
    );
    poly(
      c,
      '#5d845f',
      cam.ground([
        [359, 589],
        [783, 571],
        [887, 611],
        [638, 598],
        [258, 617]
      ])
    );
    poly(
      c,
      '#19485a',
      cam.ground([
        [34, 592],
        [183, 583],
        [256, 597],
        [67, 627]
      ])
    );
    walk(
      [
        [384, 551],
        [155, 581],
        [116, 615],
        [505, 640]
      ],
      8,
      32,
      sand
    );
    walk(
      [
        [941, 548],
        [1069, 583],
        [999, 624],
        [744, 629]
      ],
      6,
      32,
      sand
    );
    walk(
      [
        [715, 562],
        [602, 603],
        [1048, 611],
        [791, 707]
      ],
      52,
      116,
      cream
    );
    walk(
      [
        [641, 562],
        [532, 608],
        [326, 613],
        [101, 715]
      ],
      34,
      123,
      sand
    );
    poly(
      c,
      '#1b46554d',
      cam.ground([
        [464, 562],
        [738, 567],
        [522, 585],
        [186, 567]
      ])
    );
    visitorCenter(c, cam);
    for (const x of [145, 233, 337, 380, 973, 1028, 1095]) {
      tree(c, cam, x, 553 + (x % 3) * 12, 73 + (x % 44), [1, 3, 0, 4][x % 4], t, x % 3);
    }
    modelRocket(c, cam, 299, 565, 198, false);
    modelRocket(c, cam, 920, 568, 174, true);
    garland(c, cam, [46, 476, 636], [293, 512, 565], 35, t, false, 1.16);
    garland(c, cam, [299, 514, 565], [388, 513, 555], 12, t, false, 0.68);
    garland(c, cam, [932, 512, 568], [1158, 473, 622], 42, t, false, 1.14);
  }

  function dais(c, cam) {
    cam.stand(c, 574, 576);
    path(c, navy, 'M-161 -49 H122 V-17 H45 V0 H-131Z');
    rect(c, brick, -119, -50, 239, 3.5);
    for (let i = 0; i < 20; i++) rect(c, i > 11 ? gold : teal, -121 + i * 12, -44, 10.7, 27);
    rect(c, teal, -171, -33, 57, 30);
    rect(c, navy, -160, -29, 3, 21);
    rect(c, gold, -173, -34, 125, 4);
    for (let i = 0; i <= 31; i++) rect(c, sand, -124 + i * 7.85, -55, 1, 9);
    rect(c, sand, -125, -55, 245, 1.4);
    rect(c, gold, -125, -51, 245, 1.2);
    path(c, sand, 'M-127 -55 L-86 -31 L-116 -31 L-86 -2 M-119 -55 L-80 -31 L-109 -31 L-80 -2', 1);
    c.restore();
  }

  function visitors(c, cam, t, p) {
    for (const [x, y, h, j] of [
      [664, 587, 29, 6],
      [676, 586, 28, 1],
      [715, 579, 24, 2],
      [729, 579, 24, 1],
      [391, 612, 38, 4],
      [406, 613, 37, 0],
      [424, 613, 28, 5],
      [766, 607, 39, 4],
      [786, 607, 40, 2],
      [310, 641, 59, 6],
      [330, 641, 55, 1],
      [850, 646, 62, 0],
      [871, 647, 49, 1],
      [890, 645, 55, 3]
    ]) {
      const wave = x === 330 || x === 850;
      const walk = x === 766 || x === 786;
      person(
        c,
        cam,
        x + (walk ? 47 * p : 0),
        y + (walk ? 9 * p : 0),
        h,
        j,
        t,
        wave ? 'wave' : walk ? 'walk' : 'still',
        x > 800 ? -1 : 1
      );
    }
    hedge(c, cam, 511, 609, 76, 23, teal);
    hedge(c, cam, 511, 616, 92, 18, navy);
    for (const [x, y, h, i] of [
      [47, 659, 278, 0],
      [149, 604, 208, 1],
      [1026, 581, 155, 3],
      [1102, 623, 201, 0],
      [1163, 623, 268, 1]
    ]) {
      cam.stand(c, x, y);
      oval(c, '#163e4e70', -h * 0.17, 0, h * 0.44, h * 0.044, -0.076);
      c.restore();
      tree(c, cam, x, y, h, i, t, x % 2 ? 1 : 0);
    }
    for (const x of [39, 1169]) {
      hedge(c, cam, x, 681, 266, 59, teal);
      hedge(c, cam, x, 699, 299, 68, navy);
      grasses(c, cam, x, 669, 0.86, t, teal);
    }
    for (const [x, y, s] of [
      [78, 659, 0.95],
      [132, 682, 1.4],
      [1040, 666, 1.38],
      [1108, 658, 1.65],
      [1146, 676, 1.35]
    ]) {
      agave(c, cam, x, y, s, mint, t, true);
    }
  }

  function nightFlight(c, cam, t, lift) {
    const offset = Math.min(241, lift * 0.29);
    sky(c, cam, 'spacecenter', t, offset);
    c.save();
    c.translate(cam.pan * 0.42, cam.tilt * 0.62 + offset);
    if (offset > 0) {
      for (const [j, x] of [73, 251, 459, 704, 943, 1132].entries()) {
        S.burst(c, [x, -102 - (j % 3) * 51, 51 + (j % 3) * 19, ['wheel', 'dots', 'nova'][j % 3]], t, j);
      }
      for (let j = 0; j < 21; j++) star(c, j % 2 ? cream : gold, 31 + j * 57, -28 - ((j * 59) % 208), 6 + (j % 3) * 4);
    }
    const a = fract(0.06 * t + 0.72);
    c.save();
    c.globalAlpha = Math.sin(a * Math.PI) ** 0.6;
    c.translate(212 + 370 * a, 185 - 173 * a + 28 * a * a);
    path(c, teal, 'M-187 94 Q-77 19 0 0 Q-94 34 -187 94Z');
    path(c, cream, 'M-120 55 Q-65 20 0 0 Q-81 32 -120 55Z');
    star(c, cream, 0, 0, 13);
    c.restore();
    const crescent = gradient(c, 670, 59, 744, 147, gold, cream, '#edb257');
    path(c, crescent, 'M704 65 C677 69 660 91 668 115 C676 151 724 159 745 118 C715 146 658 114 704 65Z');
    path(c, '#4579859e', 'M465 277 C274 377 322 444 693 296 C366 427 307 372 465 277Z');
    path(c, '#75a6a677', 'M408 320 C322 404 504 373 613 323 C428 385 353 371 408 320Z');
    c.restore();
  }

  function spaceCenter(c, t, p, film) {
    const q = clamp((p - 0.17) / 0.83);
    const lift = film ? (986 * q * q) / (1 + 0.44 * q) : 0;
    const d = (534 - 437) / 200;
    const sweep = Math.sin(Math.PI * p);
    const cam = new Camera(437, 200, {
      dolly: 0.194 * p,
      truck: 154 * p + 22 * sweep,
      pan: 68 * p + 9 * sweep,
      rise: -73 * p + (lift + (film ? 43 * p : 0)) / d,
      tilt: 52 * p
    });
    const ignition = film ? ramp(0.025, 0.18, p) : 0;
    nightFlight(c, cam, t, lift);
    if (film) contrails(c, cam, d, lift, p, t, ignition);
    museum(c, cam, t);
    gantry(c, cam, false, t);
    arms(c, cam, false, film ? ramp(0, 0.25, p) : 0.68 * ramp(0, 0.94, p));
    if (film) {
      cloud(c, cam, 600, d * 0.96, 535, t, ignition, 155 + 298 * ramp(0.14, 0.65, p));
      plume(c, cam, 600, d, 518 - lift, 581, ignition, t);
    }
    saturn(c, cam, d, lift);
    dais(c, cam);
    if (film) cloud(c, cam, 600, d, 559, t, ignition * 0.94, 172 + 132 * ramp(0.17, 0.58, p));
    visitors(c, cam, t, p);
  }

  S.scenes.spacecenter = (c, t, p) => spaceCenter(c, t, p, false);
  S.scenes.liftoff = (c, t, p) => spaceCenter(c, t, p, true);
  S.scenes.starbase = starbase;
})();
