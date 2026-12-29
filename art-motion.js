(() => {
  'use strict';

  // Positions measured on 400 × 225 proofs of the nine prints.
  const common = [[48,46], [280,40], [154,34], [352,43], [95,26], [228,56]];
  const skies = {
    austin: [[48,46], [280,40], [154,34], [352,43], [95,26], [256,86]],
    dallas: common,
    houston: common,
    sanantonio: common,
    midterms: [[48,46], [280,40], [156,22], [352,43], [104,31], [228,56]],
    artemis: [[48,46], [197,40], [352,178], [96,26], [238,80], [263,199]],
    spacecenter: [[48,46], [283,53], [120,71], [352,46], [95,26], [243,89]],
    starbase: [[48,46], [173,37], [115,71], [352,46], [95,26], [310,81]],
    worldcup: [[48,46], [280,40], [154,34], [352,43], [118,60], [228,56]]
  };
  const water = {
    houston: [[182,184], [208,190], [244,197], [186,204], [143,212], [265,209]],
    sanantonio: [[302,176], [316,182], [262,187], [241,201], [217,209], [159,216]],
    starbase: [[48,181], [100,179], [136,185], [63,192], [91,209], [25,215]]
  };
  const inks = ['#fff4cd', '#ffc456', '#ff8562', '#93d7ce'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  let frame;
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

  function bloom(ctx, x, y, phase, large) {
    const opacity = Math.sin(Math.PI * phase);
    ctx.globalAlpha = opacity;
    star(ctx, x, y, opacity * (large ? 10 : 5), inks[0]);
    const count = large ? 24 : 12;
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      const radius = (large ? 39 : 17) * (1 - (1 - phase) ** 3) * (i % 2 ? 0.72 : 1);
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const drop = large ? phase ** 2 * 10 : 0;
      const length = radius * (1 - phase) * 0.55;
      ctx.strokeStyle = inks[i % inks.length];
      ctx.lineWidth = large ? 0.75 : 0.4;
      ctx.beginPath();
      ctx.moveTo(x + dx * (radius - length), y + dy * (radius - length) + drop);
      ctx.lineTo(x + dx * radius, y + dy * radius + drop);
      ctx.stroke();
      star(ctx, x + dx * radius, y + dy * radius + drop, large ? 1.5 : 0.75, inks[0]);
    }
  }

  const turn = Math.PI * 2;
  function stroke(c, path, color, width, alpha = 1) {
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }

  // Move a clipped part of the original print in register with its static plate.
  function cutout(c, image, path, x, y, angle, dx = 0, dy = 0) {
    c.save();
    c.clip(new Path2D(path));
    c.translate(x + dx, y + dy);
    c.rotate(angle);
    c.drawImage(image, -x, -y, 400, 225);
    c.restore();
  }

  function ripple(c, image, mask, top, speed) {
    c.save();
    c.clip(new Path2D(mask));
    for (let y = top; y < 225; y += 1) {
      const d = Math.sin(y * .42 + speed) + .6 * Math.cos(y * .91 - speed);
      c.drawImage(image, 0, y * image.naturalHeight / 225, image.naturalWidth,
        image.naturalHeight / 225, 1.6 * d, y, 400, 1.1);
    }
    c.restore();
  }

  function chase(c, path, length, t, width = 1) {
    c.save();
    c.lineCap = 'round';
    c.setLineDash([length, 440]);
    c.lineDashOffset = -(t % 1) * (440 + length);
    stroke(c, path, inks[0], width, .88);
    c.restore();
  }

  function lights(c, path, t, spacing, radius) {
    c.save();
    c.lineCap = 'round';
    c.setLineDash([.01, spacing]);
    for (let i = 0; i < 4; i++) {
      c.lineDashOffset = -i * spacing / 4;
      stroke(c, path, inks[i % 2], radius * 2, .55 + .44 * Math.sin(t * 5 - i * 1.57));
    }
    c.restore();
  }

  function beams(c, points, t) {
    points.forEach(([x,y,slope], i) => {
      const end = x + slope + 36 * Math.sin(t * 1.45 + i * 2);
      const ink = c.createLinearGradient(x, y, end, y - 105);
      ink.addColorStop(0, '#ffdf8977');
      ink.addColorStop(1, '#ffedbd00');
      c.fillStyle = ink;
      c.fill(new Path2D(`M${x-1} ${y} L${end-14} ${y-105} h28 L${x+1} ${y}Z`));
    });
  }

  function ignition(c, x, y, t, scale) {
    c.save();
    c.translate(x,y);
    c.scale(scale,scale);
    for (let i = 0; i < 18; i++) {
      const p = (i / 18 + t * .62) % 1;
      const r = 2 + 9 * p;
      c.globalAlpha = .8 * (1 - p);
      c.fillStyle = inks[i % 3];
      c.beginPath();
      c.ellipse((i % 2 ? -1 : 1) * p * 40, 2 - p * p * 8, r * 1.6, r, 0, 0, turn);
      c.fill();
    }
    for (let i = -2; i <= 2; i++) {
      const h = 17 + Math.sin(19 * t + i * 7) * 5;
      stroke(c, `M${i*2} -19 l${i*1.6} ${h}`, inks[Math.abs(i)], 2, .86);
    }
    c.restore();
  }

  function launch(c,img,t) {
    // Separate the vehicle from the two lattice arms crossing the print.
    const progress = Math.min(1, t / (window.printDuration || 18));
    const lift = 28 * (.5 - .5*Math.cos(progress*Math.PI));
    c.save();
    c.fillStyle = '#19394a';
    c.fillRect(223,31,20,85);
    c.fillStyle = '#f6bd68';
    c.fill(new Path2D(`M228 ${112-lift} L218 157 H248 L239 ${112-lift}Z`));
    c.fillStyle = '#fff4cc';
    c.fill(new Path2D(`M231 ${113-lift} L226 157 L234 149 L241 156 L236 ${113-lift}Z`));
    c.save();
    c.translate(0,-lift);
    c.clip(new Path2D('M224 38 L227 37 V33 Q233 31 239 33 V36 L242 39 L239 40 V85 L241 91 V112 L238 116 H228 L226 112 V90 L228 87 V39Z'));
    c.drawImage(img,0,0,400,225);
    // Restore uninterrupted gold skin underneath the service arm.
    c.drawImage(img,img.naturalWidth*227/400,img.naturalHeight*68/225,
      img.naturalWidth*13/400,img.naturalHeight*10/225,227,52,13,14);
    c.restore();
    c.clip(new Path2D('M211 55 L262 59 V79 L251 69 L212 63Z'));
    c.drawImage(img,0,0,400,225);
    c.restore();
    ignition(c,233,160,t,1.35);
  }

  function shore(c,img,t) {
    ripple(c,img,'M4 171 L104 174 L165 182 L68 224 H4Z',171,t*3);
    const surf = (t*.27)%1;
    for (let i=0;i<19;i++) {
      const p = (surf+i*.037)%1;
      c.globalAlpha = Math.sin(p*Math.PI)*.85;
      c.fillStyle = inks[0];
      c.beginPath();
      c.ellipse(66+i*3.6+p*9,192-i*.56-5*Math.sin(Math.PI*p)+Math.cos(i*8+p*7)*1.8,
        2.6+p*3,1.4+p*2,-.18,0,turn);
      c.fill();
    }
    c.globalAlpha = 1;
    // The dune stays fixed. Shear the grasses around their roots in the sand.
    c.save();
    c.clip(new Path2D('M332 121 H396 V180 L353 187Z'));
    const wind = .095*Math.sin(t*2.3)+.046*Math.sin(t*4);
    c.transform(1,0,wind,1,-wind*179,0);
    c.drawImage(img,0,0,400,225);
    c.restore();
  }

  const plates = {
    houston(c, img, t) {
      ripple(c,img,'M164 172 Q358 187 251 224 H99 Q169 209 165 197 Q246 181 164 172',175,t*2);
      for (const x of [84, 110, 141, 170, 188, 207, 252, 300, 348]) {
        const top = [84,170,252,300,348].includes(x) ? 96 : 121;
        for (let y = top; y < 142; y += 4) {
          c.globalAlpha = .68 * Math.max(0, Math.sin(x + y*.16 - t*2)) ** 4;
          c.fillStyle = inks[0];
          c.fillRect(x,y,3,1);
        }
      }
      chase(c,'M70 185 H154 M160 162 L268 165',10,t*.16);
    },
    spacecenter(c, img, t) {
      const orbit = 'M156 125 C90 133 115 98 151 78 M213 53 Q254 42 268 72';
      chase(c,orbit,22,t*.13);
      const p = (t*.25)%1;
      c.globalAlpha = Math.sin(Math.PI*p);
      star(c,102+67*p,52-37*p+9*p*p,3,inks[0]);
      lights(c,'M159 64 L151 170 M179 61 V168',t,42,.93);
      ignition(c,199,183,t,.43*(.6+.4*Math.sin(t*2)));
    },
    dallas(c,img,t) {
      ripple(c,img,'M135 199 L285 211 L292 224 H77Z',199,t*2.6);
      cutout(c,img,'M104 60 A13 13 0 1 0 130 60 A13 13 0 1 0 104 60',117,60,0,Math.sin(t*2)*1.6);
      lights(c,'M105 60 Q117 55 129 60 M107 65 Q117 62 127 65',t,13,.85);
      const arch = 'M117 202 Q207 90 299 211';
      chase(c,arch,42,t*.18,1.8);
      lights(c,'M112 189 L323 202',t,23,.8);
    },
    austin(c,img,t) {
      lights(c,'M0 156 Q43 191 99 158 Q130 185 162 172 M239 172 Q279 186 302 158 Q345 190 400 155',t,33,1.58);
      chase(c,'M153 120 H247 M163 130 H237 M178 82 H222',25,t*.14);
      for (let i=0;i<5;i++) {
        const p = (i/5 + t*.36)%1;
        c.globalAlpha = Math.sin(p*Math.PI);
        c.fillStyle = inks[0];
        c.fillRect(199-p,197+28*p*p,1+p*2,1+3*p);
      }
      star(c,200,19,3+2*Math.sin(3*t),inks[1]);
    },
    sanantonio(c,img,t) {
      ripple(c,img,'M12 224 Q88 214 166 205 L166 212 L233 204 L235 187 L293 177 L320 178 L302 187 L253 201 L256 217 L311 201 L318 195 L342 186 Q321 208 288 224Z',178,t*2);
      // River barges bob independently, leaving the masonry and banks fixed.
      for (const [x,y,w] of [[198,199,33],[282,202,30],[309,168,14]]) {
        cutout(c,img,`M${x-w} ${y-13} h${2*w} v26 h${-2*w}Z`,x,y,.018*Math.sin(t*2+x),0,.95*Math.cos(t*2+x));
      }
      lights(c,'M236 119 Q296 146 352 121 M265 132 Q309 151 353 133',t,19,.98);
      chase(c,'M157 214 Q210 215 240 202 M247 217 Q288 216 320 197',16,t*.16);
    },
    artemis(c,img,t) {
      cutout(c,img,'M63 123 A72 72 0 0 1 207 123 L204 150 Q142 178 92 181 Q64 156 63 123',135,123,.025*Math.sin(.85*t));
      cutout(c,img,'M287 46 A18 18 0 1 0 323 46 A18 18 0 1 0 287 46',305,46,t*.17);
      chase(c,'M59 139 C-64 241 201 177 246 150',64,t*.31,2.1);
      chase(c,'M342 99 Q408 32 342 41',24,t*.25,1.6);
      c.globalAlpha = .8;
      c.fillStyle = inks[0];
      c.fill(new Path2D(`M244 144 L${196+13*Math.sin(17*t)} 169 L249 156Z`));
      star(c,250,150,4+2*Math.cos(t*12),inks[1]);
    },
    worldcup(c,img,t) {
      beams(c,[[92,114,69],[146,110,43],[256,110,-43],[305,114,-69]],t);
      lights(c,'M53 123 C65 150 333 150 348 123',t,22,1.2);
      for (let i=0;i<74;i++) {
        const p = (i*.618+t*.28)%1;
        c.globalAlpha = Math.sin(Math.PI*p);
        c.fillStyle = inks[i%4];
        c.fillRect(60+(i*53)%280+5*Math.sin(t*3+i),105+101*p,1.4*Math.cos(i+t*6),2.4);
      }
    },
    midterms(c,img,t) {
      lights(c,'M0 141 Q33 165 68 139 M233 137 Q287 159 345 123 M232 143 Q282 171 338 139',t,21,1.1);
      for (let i=0;i<6;i++) {
        c.globalAlpha = .36 * Math.max(0,Math.cos(i-t*3));
        c.fillStyle = inks[1];
        c.fillRect(145+12*i,129,4,30);
      }
      stroke(c,`M158 67 l${4*Math.sin(t)} ${-4*Math.cos(t)}`,'#193146',.7);
      star(c,156,22,5+2*Math.sin(4*t),inks[0]);
    },
    starbase(c,img,t) {
      shore(c,img,t);
      beams(c,[[173,165,66],[225,164,-65],[323,166,-59]],t);
      launch(c,img,t);
      lights(c,'M279 31 V158',t,52,1);
    }
  };

  // The Starbase burst overlaps a spotlight, so its spokes are lifted from the
  // print and the sky behind them is filled in. Only the spokes turn.
  const lifted = ['sky','burst'].map(name => {
    const layer = new Image();
    layer.src = `assets/starbase-${name}.png`;
    return layer;
  });
  function starbaseBurst(c,angle) {
    if (!lifted.every(layer => layer.naturalWidth)) return;
    const size = 440/6.72;
    c.drawImage(lifted[0],2150/6.72,75/6.72,size,size);
    c.save();
    c.translate(2370/6.72,295/6.72);
    c.rotate(angle);
    c.drawImage(lifted[1],-size/2,-size/2,size,size);
    c.restore();
  }

  // Spin the printed spokes themselves, including the outermost ring of dots.
  function animatePrint(c,img,key,t) {
    if (!skies[key]) return;
    c.save();
    const wheels = [[48,46,33], [352,43,32]];
    if (key === 'starbase') {
      wheels.pop();
      starbaseBurst(c,-t*.21);
    }
    if (key === 'worldcup') wheels[0] = [48,46,31];
    if (key === 'artemis') wheels[1] = [352,178,32];
    if (key === 'spacecenter') wheels[1] = [352,46,32];
    wheels.forEach(([x,y,r],i) => {
      const angle = (i ? -1 : 1)*t*.21;
      cutout(c,img,`M${x-r} ${y} a${r} ${r} 0 1 0 ${2*r} 0 a${r} ${r} 0 1 0 ${-2*r} 0`,x,y,angle);
    });
    plates[key]?.(c,img,t);
    c.restore();
  }

  function skyline(c,t,midnight) {
    c.save();
    c.translate(0,225);
    c.scale(1,midnight ? 1.22 : .87);
    const towers = [[0,13,34],[32,20,19],[51,12,17],[68,28,11],[79,42,14],[94,21,14],
      [108,17,22],[130,31,14],[145,35,6],[153,28,10],[164,49,16],[181,40,15],
      [197,36,12],[211,24,15],[229,18,16],[246,38,19],[267,17,17],[287,30,7],
      [295,36,16],[313,28,14],[328,15,16],[345,34,12],[359,26,17],[377,14,24]];
    for (const [x,h,w] of towers) {
      const color = ['#205063','#a14d37','#326f79','#ad763d'][x%4];
      c.fillStyle = color;
      c.globalAlpha = midnight ? .94 : .65;
      c.fill(new Path2D(`M${x} 0 v${4-h} l${w*.38} -4 h${w*.62} V0Z`));
      c.fillStyle = '#071a2e';
      c.fillRect(x+w*.65,-h,w*.35,h);
      c.fillStyle = inks[x%2];
      for(let j=0;j<h-6;j+=3) {
        c.globalAlpha = .12+.54*Math.max(0, Math.sin(x+j*.21+t*1.8))**3;
        c.fillRect(x+1,-h+5+j,w*.48,.68);
      }
    }
    c.globalAlpha = 1;
    c.fillStyle = '#091726';
    c.fill(new Path2D('M0 -12 Q65 -4 128 -11 T254 -8 T400 -10 V0 H0Z'));
    // Twin antennae, stepped crown and spires from the Houston print.
    c.globalAlpha = .9;
    stroke(c,'M83 -28 V-39 H90 V-31 M148 -32 V-45 M171 -45 V-54 M249 -35 L259 -39 V-33 M350 -32 V-40',inks[1],.6);
    c.fillStyle = '#ac5542';
    c.fill(new Path2D('M178 -33 V-41 L184 -46 L194 -43 V-36 L187 -39 V-32Z'));
    for (const [x,y] of [[148,-45],[171,-54],[350,-40]]) {
      c.globalAlpha = .55+.43*Math.sin(t*4+x);
      star(c,x,y,1.35,inks[2]);
    }
    const road = 'M0 -10 Q65 -2 128 -9 T254 -6 T400 -8';
    stroke(c,road,inks[1],.5,.72);
    chase(c,road,21,(t%9)/9,1.2);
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
    } else if (phase<2.5) bloom(c,x,y,(phase-.85)/1.65,true);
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
      for (let i=0;i<2;i++) bloom(c, i?365:35,144,p,true);
    }
  }

  function release(c,t) {
    for (let i=0;i<6;i++) {
      const p = (t+i*.52)%3;
      if (p<1.65) bloom(c,[60,331,30,363,97,297][i],[48,94,132,42,123,53][i],p/1.65,true);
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
  window.drawShowArt = (c,w,h,stage,rem) => {
    if (!['clock','finale','midnight'].includes(stage)) return;
    const still = reduced.matches;
    const t = still ? 0 : -rem;
    c.save();
    c.scale(w/400,h/225);
    if (stage !== 'finale') skyline(c,t,stage==='midnight');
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

  function toast(c,t) {
    c.globalAlpha = 1;
    const clink = Math.max(0,Math.cos(t*1.8))**4;
    for(const sign of [-1,1]) {
      c.save();
      c.globalAlpha = 1;
      c.translate(200+sign*(36-7*clink),177-10*clink);
      c.rotate(sign*(-.16-.18*clink));
      c.fillStyle = '#eab346';
      c.fill(new Path2D('M-15 -85 H15 Q14 -42 0 -42 Q-14 -42 -15 -85'));
      stroke(c,'M-16 -104 H16 Q16 -40 0 -40 Q-16 -40 -16 -104 M0 -40 V0 M-15 0 H15',inks[0],2);
      for(let i=0;i<12;i++) {
        const p = (t*.48+i*.37)%1;
        c.globalAlpha = Math.sin(p*Math.PI);
        star(c,Math.sin(i*8+t)*9*p,-48-p*57,2.4,inks[0]);
      }
      c.restore();
    }
    if (clink>.2) star(c,200,66,15*clink,inks[0]);
    for(let i=0;i<2;i++) bloom(c,i?313:87,i?127:83,(t*.38+i*.5)%1,true);
  }

  const toastCanvas = document.getElementById('toast-art');
  const film = document.getElementById('film-art');
  window.drawInsert = (stage,idx,time,still) => {
    const isToast = stage==='editorial' && !toastCanvas.hidden;
    if (!isToast && stage!=='motion') return;
    const surface = isToast ? toastCanvas : film;
    const c = surface.getContext('2d');
    c.setTransform(surface.width/400,0,0,surface.height/225,0,0);
    c.clearRect(0,0,400,225);
    if (isToast) return toast(c,still ? 0 : time);
    if (still) return;
    if (idx===0) {
      for (let i=0;i<32;i++) {
        const p = (time*.57+i*.71)%1;
        c.globalAlpha = Math.sin(p*Math.PI)*Math.min(1,time/4);
        star(c,200+(i%2?1:-1)*(22+((i*17)%127)+p*33),120+p*105,1.8,inks[i%3]);
      }
      chase(c,'M8 115 Q80 14 178 19 M229 18 Q319 22 392 100',36,time*.24,1.1);
    } else {
      for (let i=0;i<6;i++) {
        const phase = (time+i*.62)%3.72;
        if (phase<1.5) bloom(c,[47,351,118,278,220,155][i],[45,43,60,40,47,31][i],phase/1.5,true);
      }
      for (let i=0;i<7;i++) {
        const p=(time*.32+i*.17)%1;
        c.globalAlpha = Math.sin(Math.PI*p)*.9;
        c.fillStyle = inks[i%2];
        c.fillRect(175+Math.sin(p*4)*50+i*7,178+46*p,4+p*7,.7);
      }
    }
    c.globalAlpha = 1;
  };

  function paint(now) {
    const { ctx, key, bursts } = active;
    const t = Math.max(0, window.printTime || 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, 400, 225);
    animatePrint(ctx, active.img, key, t);
    skies[key]?.forEach(([x, y], i) => {
      const phase = (t + i * 1.37) % 8.2;
      if (phase < 1.45) bloom(ctx, x, y, phase / 1.45, false);
      const gleam = Math.max(0, Math.sin(t * 2 + i * 4)) ** 6;
      ctx.globalAlpha = gleam * 0.85;
      star(ctx, x, y, 3.6 * gleam, inks[0]);
    });
    water[key]?.forEach(([x, y], i) => {
      const wave = Math.sin(t * 2.4 + i * 5);
      ctx.globalAlpha = 0.32 + wave * 0.3;
      ctx.fillStyle = inks[i % 2];
      ctx.fillRect(x + wave * 3, y, 7 + wave * 4, 0.55);
      ctx.fillRect(x + 4 - wave, y + 1.5, 3, 0.35);
    });
    active.bursts = bursts.filter(({ x, y, time }) => {
      const phase = (now - time) / 1150;
      if (phase >= 1) return false;
      if (phase >= 0) bloom(ctx, x, y, phase, true);
      return true;
    });
    frame = !paused && (skies[key] || active.bursts.length) ? requestAnimationFrame(paint) : null;
  }

  function celebrate(item, event) {
    if (item !== active || paused) return;
    if (!reduced.matches) {
      const rect = item.button.getBoundingClientRect();
      const pointer = event.detail > 0;
      const x = pointer ? (event.clientX - rect.left) * 400 / rect.width : 200;
      const y = pointer ? (event.clientY - rect.top) * 225 / rect.height : 55;
      item.bursts.push({ x, y, time: performance.now() });
      if (item.bursts.length > 5) item.bursts.shift();
      if (frame == null) frame = requestAnimationFrame(paint);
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
    canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
    canvas.style.position = 'absolute';
    canvas.style.zIndex = '1';
    img.parentElement.append(canvas);
    img.parentElement.append(button);
    const item = { stage, img, button, canvas, ctx: canvas.getContext('2d') };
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
    cancelAnimationFrame(frame);
    frame = null;
    if (active) {
      active.button.hidden = true;
      active.canvas.style.display = 'none';
    }
    active = document.hidden ? null : items.find(({ stage, img }) =>
      stage.classList.contains('active') && img.complete && img.naturalWidth &&
      img.clientWidth && img.clientHeight);
    if (!active) return;

    const { img, button, canvas, ctx } = active;
    const scale = Math.min(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight);
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    Object.assign(button.style, {
      left: img.offsetLeft + (img.clientWidth - width) / 2 + 'px',
      top: img.offsetTop + (img.clientHeight - height) / 2 + 'px',
      width: width + 'px', height: height + 'px'
    });
    Object.assign(canvas.style, { top: button.style.top, left: button.style.left,
      width: button.style.width, height: button.style.height, display: 'block' });
    button.hidden = paused;
    const density = Math.min(devicePixelRatio, 2400 / width);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(canvas.width / 400, 0, 0, canvas.height / 225, 0, 0);
    const filename = img.src.split('/').pop().split('.')[0];
    active.key = Object.hasOwn(skies, filename) ? filename : '';
    active.bursts = [];
    if (!reduced.matches && Object.hasOwn(skies, active.key)) paint(performance.now());
  }

  const items = ['landmark', 'editorial'].map(attach);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('show-pause', event => {
    paused = Boolean(event.detail);
    sync();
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
