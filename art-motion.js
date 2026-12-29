(() => {
  'use strict';

  const studio = window.TexasScenes;
  const inks = ['#fff4cd', '#ffc456', '#ff8562', '#93d7ce'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  let paused = false;

  function star(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const r = i % 2 ? radius * 0.18 : radius;
      ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  function bloom(ctx, x, y, phase) {
    const opacity = Math.sin(Math.PI * phase);
    ctx.globalAlpha = opacity;
    star(ctx, x, y, opacity * 10, inks[0]);
    const count = 24;
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      const radius = 39 * (1 - (1 - phase) ** 3) * (i % 2 ? 0.72 : 1);
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const drop = phase ** 2 * 10;
      const length = radius * (1 - phase) * 0.55;
      ctx.strokeStyle = inks[i % inks.length];
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x + dx * (radius - length), y + dy * (radius - length) + drop);
      ctx.lineTo(x + dx * radius, y + dy * radius + drop);
      ctx.stroke();
      star(ctx, x + dx * radius, y + dy * radius + drop, 1.5, inks[0]);
    }
  }

  const turn = Math.PI * 2;
  function stroke(c, path, color, width, alpha = 1) {
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }

  // The player supplies normalized clock progress. A direct seek and a live
  // arrival at the same point always put the camera in the same place.
  const citySpace = {};
  function measureCitySpace() {
    for (const [stage, selector] of [['clock', '#clock-subtitle'], ['midnight', '.midnight-city']]) {
      const text = document.querySelector(selector);
      const bottom = text.getBoundingClientRect().bottom;
      citySpace[stage] = Math.max(0.1, 1 - bottom / innerHeight);
    }
  }
  const textSize = new ResizeObserver(measureCitySpace);
  textSize.observe(document.getElementById('clock-subtitle'));
  textSize.observe(document.querySelector('.midnight-city'));
  window.addEventListener('resize', measureCitySpace);
  measureCitySpace();
  function drawCity(c, t, stage, progress, still) {
    if (!studio?.clock) return;
    const midnight = stage === 'midnight';
    if (midnight) progress = 0.5 - 0.5 * Math.cos(t * 0.128);
    c.save();
    c.scale(1 / 3, 1 / 3);
    studio.clock(c, t, still ? 0 : studio.clamp(progress), midnight, citySpace[stage]);
    c.restore();
  }

  function crest(c,t) {
    c.save();
    c.translate(200,45);
    for (let i=0;i<60;i++) {
      const n = i%5 === 0;
      c.fillStyle = n ? inks[1] : inks[3];
      c.globalAlpha = .28 + .72 * ((60+i-t%60)%60 < 5 || n);
      c.fillRect(-.32,-14,.64,n ? 3 : 1.35);
      c.rotate(turn/60);
    }
    c.beginPath();
    for (let i=0;i<10;i++) {
      const a = i*Math.PI/5 - Math.PI/2;
      const r = (i%2 ? 4 : 9) * (1+.08*Math.cos(t*turn));
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.globalAlpha = 1;
    c.fillStyle = inks[1];
    c.fill();
    c.restore();
  }

  function volley(c,t,side,high) {
    const phase = t%3;
    const x = side ? 349 : 51;
    const y = high ? 48 : 82;
    if (phase<.85) {
      const p = 1-(1-phase/.85)**2;
      const dx = side ? -25 : 25;
      const px = x+dx*(1-p);
      const py = 208+(y-208)*p;
      stroke(c,`M${px} ${py} l${dx*.16} ${20*(1-p)}`,inks[1],.6,.85);
      star(c,px,py,1.9,inks[0]);
    } else if (phase<2.5) bloom(c,x,y,(phase-.85)/1.65);
  }

  function countdown(c,rem) {
    const t = 10-rem;
    const p = t%1;
    const intensity = t/10;
    c.save();
    c.translate(200,101);
    for (let i=0;i<60;i++) {
      c.rotate(turn/60);
      const big = i%6===5;
      const len = big ? 8 : 3;
      c.fillStyle = inks[big ? 1 : 3];
      c.globalAlpha = i<rem*6 ? .88 : .14;
      c.fillRect(-.55,-67,.99,len);
      const d = (p + (i%3)*.11)%1;
      c.globalAlpha = (1-d)*(.44+intensity*.56);
      c.fillStyle = inks[i%4];
      const y = -70-(50+intensity*91)*(1-(1-d)**2);
      c.fillRect(-.52,y,1.04,4+14*(1-d));
      if (big) star(c,0,y,2.7,inks[0]);
    }
    c.restore();
    volley(c,t*1.4,false,true);
    volley(c,t*1.4+(rem>4?1.5:0),true,true);
    for (let i=0;i<2;i++) {
      const x = i ? 326 : 74;
      const rise = 146*(1-p)**3;
      for (let j=0;j<14;j++) {
        const d = (p+j*.055)%1;
        c.globalAlpha = (1-d)*.9;
        const spread = (i?1:-1)*(j%2?1:-1)*(15+j*2);
        star(c,x+spread*d,48+rise+60*d*d,2.6*(1-d),inks[j%4]);
      }
    }
    if (rem<5) {
      for (let i=0;i<2;i++) bloom(c, i?365:35,144,p);
    }
  }

  function release(c,t) {
    for (let i=0;i<6;i++) {
      const p = (t+i*.52)%3;
      if (p<1.65) bloom(c,[60,331,30,363,97,297][i],[48,94,132,42,123,53][i],p/1.65);
    }
    for (let i=0;i<180;i++) {
      const age = (t+i*.197)%5;
      const x = (i*137.5+12*Math.sin(age*2+i)+400)%400;
      const y = age*45+age*age*2-15;
      c.save();
      c.translate(x,y);
      c.rotate(i+age*3);
      c.globalAlpha = x>95 && x<305 ? .21 : .93;
      c.fillStyle=inks[i%4];
      c.fillRect(-.65,-1.8,1.3*Math.cos(age*5+i),3.6);
      c.restore();
    }
  }

  // The show clock drives these cues, including seeks into the last ten seconds.
  window.drawShowArt = (c, w, h, stage, rem, clockProgress = 0) => {
    if (!['clock','finale','midnight'].includes(stage)) return;
    const still = reduced.matches;
    const t = still ? 0 : -rem;
    c.save();
    c.scale(w/400,h/225);
    if (stage !== 'finale') drawCity(c, t, stage, clockProgress, still);
    if (stage==='clock') {
      crest(c,t);
      if (!still) {
        const pace = rem<19 ? 1.32 : rem<61 ? .84 : .42;
        volley(c,3000+(t*pace)%3, false,true);
        volley(c,3001.5+(t*pace)%3,true,true);
      }
    } else if (!still && stage==='finale') countdown(c,rem);
    else if (!still) release(c,t);
    c.restore();
  };

  // The tall flutes narrow slightly at the rim. The projected shoulder of
  // each ellipse, plus half the outline, sets the closest possible approach.
  const bowlX = 12.5, bowlY = 46, outline = 1.25;
  const lipY = -30, lipDepth = 1.35;
  const lipAngle = Math.asin(-lipY / bowlY);
  const lipX = bowlX * Math.cos(lipAngle);
  const bowl = new Path2D();
  bowl.ellipse(0, 0, bowlX, bowlY, 0, Math.PI + lipAngle, Math.PI, true);
  bowl.ellipse(0, 0, bowlX, 34, 0, Math.PI, 0, true);
  bowl.ellipse(0, 0, bowlX, bowlY, 0, 0, -lipAngle, true);
  bowl.ellipse(0, lipY, lipX, lipDepth, 0, 0, Math.PI, true);
  bowl.closePath();

  function champagne(c, t, side, slosh) {
    // The liquid stays level as the glass tilts, with a small ripple at impact.
    c.rotate(slosh);
    const amber = c.createLinearGradient(0, -11, 0, 34);
    amber.addColorStop(0, '#ffd46b');
    amber.addColorStop(.55, '#eaa535');
    amber.addColorStop(1, '#be512d');
    c.fillStyle = amber;
    c.fillRect(-20, -10, 40, 46);
    c.beginPath();
    c.ellipse(-10 * Math.tan(slosh), -10, bowlX, 1.3, 0, 0, turn);
    c.fillStyle = '#ffe696';
    c.fill();
    for (let i = 0; i < 29; i++) {
      const p = (i * .618 + (side + 1) * .068 + t * (.22 + i % 4 * .08)) % 1;
      const x = (3 + 5 * p) * Math.sin(i * i + side) + .6 * Math.sin(t * 4 + i);
      c.globalAlpha = .85 * Math.sin(p * Math.PI);
      c.fillStyle = inks[0];
      c.beginPath();
      c.arc(x, 30 - p * 40, .24 + i % 4 * .115, 0, turn);
      c.fill();
    }
  }

  function drawFlute(c, angle, side, t, ripple) {
    c.save();
    c.rotate(angle);
    // A flared stem and a shallow elliptical foot.
    c.beginPath();
    c.ellipse(0, 66, 14, 2.2, 0, 0, turn);
    c.fillStyle = 'rgba(147,215,206,.25)';
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = inks[0];
    c.stroke();
    c.fillStyle = inks[0];
    c.fill(new Path2D('M-3 33 Q-1 35 -1 39 L-1 60 Q-1 65 -8 66 L8 66 Q1 65 1 60 L1 39 Q1 35 3 33Z'));

    c.save();
    c.clip(bowl);
    const glass = c.createLinearGradient(-bowlX, 0, bowlX, 0);
    glass.addColorStop(0, 'rgba(147,215,206,.47)');
    glass.addColorStop(.32, 'rgba(109,186,186,.13)');
    glass.addColorStop(.76, 'rgba(109,186,186,.05)');
    glass.addColorStop(1, 'rgba(164,221,207,.38)');
    c.fillStyle = glass;
    c.fillRect(-13, -32, 26, 67);
    champagne(c, t, side, -angle + side * ripple);
    c.restore();

    c.lineWidth = outline;
    c.lineJoin = 'round';
    c.stroke(bowl);
    c.beginPath();
    c.ellipse(0, lipY, lipX, lipDepth, 0, 0, turn);
    c.lineWidth = .85;
    c.stroke();
    c.lineCap = 'round';
    stroke(c, 'M-8 -24 Q-10 -15 -10 -7 M-10 2 Q-10 16 -6 23', inks[0], 1.3, .85);
    stroke(c, 'M9 -17 Q11 -3 9 12', inks[0], .65, .7);
    stroke(c, 'M-4 28 Q0 34 4 28', inks[0], .65, .74);
    c.globalAlpha = .8 + .2 * Math.sin(3 * t + side);
    star(c, -8, -24, 2.1, inks[0]);
    c.restore();
  }

  function toast(c, t, still) {
    const cue = showSchedule.toast;
    const sinceTap = still ? 0 : t - (cue.start - cue.contact);
    const lift = still ? 1 : .5 - .5 * Math.cos(Math.PI * Math.min(1, t / 4.5));
    const swing = Math.max(0, Math.min(1, 1 + sinceTap / 1.4)) ** 2;
    // Stay tangent for two or three frames, then settle after a soft rebound.
    const rebound = Math.max(0, sinceTap - .045);
    const settle = 1 - Math.exp(-2.8 * rebound) * Math.cos(3 * rebound);
    const gap = (25 - 6 * lift) * (1 - swing) + 15 * settle;
    const tilt = .045 + .055 * lift + .1 * swing - .13 * settle;
    const y = 106 - 7 * lift - 3 * swing + 5 * settle;
    const reach = Math.hypot(bowlX * Math.cos(tilt), bowlY * Math.sin(tilt));
    const ripple = .14 * Math.exp(-3 * rebound) * Math.sin(18 * rebound);
    for (const side of [-1, 1]) {
      c.save();
      const sway = side * Math.sin(1.7 * t) * gap * .085;
      c.translate(200 + side * (reach + outline / 2 + gap), y + sway);
      drawFlute(c, -side * tilt, side, t, ripple);
      c.restore();
    }
    if (sinceTap >= 0 && sinceTap < .55) {
      const contactY = y + (bowlX ** 2 - bowlY ** 2) * Math.sin(tilt) * Math.cos(tilt) / reach;
      c.save();
      c.globalAlpha = 1 - sinceTap / .55;
      star(c, 200, contactY, 8 + 13 * sinceTap, inks[1]);
      star(c, 200, contactY, 5 + 8 * sinceTap, inks[0]);
      c.restore();
    }
    c.save();
    for (let i = 0; i < 2; i++) bloom(c, i ? 313 : 87, i ? 121 : 99, (t * .38 + i * .5) % 1);
    c.restore();
  }

  const toastCanvas = document.getElementById('toast-art');
  const film = document.getElementById('film-art');
  const video = document.getElementById('motion-video');
  const films = ['liftoff', 'across'];
  let lastFilm;
  function drawFilm(idx, time, still) {
    const stock = customAssets.videos[idx] === `assets/video${idx + 1}.mp4`;
    const key = films[idx];
    // Retain the player's seek/pause transport and supplied media as a fallback.
    // The visible film is fully drawn in code. It never samples the underlying video.
    const useVideo = still || !stock || !studio?.scenes[key];
    if (film.hidden !== useVideo) film.hidden = useVideo;
    const opacity = useVideo ? '' : '0';
    if (video.style.opacity !== opacity) video.style.opacity = opacity;
    if (useVideo || (lastFilm?.key === key && lastFilm.time === time)) return;
    studio.render(film.getContext('2d'), key, time, 10);
    lastFilm = { key, time };
  }

  window.drawInsert = (stage, idx, time, still) => {
    if (stage === 'motion') return drawFilm(idx, time, still);
    if (stage === 'editorial' && !toastCanvas.hidden) {
      const c = toastCanvas.getContext('2d');
      c.setTransform(toastCanvas.width/400,0,0,toastCanvas.height/225,0,0);
      c.clearRect(0,0,400,225);
      return toast(c, still ? 0 : time, still);
    }
    if (active && !still && active.stage.id === 'stage-' + stage) paint(active, time);
  };

  function paint(item, elapsed) {
    const t = Math.max(0, elapsed || 0);
    const duration = window.printDuration || 18;
    if (item.lastTime === t && item.lastDuration === duration && !item.dirty) return;
    const { ctx, key } = item;
    item.lastTime = t;
    item.lastDuration = duration;
    item.dirty = false;
    if (key) studio.render(ctx, key, t, duration);
    else if (item.bursts.length) ctx.clearRect(0, 0, 400, 225);
    ctx.save();
    item.bursts = item.bursts.filter(({ x, y, time }) => {
      const phase = (t - time) / 1.15;
      if (phase >= 1 || phase < 0) return false;
      bloom(ctx, x, y, phase);
      return true;
    });
    ctx.restore();
  }

  function celebrate(item, event) {
    if (item !== active || paused) return;
    if (!reduced.matches) {
      const rect = item.button.getBoundingClientRect();
      const pointer = event.detail > 0;
      const x = pointer ? (event.clientX - rect.left) * 400 / rect.width : 200;
      const y = pointer ? (event.clientY - rect.top) * 225 / rect.height : 55;
      item.bursts.push({ x, y, time: item.lastTime });
      if (item.bursts.length > 5) item.bursts.shift();
      item.dirty = true;
    }
    item.button.dispatchEvent(new CustomEvent('art-celebrate', { bubbles: true }));
  }

  function attach(name) {
    const stage = document.getElementById('stage-' + name);
    const img = document.getElementById(name + '-custom-img');
    const button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    button.setAttribute('aria-label', 'Celebrate with fireworks');
    button.setAttribute('aria-keyshortcuts', 'Space');
    button.style.cssText = 'position:absolute;z-index:2;padding:0;border:0;background:transparent;cursor:pointer;outline-offset:-4px;overflow:hidden';
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:none;position:absolute;z-index:1;pointer-events:none';
    canvas.setAttribute('aria-hidden', 'true');
    img.parentElement.append(canvas);
    img.parentElement.append(button);
    const item = { stage, img, button, canvas, ctx: canvas.getContext('2d'), bursts: [] };
    button.addEventListener('click', event => celebrate(item, event));
    img.addEventListener('load', sync);
    img.addEventListener('error', sync);
    const observer = new MutationObserver(sync);
    for (const node of [stage, img.parentElement, img]) {
      observer.observe(node, { attributeFilter: ['class', 'src', 'hidden'] });
    }
    const resize = new ResizeObserver(sync);
    resize.observe(img);
    resize.observe(img.parentElement);
    return item;
  }

  function sync() {
    const previous = active;
    for (const item of items) {
      const { img } = item;
      if (img.closest('.hidden') || !img.complete || !img.naturalWidth) {
        item.canvas.style.display = 'none';
        img.style.opacity = '';
        item.button.hidden = true;
      }
    }
    // Keep the outgoing canvas intact during the existing stage crossfade.
    active = document.hidden ? null : items.find(({ stage, img }) =>
      stage.classList.contains('active') && !img.closest('.hidden') && img.complete && img.naturalWidth &&
      img.clientWidth && img.clientHeight);
    if (previous && previous !== active) previous.button.hidden = true;
    if (!active) return;

    const { img, button, canvas, ctx } = active;
    const scale = Math.min(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    const box = {
      left: img.offsetLeft + (img.clientWidth - width) / 2 + 'px',
      top: img.offsetTop + (img.clientHeight - height) / 2 + 'px',
      width: width + 'px', height: height + 'px'
    };
    Object.assign(button.style, box);
    Object.assign(canvas.style, box);
    button.hidden = paused;
    const density = Math.min(devicePixelRatio, 2400 / width);
    const source = img.getAttribute('src');
    const filename = /^assets\/([a-z]+)\.jpg$/.exec(source)?.[1];
    // A user-selected blob, a replacement PNG or a reduced-motion preference
    // always shows the supplied image, with its original contain framing.
    const stock = img.naturalWidth === 2688 && img.naturalHeight === 1512;
    const key = stock && studio?.scenes[filename] ? filename : '';
    const w = Math.round(width * density);
    const h = Math.round(height * density);
    const changed = active.source !== source || previous !== active || key !== active.key;
    if (changed || canvas.width !== w || canvas.height !== h) {
      active.source = source;
      active.key = key;
      if (changed) active.bursts = [];
      active.dirty = true;
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(w / 400, 0, 0, h / 225, 0, 0);
    }
    canvas.style.display = reduced.matches ? 'none' : 'block';
    img.style.opacity = active.key && !reduced.matches ? '0' : '';
    if (!reduced.matches) paint(active, window.printTime);
  }

  const items = ['landmark', 'editorial'].map(attach);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('show-pause', event => {
    paused = Boolean(event.detail);
    if (active) active.button.hidden = paused;
  });
  reduced.addEventListener('change', sync);
  window.addEventListener('keydown', event => {
    if (!active || event.code !== 'Space' || event.defaultPrevented ||
        event.altKey || event.metaKey || event.ctrlKey || event.target.isContentEditable ||
        event.target.closest?.('button,input,select,textarea,a,[role="button"],[role="slider"]')) return;
    event.preventDefault();
    if (!event.repeat) active.button.click();
  });
  sync();
})();
