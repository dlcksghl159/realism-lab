(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  const { width: W, height: H } = canvas;
  const TAU = 2 * Math.PI;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
  const mix = (a, b, t) => a + (b - a) * t;
  const add = (p, x, y, z) => ({ x: p.x + x, y: p.y + y, z: p.z + z });
  const start = { x: -4.2, y: 0, z: 0.72 };
  const post = { x: 4.2, y: 0, z: -0.72 };
  const radius = 1.5;
  const lampHeight = 1.10;
  const bodyRadius = 0.58;
  const maxHold = 72;
  let state, frozen = false, lens;

  function reset() {
    state = { tick: 0, pressing: false, charge: 0, flight: null };
    frozen = false;
  }

  function press() {
    const f = state.flight;
    if (!frozen && f && f.age < f.duration) return;
    if (f || frozen) reset();
    state.pressing = true;
  }

  function descent(duration, apex, height) {
    return Math.ceil(duration * (1 + Math.sqrt(1 - height / apex)) / 2);
  }

  function release() {
    if (!state.pressing) return;
    state.pressing = false;
    const duration = 28 + state.charge;
    const apex = 1.8 + state.charge / 80;
    const scale = (3.12 + 0.12 * state.charge) / (post.x - start.x);
    const goal = { x: mix(start.x, post.x, scale), y: 0, z: mix(start.z, post.z, scale) };
    const distance = Math.hypot(post.x - goal.x, post.z - goal.z);
    const receipt = distance <= radius ? {
      lights: descent(duration, apex, lampHeight),
      stamp: descent(duration, apex, post.y)
    } : null;
    state.flight = { duration, apex, goal, distance, receipt, age: 0 };
  }

  function step() {
    state.tick++;
    if (state.pressing) state.charge = Math.min(maxHold, state.charge + 1);
    if (state.flight) state.flight.age++;
  }

  function paws() {
    const f = state.flight;
    if (!f) return start;
    const u = Math.min(f.age / f.duration, 1);
    const along = u * u * (3 - 2 * u);
    return {
      x: mix(start.x, f.goal.x, along),
      y: 4 * f.apex * u * (1 - u),
      z: mix(start.z, f.goal.z, along)
    };
  }

  // The camera looks at a point just above the middle of the pond.
  const focal = 1740, range = 25, focus = 0.95;
  function setView(name) {
    const pitch = (name === 'high' ? 78 : 19) * Math.PI / 180;
    const s = Math.sin(pitch), c = Math.cos(pitch);
    lens = { name, s, c, eye: { x: 0, y: focus + range * s, z: range * c } };
    document.querySelector('#view span').textContent = name === 'high' ? 'Low view' : 'High view';
  }

  function project(p) {
    const y = p.y - focus;
    const k = focal / (range - lens.s * y - lens.c * p.z);
    return { x: W / 2 + k * p.x, y: 369 - k * (lens.c * y - lens.s * p.z) };
  }

  function pondPoint(x, y) {
    return { x: (x-600)/67, y: -.26, z: (y-385)/66 };
  }

  function fade(gradient, stops) {
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
    return gradient;
  }

  function line(a, b, ...colors) {
    return fade(ctx.createLinearGradient(a.x, a.y, b.x, b.y), colors);
  }

  function glow(x, y, r, ...colors) {
    return fade(ctx.createRadialGradient(x, y, 0, x, y, r), colors);
  }

  function path(points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function oval(x, y, rx, ry, fill, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function spark(x, y, r, color) {
    path([{x,y:y-r}, {x:x+r*.24,y:y-r*.2}, {x:x+r*.8,y}, {x:x+r*.24,y:y+r*.2},
      {x,y:y+r}, {x:x-r*.24,y:y+r*.2}, {x:x-r*.8,y}, {x:x-r*.24,y:y-r*.2}], color);
  }

  function edge(p, r, angle, h = 0) {
    return project(add(p, r * Math.cos(angle), h, r * Math.sin(angle)));
  }

  function arc(p, r, from = 0, to = TAU, n = 72) {
    return Array.from({ length: n + 1 }, (_, i) => edge(p, r, mix(from, to, i / n)));
  }

  function ring(p, r, color, weight = 1) {
    path(arc(p, r), null, color, weight);
  }

  function disk(p, r, color, rim, weight) {
    path(arc(p, r), color, rim, weight);
  }

  function wall(p, rb, rt, h, fill) {
    const a = Math.atan2(lens.eye.z - p.z, -p.x) - Math.PI/2;
    const lower = arc(p, rb, a, a + Math.PI);
    const upper = arc(add(p, 0, h, 0), rt, a + Math.PI, a);
    path(lower.concat(upper), fill);
  }

  function pond() {
    let seed = 714;
    function random() {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    }
    ctx.fillStyle = glow(550, 280, 720, '#248c87', '#176d70', '#124e59', '#082a37');
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) {
      oval(random() * W, random() * H, random() * 140, random() * 36,
        i % 2 ? '#06445221' : '#37baa41a', -0.14);
    }
    for (let i = 0; i < 360; i++) {
      const x = random() * W, y = random() * H;
      const length = 8 + random() ** 2 * 90;
      const tint = i % 3 ? '#75e9d326' : '#073c482e';
      path([{x,y}, {x:x+length*.65,y:y-2}, {x:x+length,y:y-5}], null, tint, random()*2+.5);
    }
    for (let i = 0; i < 65; i++) {
      const p = pondPoint(-580 + random()*2320,-1280 + random()*1050);
      lily({ p, r:.46+random(), split:random()*TAU, tone:i%3 });
    }
    for (const [cx,cy,n,scale] of [[35,92,16,1.3], [314,55,7,.84], [870,38,10,1],
      [1166,75,11,.97], [1186,529,13,1], [979,624,8,.65], [61,647,18,1.32], [15,272,6,.73]]) {
      const leaves = [];
      for (let i = 0; i < n; i++) {
        const angle = random()*TAU, d = Math.sqrt(random());
        const x = cx + Math.cos(angle)*d*164*scale, y = cy + Math.sin(angle)*d*97*scale;
        const p = pondPoint(x, y);
        const r = scale*(20+random()*43)/67;
        leaves.push({ p, r, split: random()*TAU, tone: Math.floor(random()*3) });
      }
      leaves.sort((a,b) => a.p.z-b.p.z).forEach(lily);
    }
    for (const [x,y,r] of [[106,184,37],[460,99,22],[1003,98,30],[30,557,34],[1137,497,38],
      [1048,579,20],[1177,131,18]]) {
      lotus(pondPoint(x,y), r/67);
    }
    for (let i = 0; i < 110; i++) {
      const x = random()*W, y = random()*H;
      if (i%8 === 0) spark(x, y, 3+random()*4, '#ffe8af98');
      else oval(x, y, random()*2+0.5, 1.1, '#aeffee6e');
    }
    const vignette = glow(600, 375, 740, '#061e2700', '#061e2700', '#061e2796');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  function koi(x, y, a, scale) {
    const t = state.tick*.021 + x, u = Math.sin(t)*.09;
    const p = pondPoint(x + Math.cos(a)*Math.cos(t)*23, y + Math.sin(a)*Math.cos(t)*23);
    const q = project(p);
    const right = project(add(p,1,0,0)), down = project(add(p,0,0,1));
    ctx.save();
    ctx.transform((right.x-q.x)/67,0,(down.x-q.x)/67,(down.y-q.y)/67,q.x,q.y);
    ctx.rotate(a+u);
    ctx.scale(scale, scale);
    ctx.globalAlpha = .60;
    ctx.fillStyle = '#7ccbb6';
    ctx.beginPath();
    ctx.moveTo(-32, 5);
    const wag = 10*Math.sin(t*4);
    ctx.quadraticCurveTo(-68,-1,-82,21+wag);
    ctx.lineTo(-67,wag*.65);
    ctx.lineTo(-88,-15+wag);
    ctx.quadraticCurveTo(-56, -14, -32, 5);
    ctx.fill();
    for (const side of [-1, 1]) oval(1, 14*side, 16, 6, '#70bdab', -side*.8);
    ctx.beginPath();
    ctx.moveTo(-62, 1);
    ctx.bezierCurveTo(-27, 1, 31, -38, 44, -5);
    ctx.bezierCurveTo(52, 24, 0, 16, -62, 1);
    ctx.fillStyle = '#9cd2bb';
    ctx.fill();
    ctx.clip();
    oval(25,-6,17,14,'#f47e48');
    oval(0,10,18,15,'#e66b3f');
    oval(-31,-1,11,8,'#f5ab56');
    oval(33,5,2,2,'#125959');
    oval(33,-11,2,2,'#125959');
    ctx.restore();
  }

  function lily({p, r, split, tone}) {
    const center = project(p);
    const colors = [
      ['#3caa7d', '#147663'], ['#4b9062', '#146452'], ['#2c9983', '#105958']
    ][tone];
    const shape = [center,...arc(p,r,split+.22,split+TAU-.22,38)];
    path(shape.map(q => ({x:q.x+1,y:q.y+6})), '#072e39a6');
    path(shape, line(edge(p,r,4), edge(p,r,1), ...colors), '#6ad09b5c', 1.3);
    for (let j = 1; j < 9; j++) {
      path([center,edge(p,r*.89,split+j*TAU/9)], null, '#addb963b', 1);
    }
    const drop = edge(p,r*.51,split+2);
    oval(drop.x,drop.y,2.6,2,'#c9ffeb80');
  }

  function lotus(p, size) {
    const base = add(p,0,.05,0);
    for (const [n,r,hue] of [[11,1,'#dc6670'],[7,.7,'#f9a084'],[6,.4,'#ffdbc1']]) {
      for (let j=0; j<n; j++) {
        const a = j*TAU/n + r, q = r*size;
        const tip = edge(base,q,a,size*(1-r*.7));
        const mid = project(base);
        path([mid,edge(base,q*.64,a-.47,q*.22),tip,edge(base,q*.64,a+.47,q*.22)],
          line(mid,tip,hue,'#fff2cd'), '#793b3b29', 1);
      }
    }
    disk(add(base,0,size*.29,0),size*.15,'#df8a35');
  }

  function platform(p, destination) {
    const base = add(p, 0, -.32, 0);
    const brass = line(edge(p,1.6,Math.PI), edge(p,1.6,0), '#ae6032','#ffd592','#d88a46','#975337');
    disk(add(base,0,-.05,.05), 1.7, '#072e3890');
    wall(base, 1.47, 1.57, .25, '#17373c');
    wall(add(base,0,.04,0), 1.53, 1.55, .04, brass);
    wall(add(p,0,-.1,0), 1.58, 1.58, .1, brass);
    disk(p, 1.58, '#9a592d', '#703c2c', 2);
    disk(p, 1.54, '#e8ac65', '#ffe6ab', 2);
    const tile = destination ? ['#285776','#162d4c'] : ['#427d79','#224a4c'];
    disk(p, radius, line(edge(p, 1.5, 4), edge(p, 1.5, 1), ...tile));
    ring(p, 1.41, '#f6cf9396', 1.5);
    ring(p, 1.19, '#ffcf8b70', 1.2);
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36;
      path([edge(p,1.28,a-.045), edge(p,1.35,a), edge(p,1.28,a+.045), edge(p,1.235,a)],
        i%3 ? '#9bddca42' : '#f6b96b');
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      path([edge(p,.32,a), edge(p,.73,a-.21), edge(p,1.1,a), edge(p,.73,a+.21)],
        '#6fcbb924', destination ? '#ffd19491' : '#8bc5ac69', 1.5);
    }
    disk(p,.4,destination ? '#dd8b4a' : '#406966','#ffc78a',2);
    const q = project(p);
    spark(q.x,q.y,17,'#ffe5b0');
  }

  function lamp(p, lit) {
    const top = add(p, 0, lampHeight, 0);
    const q = project(top);
    const pole = line(edge(p,.08,Math.PI),edge(p,.08,0),'#ffd185','#943a22');
    disk(p,.19,'#11223391');
    wall(p,.10,.06,lampHeight,pole);
    wall(add(top,0,-.22,0),.15,.21,.06,'#d98c47');
    const ink = lit ? ['#fff792','#ffdb31','#ffb928'] : ['#dc7945','#d95730','#9d3d2a'];
    if (lit) {
      oval(q.x,q.y,52,52,glow(q.x,q.y,52,'#ffe886da','#ffab2258','#ffc75400'));
    }
    wall(add(top,0,-.17,0),.19,.19,.32,line(edge(top,.2,Math.PI),edge(top,.2,0),...ink));
    disk(add(top,0,.15,0),.195,ink[1],ink[0],1.5);
    wall(add(top,0,.16,0),.105,.05,.09,'#432939');
    disk(add(top,0,.25,0),.05,'#ffc78b');
    if (lit) spark(q.x,q.y-6,10,'#ffffd3');
  }

  function stamp(p, age) {
    const phase = age / 24;
    if (phase < 0 || phase >= 1) return;
    const r = 1.72 + 1.27 * (2 - phase) * phase;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - phase) * 3);
    ctx.shadowBlur = 14;
    ctx.shadowColor = '#ed58ff';
    ring(p, r, '#cf46ff', 10);
    ctx.shadowBlur = 0;
    ring(p, r, '#ffc4ff', 3);
    for (let i = 0; i < 12; i++) {
      const q = edge(p, r + .15, TAU * i / 12 + phase * .25, .06 + .32*phase);
      spark(q.x, q.y, i%3 ? 7 : 15, '#ffeaff');
    }
    ctx.restore();
  }

  function station(f) {
    const active = f && f.receipt && f.age >= f.receipt.lights;
    if (active) stamp(post, f.age - f.receipt.stamp);
    const lit = active && f.age < f.duration + 8;
    for (const side of [-1,1]) lamp(add(post,side*1.23,0,-.65), lit);
  }

  function waterWake(p) {
    for (let i = 0; i < 3; i++) {
      const phase = (state.tick/155 + i/3) % 1;
      ctx.save();
      ctx.globalAlpha = .45 * (1-phase);
      ring(add(p,0,-.25,0),1.62+.66*phase,'#8cf4de',2);
      ctx.restore();
    }
  }

  function landingSplash(p, age) {
    const u = Math.min(age / 24, 1);
    ctx.save();
    ctx.globalAlpha = 1-u;
    ring(p,.62+u*1.1,'#e0fff5',3);
    for (let i = 0; i < 9; i++) {
      const q = edge(p, .4 + .85*u, i*TAU/9, 4*u*(1-u)*(.65 + (i%3)*.34));
      oval(q.x,q.y,4,7,'#b4fff3',i*TAU/9);
    }
    ctx.restore();
  }

  // Trace the visible rim of an ellipsoid in its own unit sphere coordinates.
  function shell(center, axes, colors) {
    const eye = [lens.eye.x-center.x,lens.eye.y-center.y,lens.eye.z-center.z];
    const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const unit = a => a.map(v => v/Math.hypot(...a));
    const local = axes.map(a => dot(eye,a)/dot(a,a));
    const n = unit(local), d = 1/Math.hypot(...local);
    const u = unit(cross(n, Math.abs(n[0]) > .85 ? [0,1,0] : [1,0,0]));
    const v = cross(n,u);
    const radius = Math.sqrt(1-d*d);
    const rim = [];
    for (let i = 0; i < 36; i++) {
      const a = i*TAU/36, x = radius*Math.cos(a), y = radius*Math.sin(a);
      const pos = [center.x,center.y,center.z];
      axes.forEach((axis,j) => {
        const t = n[j]*d + x*u[j] + y*v[j];
        for (let k = 0; k < 3; k++) pos[k] += axis[k]*t;
      });
      rim.push(project({x:pos[0],y:pos[1],z:pos[2]}));
    }
    const q = project(center);
    const r = Math.max(...rim.map(a => Math.hypot(a.x-q.x,a.y-q.y)));
    path(rim,glow(q.x-.27*r,q.y-.34*r,1.41*r,...colors),'#2520333a',1.2);
  }

  function courier(foot, stretch) {
    const ivory = ['#fffef2','#fff2d5','#e4bfa3','#a77e79'];
    const red = ['#ff9160','#f14d31','#ba2f29','#812934'];
    const ink = ['#382f3c','#211a29'];
    const ux = .56, uz = Math.sqrt(1-ux*ux);
    const at = (x,y,z) => add(foot,uz*x+ux*z,y,uz*z-ux*x);
    function shape(p,w,h,d,c,lean=0) {
      const cs = Math.cos(lean), sn = Math.sin(lean);
      shell(p, [[uz*w,0,-ux*w], [ux*sn*h,cs*h,uz*sn*h], [ux*cs*d,-sn*d,uz*cs*d]], c);
    }
    const base = .62 + stretch*.65;
    const chin = 1.29 + stretch*.88;
    const earAngle = -.55 - Math.max(stretch,0)*2.2;
    const breeze = Math.sin(state.tick*.12)*.09;
    const streamer = [
      at(-.3, base+.3, 0), at(-.75, base+.33, -.63),
      at(-1.16, base+.47+breeze, -1.06), at(-1.27, base+.26+breeze, -.76),
      at(-1.42, base+.10+breeze, -.78), at(-.96, base+.08, -.37)
    ];
    path(streamer.map(project),'#ec5034','#b33c35',1.5);
    for (const side of [1,-1]) {
      shape(at(side*.305,.158,.1),.22,.158,.39,ivory);
    }
    shape(at(0,base,-.2),bodyRadius,.56,.62,ivory);
    shape(at(-.13,base-.18,-.74),.23,.23,.23,ivory);
    for (const side of [1,-1]) {
      shape(at(side*.42,base-.08,.36),.18,.22,.29,ivory,-.38);
    }
    shape(at(0,base+.35,.08),.64,.205,.62,red);
    shape(at(-.49,base+.33,-.19),.19,.19,.21,red);
    shape(at(-.36,base+.31,.54),.117,.12,.11,['#fff5b1','#f7ac35','#a45a2d']);
    shape(at(0,chin,.31),.68,.6,.65,ivory);
    for (const side of [1,-1]) {
      const y = chin+.74, z = -.06 + Math.sin(earAngle)*.35;
      shape(at(side*.305,y,z),.205,.69,.171,ivory,earAngle);
      const inner = at(side*.305, y-.129*Math.sin(earAngle), z+.129*Math.cos(earAngle));
      shape(inner,.117,.5,.049,['#ffb5a0','#fa816d','#bb5643'],earAngle);
    }
    for (const side of [1,-1]) {
      const eye = at(side*.287,chin+.335,.753);
      shape(eye,.084,.091,.075,ink);
      const q = project(eye);
      oval(q.x-1.6,q.y-2.5,1.9,1.9,'#fff3ce');
      shape(at(side*.38,chin+.209,.776),.077,.052,.053,['#f59d82','#f18f78']);
    }
    shape(at(0,chin+.24,.904),.064,.05,.055,['#663437','#342438']);
  }

  function box(x,y,w,h,r,fill,rim) {
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (rim) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rim;
      ctx.stroke();
    }
  }

  function label(text,x,y,font,color,align='left') {
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(text,x,y);
  }

  function headline(f) {
    if (state.pressing) return ['Charging…','Release in the gold band. Aim for the diamond.'];
    if (!f) return ['Mail for Lotus Pond','Hold to charge. Release in the gold band.'];
    if (f.age < f.duration) return ['In flight','The lanterns guide you in.'];
    if (!f.receipt) return [state.charge < 44 ? 'A little short' : 'Too far', 'Hold again to retry the delivery.'];
    return [f.distance <= .37 ? 'Perfect delivery!' : 'Delivered!', 'Hold again to make another run.'];
  }

  function hud(f) {
    const ink = '#fff4d9', gold = '#ffcf72';
    ctx.fillStyle = line({x:0,y:0},{x:0,y:151},'#071e29cd','#071e2900');
    ctx.fillRect(0,0,W,151);
    ctx.save();
    ctx.shadowColor = '#031d24';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(68,59,27,.22*Math.PI,1.51*Math.PI);
    ctx.bezierCurveTo(39,64,71,91,68+27*Math.cos(.22*Math.PI),59+27*Math.sin(.22*Math.PI));
    ctx.fillStyle = gold;
    ctx.fill();
    spark(79,47,13,ink);
    label('Moonpost',110,75,'italic bold 53px Georgia, serif',ink);
    ctx.restore();
    box(1020,33,141,40,20,'#092732b3','#92c2b476');
    label(lens.name === 'high' ? 'HIGH VIEW' : 'LOW VIEW',1090,59,'bold 16px Arial',ink,'center');

    box(34,596,1132,101,21,'#09242df2','#69a59893');
    const [title, detail] = headline(f);
    label(title,64,641,'bold 32px Georgia, serif',ink);
    label(detail,65,673,'19px Arial','#b8d7cc');
    const x = 603, y = 661, w = 522;
    const pos = q => x+w*q/maxHold;
    label('JUMP POWER',x,636,'bold 16px Arial',ink);
    label(state.charge+' / '+maxHold,x+w,636,'bold 18px Arial',ink,'right');
    box(x,y-7,w,14,7,'#2a5055');
    box(pos(32),y-7,pos(56)-pos(32),14,4,'#b07b39');
    box(pos(41),y-7,pos(47)-pos(41),14,4,'#efb94b');
    if (state.charge) box(x,y-4,pos(state.charge)-x,8,4,'#a6e7d5');
    spark(pos(44),y,12,'#ffedad');
    for (const q of [32,56]) box(pos(q)-2,y-11,4,22,2,gold);
    box(pos(state.charge)-4,y-15,8,30,4,'#fffbea','#133437');
  }

  const scenery = new Map();
  function draw() {
    if (!scenery.has(lens.name)) {
      pond();
      scenery.set(lens.name,ctx.getImageData(0,0,W,H));
    }
    ctx.putImageData(scenery.get(lens.name),0,0);
    const f = state.flight;
    const foot = paws();
    const since = f ? f.age - f.duration : -Infinity;
    koi(142,366,.85,.85);
    koi(710,201,2.7,1.14);
    koi(752,516,-.2,.81);
    koi(480,477,-2.9,.70);
    waterWake(start);
    waterWake(post);
    platform(post,true);
    platform(start,false);
    const shadow = { ...foot, y: .01 };
    const spread = .62 - .085*foot.y;
    disk(shadow,spread,'#07172845');
    disk(shadow,spread*.86,'#0717285a');
    station(f);
    const miss = f && since >= 0 && !f.receipt;
    if (miss) landingSplash(foot,since);
    const sink = miss ? clamp(since/12,0,1) : 0;
    const reach = f ? .156 * foot.y / f.apex : 0;
    const settle = since >= 0 && since < 12 ? .13*Math.sin(since*Math.PI/12) : 0;
    const stretch = state.pressing ? -.16 : reach - settle;
    ctx.save();
    if (miss) {
      const wave = arc(foot,1.1,Math.PI,0);
      path([{x:0,y:0},{x:0,y:wave[0].y}, ...wave, {x:W,y:wave.at(-1).y}, {x:W,y:0}]);
      ctx.clip();
    }
    courier(add(foot,0,-sink*1.04,0),stretch);
    ctx.restore();
    if (miss) {
      const wake = arc(foot,1.1,0,Math.PI);
      path(wake,null,'#c6ffecb9',3);
      path(arc(foot,1.24,.43,2.55),null,'#c6ffec8a',2);
    }
    hud(f);
  }

  function toggle() {
    setView(lens.name === 'high' ? 'low' : 'high');
    draw();
  }

  const jump = document.getElementById('jump');
  jump.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    jump.setPointerCapture(e.pointerId);
    press();
  });
  jump.addEventListener('pointerup', release);
  jump.addEventListener('pointercancel', reset);
  document.getElementById('reset').addEventListener('click', reset);
  document.getElementById('view').addEventListener('click', toggle);
  window.addEventListener('keydown', e => {
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Space') press();
    if (e.code === 'KeyV') toggle();
    if (e.code === 'KeyR') reset();
  });
  window.addEventListener('keyup', e => {
    if (e.code === 'Space') release();
  });
  window.addEventListener('blur', () => {
    if (state.pressing) reset();
  });

  window.replay = ({ hold, after, view = 'high' }) => {
    if (!Number.isInteger(hold) || hold < 0 || hold > maxHold ||
        !Number.isInteger(after) || after < 0 || after > 180 ||
        !['high','low'].includes(view)) throw new RangeError('Invalid replay');
    setView(view);
    reset();
    press();
    for (let i = 0; i < hold; i++) step();
    release();
    for (let i = 0; i < after; i++) step();
    frozen = true;
    draw();
  };

  let previous = performance.now(), carry = 0;
  function loop(now) {
    if (!frozen) {
      carry += clamp(now - previous,0,100) * 60 / 1000;
      while (carry >= 1) {
        step();
        carry--;
      }
      draw();
    }
    previous = now;
    requestAnimationFrame(loop);
  }

  setView('high');
  reset();
  draw();
  requestAnimationFrame(loop);
})();
