(() => {
  'use strict';
  const S = window.TexasScenes;
  const { ink, mix, fract, ramp, samples, rect, line, oval, poly, path, gradient, glow, star } = S;
  const { navy, dark, teal, mint, cream, sand, gold, rust, brick } = ink;

  // A turned surface with its axis in world space. Livery, corrugations and seams use
  // the exact same rings as the skin. The moving highlight follows the camera azimuth.
  function lathe(c, cam, x, d, lift, metal) {
    const azimuth = Math.atan((600 + cam.truck * d - x) / 1020);
    const axis = y => cam.point(x, y - lift, d);
    function v(angle, r, y) {
      const k = 1 / (1 - (r * Math.cos(angle)) / 1020);
      return cam.point(600 + (x - 600 + r * Math.sin(angle)) * k, cam.horizon + (y - lift - cam.horizon) * k, d * k);
    }
    function rim(y, r, a = -1.56 + azimuth, b = 1.56 + azimuth) {
      return samples(14, u => v(mix(a, b, u), r, y));
    }
    function section(y, r, end, bottom, fill, a, b) {
      const [cx, cy] = axis(y);
      const width = cam.scale(d) * Math.max(r, bottom) * 0.97;
      const paint = fill || gradient(c, cx - width, cy, cx + width, cy, ...metal);
      poly(c, paint, rim(y, r, a, b).concat(rim(end, bottom, a, b).reverse()));
    }
    function seam(y, r, color = navy, width = 1) {
      poly(c, color, rim(y, r), width * cam.scale(d));
    }
    function stripe(a, b, y, end, r, color) {
      section(y, r, end, r, color, a, b);
    }
    function ribbing(start, end, r, count, color) {
      for (let i = 0; i < count; i++) {
        const a = mix(-1.43, 1.43, i / (count - 1));
        poly(c, color, [v(a, r, start), v(a, r, end)], 0.83);
      }
    }
    return { axis, v, rim, section, seam, stripe, ribbing };
  }

  function saturn(c, cam, d, lift) {
    const metal = ['#c37939', '#ecc27e', cream, '#fcdeaa', '#fff0c9'];
    const { section, seam, stripe, ribbing } = lathe(c, cam, 600, d, lift, metal);
    cam.stand(c, 600, -lift, 1, d);
    path(c, cream, 'M-2 88 V57 L0 53 L2 57 V88 L5 94 H-5Z');
    rect(c, navy, -4, 89, 8, 8);
    for (let j = -1; j <= 1; j++) rect(c, sand, j * 3 - 0.5, 89, 1.2, 9);
    // Two outboard fairings sit behind the cylindrical first stage.
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      path(c, cream, 'M19 509 L23 462 L33 486 L46 496 V506Z');
      path(c, '#d69954', 'M21 506 L24 463 L28 506Z');
      path(c, navy, 'M13 515 H26 L22 503 H15Z');
      c.restore();
    }
    c.restore();
    section(97, 3, 108, 9);
    section(108, 9, 128, 10);
    stripe(-1.32, -0.33, 110, 121, 9, rust);
    stripe(0.32, 1.34, 110, 121, 9, rust);
    seam(108, 9, brick, 1.6);
    seam(128, 10, brick, 1.6);
    section(128, 10, 167, 16);
    section(167, 16, 229, 16);
    section(166, 16, 175, 16, navy);
    seam(181, 16, '#cf8746');
    seam(212, 16, '#ba753b');
    section(220, 16, 248, 25);
    section(221, 16, 230, 20, navy);
    section(228, 20, 246, 25, navy, -1.52, -0.63);
    section(228, 20, 246, 25, navy, 0.63, 1.52);
    section(246, 25, 507, 25);
    for (const y of [246, 259, 315, 345, 418]) seam(y, 25, y === 345 ? navy : '#ca8547');
    section(311, 25, 317, 25, navy);
    stripe(-1.54, -0.06, 315, 358, 25, dark);
    stripe(1.05, 1.52, 312, 359, 25, navy);
    stripe(-0.21, -0.17, 264, 299, 25, rust);
    for (let j = 0; j < 6; j++) seam(266 + 6 * j, 25, '#ffebc326', 0.8);
    ribbing(419, 445, 25, 24, '#b77437aa');
    section(445, 25, 508, 25, navy);
    stripe(-1.47, -0.55, 445, 507, 25, sand);
    stripe(0.1, 0.77, 445, 507, 25, cream);
    stripe(0.87, 1.29, 445, 507, 25, sand);
    stripe(0.057, 0.12, 297, 508, 25, sand);
    seam(507, 25, navy, 2);
    cam.stand(c, 600, -lift, 1, d);
    for (const x of [-20, 0, 20]) {
      poly(c, sand, [
        [x - 6, 511],
        [x, 476],
        [x + 7, 511]
      ]);
      poly(c, '#d9964b', [
        [x - 6, 511],
        [x, 476],
        [x, 511]
      ]);
      poly(c, navy, [
        [x - 5, 508],
        [x + 5, 508],
        [x + 7, 520],
        [x - 7, 520]
      ]);
      rect(c, rust, x - 7, 516, 14, 2);
    }
    c.restore();
  }

  function booster(c, cam, d, lift) {
    const metal = ['#bb6934', '#ffdc89', '#f6c054', '#e99538', '#b74629'];
    const { section, seam, stripe, ribbing } = lathe(c, cam, 700, d, lift, metal);
    cam.stand(c, 700, -lift, 1, d);
    path(c, rust, 'M-28 115 L-26 109 H26 L29 115 H20 V125 H-20 V115Z');
    path(c, sand, 'M-28 114 L-25 109 H-16 V111 H-24Z');
    path(c, brick, 'M-23 333 V274 L-18 263 H19 L24 275 V333 L18 341 H-18Z');
    c.restore();
    section(103, 17, 124, 18);
    section(124, 18, 339, 18);
    seam(103, 17, cream, 1.5);
    ribbing(104, 123, 17, 22, brick);
    stripe(-1.1, -0.78, 123, 338, 18, cream);
    stripe(-0.65, -0.53, 123, 330, 18, '#ffedb89c');
    stripe(0.48, 0.59, 123, 334, 18, '#f7bf50');
    stripe(0.93, 1.36, 123, 338, 18, rust);
    for (const y of [125, 168, 216, 226, 330, 340]) seam(y, 18, navy, 1.13);
    stripe(-0.16, 0.12, 270, 340, 18, brick);
    stripe(-0.09, -0.01, 263, 339, 18, sand);
    cam.stand(c, 700, -lift, 1, d);
    for (let j = -2; j <= 2; j++) {
      const x = j * 7;
      poly(c, navy, [
        [x - 2, 338],
        [x + 2, 338],
        [x + 3.5, 350],
        [x - 3.5, 350]
      ]);
      poly(c, rust, [
        [x - 1, 343],
        [x + 1, 343],
        [x + 2.5, 348],
        [x - 2.5, 348]
      ]);
    }
    c.restore();
  }

  function truss(c, left, right, n, color, width) {
    const interpolate = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
    for (let i = 0; i < n; i++) {
      const tl = interpolate(...left, i / n),
        tr = interpolate(...right, i / n);
      const bl = interpolate(...left, (i + 1) / n),
        br = interpolate(...right, (i + 1) / n);
      poly(c, color, [tl, tr], width);
      poly(c, color, [bl, interpolate(tl, tr, 0.46), br], width * 0.73);
    }
    poly(c, color, left, width * 1.38);
    poly(c, color, right, width * 1.38);
    poly(c, color, [left[1], right[1]], width);
  }

  function gantry(c, cam, coast, t) {
    const base = coast ? 499 : 534;
    const top = coast ? 82 : 179;
    const x = coast ? 811 : 508;
    const side = coast ? -1 : 1;
    const d = cam.depth(base);
    const k = cam.scale(d);
    // The two rear legs are half a tower-width back. With a steep upward camera
    // move, making the base too deep would tilt the top beam through the rocket.
    const rear = d / (1 + 34 / 1020);
    const back = (offset, y) => cam.point(x + offset, y + 7, rear);
    const front = (offset, y) => cam.point(x + offset, y, d);
    const leg = (project, offset, dy = 0) => [project(offset, top + dy), project(offset, base - 49)];
    const inner = leg(front, 0);
    const left = leg(back, -34, 4);
    const right = leg(back, 34, 5);
    truss(c, leg(back, -24, 5), leg(back, 23, 5), 13, '#873827', 1.44 * k);
    truss(c, left, inner, coast ? 16 : 11, coast ? gold : brick, 2.87 * k);
    truss(c, inner, right, coast ? 16 : 11, coast ? rust : '#eb9741', 2.95 * k);
    poly(c, rust, inner, 4.6 * k);
    for (const s of [-1, 1]) {
      const a = back(34 * s, base - 49),
        b = front(0, base - 49);
      const e = back((coast ? 61 : 79) * s, base),
        f = front(s * 14, base);
      truss(c, [a, e], [b, f], 2, s === side ? rust : brick, 3 * k);
    }
    for (const y of [top, top + 97, base - 47]) {
      poly(c, navy, [back(-37, y + 4), front(0, y), back(37, y + 4)], 7 * k);
      poly(c, rust, [back(-37, y + 4), front(0, y), back(37, y + 4)], 4 * k);
    }
    const [tx, ty] = front(0, top);
    const beacon = ty - (coast ? 27 : 49) * k;
    line(c, sand, 1.25 * k, tx, ty, tx, beacon);
    glow(c, '#ff90667a', tx, beacon, (5 + 3 * Math.sin(t * 4)) * k);
    oval(c, rust, tx, beacon, 2.1 * k);
    const start = coast ? 173 : 161;
    const x1 = coast ? x - 45 : x - 39;
    const x2 = coast ? x : x + 73;
    const tip = cam.point(x2, start - 4, rear);
    truss(c, [front(x1 - x, start), tip], [front(x1 - x, start + 13), cam.point(x2, start + 5, rear)], 7, rust, 1.8 * k);
    poly(c, gold, [front(x1 - x, start), tip], 2 * k);
    if (!coast) {
      poly(c, gold, [front(-42, 184), front(0, 172)], 9 * k);
      truss(c, [front(-14, 171), back(-34, 184)], [front(0, 171), front(0, 179)], 2, rust, 2 * k);
      poly(c, brick, [front(0, 150), tip], 1.3 * k);
    }
  }

  // Swing the service bridges about their hinges in plan, so depth increases while
  // their projected length shortens. The arm in front of the booster has its own pass.
  const catchHeight = 174;
  const catchReach = 145;
  const cradle = {
    // Pin the underside of the fins (y=115) to the top rail as it takes the load.
    lift: 115 - (catchHeight - 6 - (6 * (781 - 700)) / catchReach),
    depth: cam => cam.depth(499) / (1 + 34 / 1020)
  };
  function arms(c, cam, coast, open, rear = false) {
    const x = coast ? 781 : 538;
    const pivot = coast ? cradle.depth(cam) : cam.depth(534) / (1 + 34 / 1020);
    const angle = open * 1.42 * (rear ? -1 : 1);
    const sign = coast ? -1 : 1;
    const heights = coast ? [catchHeight, 269] : [226, 260, 330, 361];
    for (const [j, y] of heights.entries()) {
      if (rear && j) break;
      const reach = coast ? (j ? 52 : catchReach) : 43;
      const span = (u, h) => {
        const k = 1 / (1 - (u * Math.sin(angle) * reach - (rear ? 27 : 0)) / 960);
        return cam.point(
          600 + (x - 600 + sign * reach * Math.cos(angle) * u) * k,
          cam.horizon + (y + h - 6 * u - cam.horizon) * k,
          pivot * k
        );
      };
      const height = coast && j === 0 ? 25 : 12;
      truss(
        c,
        [span(0, 0), span(1, 0)],
        [span(0, height), span(1, height)],
        Math.ceil(reach / 19),
        rear ? brick : rust,
        height * 0.11
      );
      poly(c, navy, [span(0.16, 1), span(0.6, 2)], height * 0.15);
      poly(c, rust, [span(0, height + 16), span(0.38, height)], 2.25);
      if (j === 0) {
        poly(c, rear ? brick : gold, [span(0, -6), span(1, -6)], 1.6);
        if (coast) {
          for (let i = 0; i < 16; i++) poly(c, brick, [span(i / 15, 0), span(i / 15, -6)], 1.1);
        }
      }
    }
  }

  function plume(c, cam, x, d, nozzleY, floor, heat, t) {
    if (heat <= 0) return;
    c.save();
    c.globalAlpha = ramp(0, 0.25, heat);
    const [px, py] = cam.point(x, nozzleY, d);
    const [bx, by] = cam.point(x, floor, d);
    const length = Math.min(by - py, 940);
    const scale = cam.scale(d);
    glow(c, '#ffb94589', px, py + 54 * scale, 121 * scale * heat);
    const h = length * heat;
    const colors = [rust, '#ed8035', '#ffb847', cream, '#fffae2'];
    // A continuous jet starts inside each nozzle. The scalloped boundary between
    // inks travels down the plume, independent of the length of the visible exhaust.
    for (let j = 0; j < colors.length; j++) {
      const width = scale * (x === 600 ? 23 : 18);
      const w = width * heat * (1 - j * 0.102);
      const expansion = (0.112 + 0.019 * Math.sin(t * 9 + j)) * Math.min(h, 265);
      const lower = (w * 1.24 + expansion) * (1.03 - j * 0.13);
      const offset = j === 0 ? -2 : Math.min(h * 0.36, (4 + j * 3.3 + Math.sin(t * 16 + j) * 2) * scale);
      const tongue = new Path2D();
      tongue.moveTo(px - w, py + offset);
      tongue.bezierCurveTo(px - w * 1.12, py + h * 0.21, px - lower * 0.81, py + h * 0.61, bx - lower, py + h);
      tongue.lineTo(bx + lower, py + h);
      tongue.bezierCurveTo(px + lower * 0.81, py + h * 0.62, px + w * 1.12, py + h * 0.21, px + w, py + offset);
      for (let i = 0; i < 7; i++) {
        const notch = j < 2 ? 0 : (i % 2) * Math.min(h * 0.41, 55 * scale) * (1 + 0.21 * Math.sin(t * 14 + i + j));
        tongue.lineTo(px + w * (1 - i / 3), py + offset + notch);
      }
      path(c, colors[j], tongue);
    }
    const engines = x === 600 ? [-20, 0, 20] : [-14, -7, 0, 7, 14];
    for (const [i, engine] of engines.entries()) {
      const center = px + engine * scale;
      const w = scale * (x === 600 ? 5.5 : 3.3) * heat;
      const tip = py + Math.min(h * 0.75, (48 + 10 * Math.sin(t * 18 + i)) * scale);
      poly(c, cream, [
        [center - w, py - 2],
        [center + w, py - 2],
        [mix(center, px, 0.22), tip]
      ]);
      if (x === 600) {
        const core = (tip - py) * 1.57;
        const sway = 2.2 * Math.sin(t * 14 + i);
        const axis = center + sway;
        poly(c, i === 1 ? gold : '#e27339', [
          [center, py + 4],
          [axis + w, py + core * 0.43],
          [axis - w * 0.3, py + core],
          [axis - w, py + core * 0.58]
        ]);
        poly(c, sand, [
          [center, py + 6],
          [axis + 2, py + core * 0.38],
          [axis, py + core * 0.71]
        ]);
      }
    }
    for (let j = 0; j < 19; j++) {
      const p = fract(j * 0.617 + t * 1.63);
      const sign = j % 2 ? 1 : -1;
      const y = py + p * length * heat;
      const x0 = px + scale * (16 + p * 37) * sign;
      poly(c, j % 3 ? gold : cream, [
        [x0, y],
        [x0 + sign * 1.4, y + 16],
        [x0 + sign * (5 + 4 * p), y + 28]
      ]);
    }
    c.restore();
  }

  // Steam spreads away from the foot of the launch mount. The brightest lobes
  // are closest to the jet; the curled edge of each puff is picked out in ink.
  function cloud(c, cam, x, d, floor, t, strength, span) {
    if (strength <= 0) return;
    cam.stand(c, x, floor, 1, d);
    for (let layer = 0; layer < 4; layer++) {
      for (let j = 0; j < 32; j++) {
        const f = fract(j * 0.618 + t * (0.28 - 0.064 * layer));
        const sign = j % 2 ? -1 : 1;
        const dx = f * span * strength * sign * (1 - layer * 0.135);
        const h = 0.5 + 0.5 * Math.cos(j * 7 - t * 1.5);
        const y = -Math.sin(f * Math.PI) * (9 + 20 * h) * strength;
        const r = (13 + 26 * f + 10 * h) * strength * (1 - layer * 0.146) * Math.sin(Math.PI * f) ** 0.47;
        oval(c, [brick, rust, '#e7873c', gold][layer], dx, y, r * 1.5, r);
        oval(c, [rust, '#e78339', gold, cream][layer], dx - sign * 4, y - r * 0.16, r * 1.35, r * 0.79);
      }
    }
    oval(c, cream, 0, 0, 38 * strength, 22 * strength);
    c.restore();
  }

  // The film's billowing banks have two sources. Low rolling dust stays at pad
  // level; high steam follows the widening exhaust, each row behind the next.
  // Keep the scalloped silhouette and cool blue shadows of the launch print.
  function contrails(c, cam, d, lift, p, t, heat) {
    if (heat <= 0) return;
    const altitude = ramp(48, 340, lift);
    const spread = heat * (124 + 600 * ramp(0.066, 0.62, p));
    const layers = [navy, teal, mint, gold, sand, cream, gold, '#d8773a', rust, brick];
    for (const side of [-1, 1]) {
      for (const [layer, color] of layers.entries()) {
        const z = d * (0.81 + 0.019 * layer);
        const [cx, base] = cam.point(600, 535, z);
        const height = heat * (116 + 67 * altitude + 25 * ramp(0.085, 0.36, p));
        const steam = Math.max(0, base - 651) * (0.76 + z * 0.46);
        const row = [];
        const lobes = [];
        for (let i = 0; i <= 19; i++) {
          const n = i / 19;
          const phase = n * (10.6 + side) - t * (1.42 + 0.2 * (layer % 3)) + layer * 0.72 + side;
          const travel = n + (0.015 + 0.012 * n) * Math.sin(phase);
          const outward = spread * travel;
          const rise = Math.sin(Math.PI * n * (0.76 + 0.057 * side + 0.024 * Math.cos(layer))) ** 1.61;
          const pulse = Math.cos(3 * phase + 2 * layer);
          const radius = heat * (11 + (16 + 17 * n + 8 * pulse) * Math.min(1, spread / 356));
          const x = cx + side * outward;
          const y =
            base -
            steam +
            heat * (20 + layer * 18 - 16 * Math.sin(phase)) -
            rise * height * (1 - 0.014 * layer) -
            heat * n * 19 * pulse +
            24 * altitude;
          lobes.push([x, y, radius]);
          row.push([x, y]);
        }
        const bottom = base - steam + heat * (32 + layer * 19) + 24 * altitude;
        poly(
          c,
          color,
          row.concat([
            [row.at(-1)[0], bottom],
            [cx, bottom]
          ])
        );
        for (const [i, [x, y, r]] of lobes.entries()) {
          oval(c, color, x, y, r * 1.27, r);
          if (i % 3 === layer % 3 && layer > 0) {
            oval(c, color, x + 0.68 * r * side, y - r * 0.66, r * 0.54, r * 0.49);
            oval(c, '#ffdfa027', x + 0.56 * r * side, y - r * 0.8, r * 0.32, r * 0.25);
          }
        }
      }
      // The small stars and tapered tails leave the plume on distinct arcs.
      for (let j = 0; j < 4; j++) {
        const a = fract(t * 0.35 + j * 0.284);
        const [x, y] = cam.point(600, 531 - lift, d);
        const speed = (276 + 56 * j) * side;
        const at = f => [x + f * speed, y + 132 - (270 + 68 * j) * f + f * f * 171];
        c.save();
        c.globalAlpha = altitude * Math.sin(a * Math.PI);
        const tail = samples(20, u => at(a * (0.35 + 0.65 * u)));
        const tip = tail.at(-1);
        const color = j % 2 ? gold : cream;
        poly(c, color, tail.concat([[tip[0], tip[1] + 4], at(a * 0.56)]));
        star(c, color, ...tip, 9 + j * 1.4, 4, 0.22, a);
        c.restore();
      }
    }
  }

  Object.assign(S, { saturn, booster, gantry, arms, cradle, plume, cloud, contrails });
})();
