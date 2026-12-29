(() => {
  'use strict';
  const S = window.TexasScenes;
  const { ink, TAU, path, poly, oval, rect, line, glow, star, gradient, stamp } = S;
  const { navy, teal, mint, rust, brick, gold, cream, sand } = ink;
  // Face, glass, return, sunlit cornice, fenestration.
  const materials = [
    ['#43878b', '#abd1b5', '#23485a', cream, 'bands'],
    ['#f8dda8', '#dc9c3d', '#b96b33', cream, 'bands'],
    ['#ce5436', '#132e40', '#8e372c', '#ec9861', 'grid'],
    ['#f8dca5', '#234659', '#40828a', cream, 'grid'],
    ['#1c3e50', '#e67942', '#102f43', rust, 'grid'],
    ['#153547', '#efce94', '#a76330', cream, 'fins'],
    ['#214c61', '#588d92', '#214456', '#6baca4', 'bands'],
    ['#d59a3d', '#f5d198', '#ad5434', cream, 'grid'],
    ['#d95e38', '#f7b44c', '#893d2d', gold, 'grid'],
    ['#579793', '#508c89', '#295364', cream, 'slab'],
    ['#173449', '#c3dcc0', '#397586', sand, 'bands']
  ];

  // x, width, roof, cladding, ground contact, silhouette. These are separate blocks,
  // with real gaps between the three rows and room to see around a corner.
  const houston = [
    [235, 43, 211, 3, 432],
    [575, 56, 240, 8, 433, 'mast'],
    [642, 44, 310, 7, 433],
    [944, 34, 283, 3, 433],
    [1055, 62, 299, 5, 434],
    [144, 44, 340, 7, 434],
    [35, 51, 359, 0, 436],
    [202, 78, 243, 2, 438, 'steps'],
    [847, 26, 315, 2, 438],
    [481, 53, 170, 9, 440, 'seam'],
    [734, 52, 222, 4, 440, 'cap'],
    [332, 36, 339, 5, 441],
    [398, 52, 259, 1, 443, 'mast'],
    [879, 49, 243, 10, 444, 'sail'],
    [1028, 40, 246, 3, 445, 'lantern'],
    [514, 85, 255, 9, 448, 'crown'],
    [170, 67, 405, 1, 451],
    [267, 86, 425, 3, 451],
    [341, 36, 396, 1, 451],
    [620, 84, 415, 3, 452],
    [830, 163, 424, 1, 452],
    [882, 139, 437, 2, 456],
    [1110, 60, 405, 7, 456]
  ];
  const dallas = [
    [305, 77, 314, 4, 427],
    [455, 36, 283, 6, 430],
    [633, 61, 276, 5, 432],
    [756, 58, 280, 6, 433],
    [95, 46, 351, 0, 434],
    [239, 62, 252, 6, 435, 'prism'],
    [833, 44, 296, 2, 435, 'steps'],
    [529, 67, 260, 7, 436],
    [420, 55, 302, 4, 436],
    [966, 54, 296, 5, 438],
    [147, 64, 319, 7, 438],
    [609, 43, 327, 7, 440],
    [202, 52, 391, 1, 441],
    [892, 52, 254, 2, 442, 'arches'],
    [482, 38, 188, 0, 444, 'stack'],
    [557, 65, 247, 0, 444, 'truss'],
    [998, 31, 289, 1, 445],
    [1039, 64, 374, 7, 446],
    [388, 92, 399, 3, 450],
    [483, 94, 404, 2, 451],
    [648, 67, 375, 10, 452],
    [740, 93, 412, 5, 452],
    [861, 125, 379, 10, 455],
    [1105, 109, 408, 1, 456]
  ];

  function windows(c, w, h, style) {
    const [wall, glass, , trim, type] = materials[style];
    rect(c, wall, 0, 0, w, h);
    if (type === 'grid') {
      const columns = Math.max(3, Math.round((w - 4) / (h < 72 ? 8 : 5.1)));
      const dx = (w - 4) / columns;
      const step = h > 85 ? 7 : 5.6;
      for (let j = 0; j < columns; j++) {
        for (let y = 5; y < h - 2; y += step) {
          const lit = (j * 11 + Math.floor(y / step) * 13 + style * 5) % 37 === 0;
          rect(c, lit ? trim : glass, 2 + j * dx, y, dx * 0.65, step * 0.6);
        }
      }
    } else if (type === 'bands') {
      for (let y = 5; y < h; y += 6) rect(c, glass, 2, y, w - 4, style === 1 ? 3.25 : 1.5);
    } else if (type === 'fins') {
      for (let x = 2; x < w; x += 4) rect(c, glass, x, 1, 1.8, h - 1);
    }
    const wash = gradient(c, 0, 0, w * 0.7, h * 0.8, '#fff1bd30', '#fff1bd03');
    poly(c, wash, [
      [0, 0],
      [w, 0],
      [w, h * 0.32],
      [0, h * 0.85]
    ]);
    rect(c, trim, 0, 0, w, 2.6);
    rect(c, trim, w - 1.9, 0, 1.9, h);
  }

  function profile(w, h, name) {
    switch (name) {
      case 'steps': {
        const corners = [
          [w, 0],
          [w, h],
          [0, h]
        ];
        for (let i = 0; i < 6; i++) {
          const x = i * w * 0.11;
          const y = h * (0.66 - i * 0.11);
          corners.push([x, y], [x, y - h * 0.11]);
        }
        return S.chain(corners);
      }
      case 'sail':
        return S.chain([
          [0, 8],
          [w, -5],
          [w, h],
          [0, h]
        ]);
      case 'prism':
        return S.chain([
          [w / 2, 0],
          [w, 56],
          [w, h],
          [0, h],
          [0, 56]
        ]);
      default:
        return new Path2D(`M0 0 H${w} V${h} H0Z`);
    }
  }

  function crown(c, w, h) {
    c.save();
    c.scale(w / 84, 1);
    rect(c, sand, 0, 0, 11, h);
    rect(c, sand, 73, 0, 11, h);
    rect(c, navy, 10.5, 0, 1.8, h);
    path(c, rust, 'M9 0 V-17 L21 -32 H31 V-40 H54 V-32 H63 L76 -17 V0 H64 V8 H54 V16 H30 V8 H21 V0Z');
    path(c, gold, 'M30 -40 V-45 H54 V-40 H50 L46 -43 H37 L34 -40Z');
    for (let j = 0; j < 9; j++) {
      const height = 13 + Math.min(j, 8 - j) * 4.7;
      rect(c, navy, 13 + j * 6.8, -16, 5.2, height);
      rect(c, navy, 13 + j * 6.8, -22, 5.2, 3);
    }
    path(c, navy, 'M37 -24 L42 -28 L47 -24Z');
    path(c, rust, `M0 ${h - 18} H24 V${h - 50} H61 V${h - 18} H84 V${h} H0Z`);
    rect(c, navy, 28, h - 47, 28, 9);
    rect(c, navy, 39, h - 45, 6, 45);
    c.restore();
  }

  function accent(c, w, h, name, t) {
    switch (name) {
      case 'crown':
        crown(c, w, h);
        break;
      case 'seam':
        rect(c, navy, w * 0.45, 0, 4, h);
        path(c, navy, `M0 93 l8 10 V${h} H0Z`);
        rect(c, cream, 9, -3, w - 18, 4);
        break;
      case 'cap':
        poly(c, rust, [
          [0, 0],
          [w * 0.35, -7],
          [w * 0.74, -7],
          [w, 0]
        ]);
        rect(c, cream, w * 0.38, -7, w * 0.28, 5);
        break;
      case 'mast':
        rect(c, cream, w * 0.26, -7, w * 0.65, 7);
        for (let x = w * 0.31; x < w * 0.88; x += 4) rect(c, navy, x, -5, 2.4, 4);
        line(c, cream, 1.3, w * 0.78, -6, w * 0.78, -73);
        rect(c, cream, w * 0.78 - 2, -45, 4, 6);
        star(c, cream, w * 0.78, -73, 3.5 + 1.8 * Math.sin(4 * t), 4);
        break;
      case 'lantern':
        poly(c, sand, [
          [0, 0],
          [w * 0.33, -16],
          [w * 0.72, -16],
          [w, 0]
        ]);
        poly(c, teal, [
          [3, -2],
          [w * 0.34, -14],
          [w * 0.41, -14],
          [w * 0.22, -2]
        ]);
        rect(c, gold, 0, 3, w, 2.2);
        break;
      case 'sail':
        poly(c, '#76bab0a8', [
          [0, 8],
          [w, -6],
          [w, h * 0.68]
        ]);
        line(c, cream, 3, 0, 8, w, -5);
        break;
      case 'prism':
        poly(c, gold, [
          [0, 56],
          [w, h * 0.9],
          [0, h * 0.68]
        ]);
        line(c, cream, 1.3, 0, 56, w, h * 0.9);
        break;
      case 'stack':
        for (let j = 0; j < 3; j++) {
          rect(c, sand, 3 + j * 2, -8 - 9 * j, w - 6 - 4 * j, 9);
          rect(c, teal, 4 + j * 2, -7 - 9 * j, w - 8 - 4 * j, 6);
          rect(c, mint, 6 + j * 2, -6 - 9 * j, w - 13 - 4 * j, 2);
        }
        rect(c, cream, 3, 0, 2, h);
        break;
      case 'truss':
        poly(c, '#ffb846bd', [
          [0, 0],
          [w * 0.55, 0],
          [w * 0.55, h * 0.51],
          [0, h * 0.84]
        ]);
        for (let j = 0; j < 7; j++) rect(c, navy, (j * w) / 7, 0, 1.2, h);
        for (let j = 0; j < 6; j++) {
          line(c, navy, 1.1, (j * w) / 7, 0, ((j + 1) * w) / 7, h / 2);
          line(c, navy, 1.1, ((j + 1) * w) / 7, 0, (j * w) / 7, h / 2);
        }
        path(c, sand, 'M9 0 V-9 L13 -12 L16 -9 V0 M29 0 V-38 L32 -45 L35 -38 V0 M49 0 V-10 L52 -14 L55 -10 V0', 1.6);
        path(c, mint, 'M16 0 V-9 L31 -17 L50 -9 V0Z');
        break;
      case 'arches':
        for (let j = 0; j < 3; j++) {
          const x = (j * w) / 3;
          oval(c, gold, x + w / 6, 0, w / 6, 12);
          rect(c, gold, x, 0, w / 3, h);
          rect(c, j % 2 ? teal : rust, x + 2.7, 0, w / 3 - 5.4, h);
          for (let y = 3; y < h; y += 4) rect(c, navy, x + 4, y, w / 3 - 8, 1.3);
        }
        break;
    }
  }

  function tower(c, cam, spec, t) {
    const [x, w, roof, style, y, name] = spec;
    const d = cam.depth(y);
    const [left] = cam.point(x, y, d);
    if (left > (cam.right ?? 1290) || left + w * cam.scale(d) < (cam.left ?? -90)) return;
    const h = y - roof;
    const [, , shade, trim] = materials[style];
    // Extrude toward a vanishing point. The near and far corners have different Z,
    // so a truck changes which return you can see and how much of it is visible.
    const side = x + w * 0.5 < 600 + cam.truck * d ? w : 0;
    const k = 1 / (1 + w / 935);
    const backD = d * k;
    const backX = 600 + (x + side - 600) * k;
    const sideRoof = roof + ({ prism: 56, sail: side ? -5 : 8, steps: side ? 0 : h * 0.55 }[name] || 0);
    const corner = height => cam.point(backX, cam.horizon + (height - cam.horizon) * k, backD);
    const front = height => cam.point(x + side, height, d);
    poly(c, shade, [front(sideRoof), corner(sideRoof), corner(y), front(y)]);
    poly(c, trim, [front(sideRoof), corner(sideRoof)], 1.5);
    const visibility = S.ramp(2, 9, Math.abs(corner(y)[0] - front(y)[0]));
    if (visibility > 0) {
      c.save();
      c.globalAlpha *= visibility;
      for (let j = sideRoof + 6; j < y; j += 7) poly(c, '#ffd58576', [front(j), corner(j)], 1.25);
      c.restore();
    }
    cam.stand(c, x, roof, 1, d);
    c.save();
    c.clip(profile(w, h, name));
    const facade = stamp(`windows-${w}-${h}-${style}`, w, h, ctx => windows(ctx, w, h, style));
    c.drawImage(facade, 0, 0, w, h);
    if (materials[style][4] !== 'slab') {
      const row = Math.floor(((Math.sin(x) * 0.5 + 0.5) * h) / 7);
      const shimmer = Math.sin(t * 1.7 + x);
      c.globalAlpha = shimmer * shimmer * 0.7;
      for (let j = 0; j < 3; j++) rect(c, cream, w * 0.17 + j * 5, 5 + 7 * row, 3, 2.5);
    }
    c.restore();
    accent(c, w, h, name, t);
    c.restore();
  }

  function reunion(c, cam, t) {
    const d = cam.depth(452);
    cam.stand(c, 350, 182, 1, d);
    rect(c, brick, -21, 29, 42, 241);
    for (let i = 0; i < 3; i++) {
      const x = -21 + i * 15;
      rect(c, [sand, gold, rust][i], x, 24, 12, 246);
      rect(c, i === 2 ? brick : cream, x + 1, 24, 2.4, 246);
      rect(c, navy, x + 5, 26, 5, 240);
      for (let j = 0; j < 13; j++) rect(c, gold, x + 5, 43 + j * 18, 5, 2.5);
    }
    rect(c, cream, -15, 48 + 160 * (0.5 - 0.5 * Math.cos(0.42 * t)), 4, 11);
    glow(c, '#f8b45e62', 0, 0, 66);
    c.save();
    const globe = new Path2D();
    globe.arc(0, 0, 46, 0, TAU);
    c.clip(globe);
    rect(c, gradient(c, -43, 0, 43, 0, mint, teal, navy), -47, -47, 94, 94);
    rect(c, rust, -47, 20, 94, 28);
    rect(c, gold, -47, -48, 94, 28);
    path(c, navy, 'M-47 -19 H47 M-47 20 H47', 2);
    const point = (j, i) => {
      const theta = ((i + (j % 2) * 0.5) * TAU) / 16 + t * 0.18;
      const lat = ((j - 4) * Math.PI) / 8;
      return [Math.sin(theta) * 46 * Math.cos(lat), Math.sin(lat) * 46, Math.cos(theta)];
    };
    for (let j = 0; j <= 8; j++) {
      for (let i = 0; i < 16; i++) {
        const [x, y, z] = point(j, i);
        if (z < 0) continue;
        const [nx, ny, nz] = point(j, i + 1);
        if (nz > 0) line(c, sand, 0.86, x, y, nx, ny);
        if (j < 8) {
          for (let k = -1; k <= 0; k++) {
            const [bx, by, bz] = point(j + 1, i + (j % 2) + k);
            if (bz > 0) line(c, sand, 0.9, x, y, bx, by);
          }
        }
        oval(c, cream, x, y, 1.5 + 0.5 * Math.cos(i + j * 3 - t * 4));
      }
    }
    c.restore();
    path(c, gold, globe, 1.3);
    for (let i = 0; i < 28; i++) oval(c, cream, 46 * Math.cos((i * TAU) / 28), 46 * Math.sin((i * TAU) / 28), 1.55);
    c.restore();
  }

  function downtown(c, cam, key, t) {
    cam.plane(c, cam.depth(428));
    rect(c, teal, -700, 417, 3600, 35);
    c.restore();
    const blocks = key === 'across' ? 57 : 46;
    for (let i = 0; i < blocks; i++) {
      const x = i * 47 - 465;
      const height = Math.round(28 + 73 * (0.5 + 0.5 * Math.sin(i * 32.3)));
      tower(c, cam, [x, 36 + (i % 3) * 11, 431 - height, [9, 6, 7, 8, 0][i % 5], 431], t);
    }
    if (key === 'across') {
      const east = houston.map(([x, w, y, m, base, style]) => [x + S.routeLength * cam.depth(base), w, y, m, base, style]);
      for (const block of dallas.concat(east).sort((a, b) => a[4] - b[4])) tower(c, cam, block, t);
      reunion(c, cam, t);
      return;
    }
    for (const block of key === 'dallas' ? dallas : houston) tower(c, cam, block, t);
    if (key === 'dallas') reunion(c, cam, t);
  }

  Object.assign(S, { downtown, tower, routeLength: 2840 });
})();
