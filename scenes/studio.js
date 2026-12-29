// Classic scripts keep the show playable over file://. All artwork uses a 1200 × 675 viewfinder.
(() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const ink = {
    dark: '#102d40',
    navy: '#183748',
    night: '#0f293c',
    blue: '#25556a',
    teal: '#36757e',
    mint: '#5d9996',
    sage: '#9bc1ae',
    sand: '#f6d9a5',
    cream: '#ffebc2',
    gold: '#e8a642',
    rust: '#d75b36',
    brick: '#a63f2c'
  };
  const mix = (a, b, f) => a + (b - a) * f;
  const clamp = x => Math.max(0, Math.min(1, x));
  const fract = n => n - Math.floor(n);
  const ease = f => f * f * (3 - 2 * f);
  const ramp = (a, b, f) => ease(clamp((f - a) / (b - a)));

  // A point is specified by its projection in the opening composition and inverse distance d.
  // Feet on the ground share a horizon. Raising the camera, trucking it sideways and moving
  // forward all act on that same distance, including the tops of verticals and their shadows.
  class Camera {
    constructor(horizon, unit, { dolly = 0, truck = 0, rise = 0, pan = 0, tilt = 0 } = {}) {
      Object.assign(this, { horizon, unit, dolly, truck, rise, pan, tilt });
    }
    depth(y) {
      return (y - this.horizon) / this.unit;
    }
    scale(d) {
      return 1 / (1 - this.dolly * d);
    }
    point(x, y, d = this.depth(y)) {
      const k = this.scale(d);
      return [
        600 + this.pan + (x - 600 - this.truck * d) * k,
        this.horizon + this.tilt + (y - this.horizon + this.rise * d) * k
      ];
    }
    // A vertical plane at constant depth projects exactly by a single canvas transform.
    plane(c, d) {
      const k = this.scale(d);
      const [x, y] = this.point(0, 0, d);
      c.save();
      c.transform(k, 0, 0, k, x, y);
    }
    stand(c, x, y, size = 1, d = this.depth(y)) {
      this.plane(c, d);
      c.translate(x, y);
      c.scale(size, size);
    }
    ground(points) {
      return points.map(p => this.point(...p));
    }
  }

  function rect(c, color, x, y, width, height) {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  }
  function oval(c, color, x, y, rx, ry = rx, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, TAU);
    c.fill();
  }
  function path(c, color, shape, width = 0) {
    const p = typeof shape === 'string' ? new Path2D(shape) : shape;
    if (width) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(p);
    } else {
      c.fillStyle = color;
      c.fill(p);
    }
  }
  function chain(points) {
    const p = new Path2D();
    p.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) p.lineTo(...points[i]);
    return p;
  }
  function poly(c, color, points, width) {
    path(c, color, chain(points), width);
  }
  function line(c, color, width, x1, y1, x2, y2) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = width;
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }
  function gradient(c, x1, y1, x2, y2, ...stops) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    return g;
  }
  function glow(c, color, x, y, radius) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    rect(c, g, x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function star(c, color, x, y, radius, count = 4, inner = 0.21, angle = -Math.PI / 2) {
    const p = new Path2D();
    for (let i = 0; i < 2 * count; i++) {
      const a = angle + (Math.PI * i) / count;
      const r = radius * (i % 2 ? inner : 1);
      p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    path(c, color, p);
  }

  // Sample a curve in the opening view, then reproject each sample. This keeps bends
  // in roads, banks, railings and their moving traffic registered during a dolly.
  function cubic([a, b, c, d], u) {
    const v = 1 - u;
    return a.map((n, i) => v * v * v * n + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]);
  }
  function samples(count, fn) {
    return Array.from({ length: count + 1 }, (_, i) => fn(i / count));
  }

  // Reuse small pieces of painted detail (e.g. window grids) instead of issuing thousands
  // of tiny strokes each frame. Keys describe fixed designs, never animation positions.
  const prints = new Map();
  function stamp(key, w, h, draw, density = 2) {
    if (!prints.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(w * density);
      canvas.height = Math.ceil(h * density);
      const c = canvas.getContext('2d');
      c.scale(density, density);
      draw(c);
      prints.set(key, canvas);
    }
    return prints.get(key);
  }

  function grain(c) {
    // Fixed paper tooth, independent of the scene clock. A small repeating screen keeps
    // this inexpensive and avoids a frame readback (the local JPEGs are opaque origins).
    const tile = stamp(
      'paper',
      288,
      288,
      ctx => {
        let seed = 319;
        const data = ctx.createImageData(288, 288);
        for (let i = 0; i < data.data.length; i += 4) {
          seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
          const light = seed >>> 31;
          data.data[i] = light ? 255 : 8;
          data.data[i + 1] = light ? 223 : 25;
          data.data[i + 2] = light ? 174 : 39;
          data.data[i + 3] = 1 + ((seed >>> 23) % 12);
        }
        ctx.putImageData(data, 0, 0);
      },
      1
    );
    c.save();
    c.scale(0.68, 0.68);
    rect(c, c.createPattern(tile, 'repeat'), 0, 0, 1765, 993);
    c.restore();
  }

  const scenes = Object.create(null);
  function render(c, key, time, duration) {
    const t = Math.max(0, time);
    // Some velocity at the entrance and exit makes the camera feel in flight across cuts.
    const p = clamp(t / duration);
    const travel = mix(p, ease(p), 0.48);
    c.save();
    c.globalAlpha = 1;
    c.setTransform(c.canvas.width / 1200, 0, 0, c.canvas.height / 675, 0, 0);
    scenes[key](c, t, travel);
    grain(c);
    c.restore();
  }

  window.TexasScenes = {
    Camera,
    ink,
    TAU,
    mix,
    clamp,
    fract,
    ease,
    ramp,
    rect,
    oval,
    path,
    chain,
    poly,
    line,
    gradient,
    glow,
    star,
    cubic,
    samples,
    stamp,
    scenes,
    render
  };
})();
