(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  const { width, height } = canvas;
  const tau = 2 * Math.PI;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const ease = n => n * n * (3 - 2 * n);
  const fan = new Path2D('M-4 10 L-7 11 L-6 8 Q-18 0 -12 -6 Q-12 -11 -7 -10 Q-4 -15 0 -12 Q4 -15 7 -10 Q13 -10 12 -6 Q18 1 6 8 L7 11 L4 10 Q0 12 -4 10Z');
  const ray = new Path2D(
    'M0 -36 Q10 -36 18 -29 C30 -24 55 -20 65 -11 C62 -5 54 -1 47 9 ' +
    'Q29 31 16 22 Q14 30 7 29 Q2 29 2 26 L-2 26 Q-2 29 -7 29 ' +
    'Q-14 30 -16 22 Q-29 31 -47 9 C-54 -1 -62 -5 -65 -11 ' +
    'C-55 -20 -30 -24 -18 -29 Q-10 -36 0 -36Z'
  );
  const tail = new Path2D('M-2.5 26 C-2 47 30 44 21 70 Q19 78 14 82 C34 69 24 50 15 44 Q3 36 2.5 26Z');

  function fill(path, color) {
    ctx.fillStyle = color;
    ctx.fill(path);
  }

  function line(path, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke(typeof path === 'string' ? new Path2D(path) : path);
  }

  function oval(x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function disc(x, y, radius, color) {
    oval(x, y, radius, radius, color);
  }

  function box(x, y, w, h, r, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function gradient(x, y, u, v, colors) {
    const ramp = ctx.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color));
    return ramp;
  }

  function shine(x, y, r) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, '#ffffe0a3');
    light.addColorStop(1, '#ffffde00');
    disc(x, y, r, light);
  }

  function sparkle(x, y, radius, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    fill(new Path2D('M0 -1 Q.08 -.08 .75 0 Q.08 .08 0 1 Q-.08 .08 -.75 0 Q-.08 -.08 0 -1'), color);
    ctx.restore();
  }

  // A repeatable arrangement of pebbles, coral and sand ripples.
  function reef() {
    let seed = 1845;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function grass(x, y, size, count) {
      ctx.save();
      ctx.translate(x, y);
      oval(6, 2, size * .43, size * .12, '#08384d60');
      for (let i = 0; i < count; ++i) {
        const blade = size * (.5 + .5 * rand());
        ctx.save();
        ctx.translate((rand() - .5) * size * .3, 0);
        ctx.rotate(rand() * 1.8 - .9);
        ctx.scale(blade / 70, blade / 70);
        const leaf = new Path2D('M0 0 C-14 -29 11 -37 2 -70 C25 -38 0 -24 6 0Z');
        fill(leaf, ['#135864', '#168383', '#47b795', '#91d88d'][i % 4]);
        line('M2 -3 Q-2 -18 6 -40', '#f7ed994d', 1.4);
        ctx.restore();
      }
      ctx.restore();
    }

    function coral(x, y, size, color, tilt) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.scale(size / 42, size / 42);
      function sprig(depth, len) {
        ctx.save();
        const reach = len * (.78 + .35 * rand());
        const curve = (rand() - .5) * 12;
        const stem = new Path2D();
        stem.moveTo(0, 0);
        stem.quadraticCurveTo(curve, -reach * .5, 0, -reach);
        line(stem, '#563e5a73', depth * 2 + 4);
        line(stem, color, depth * 2 + 2);
        ctx.translate(0, -reach);
        if (depth === 0) disc(0, 0, 2, '#ffd99a');
        else {
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.rotate(dir * (.25 + .5 * rand()));
            sprig(depth - 1, len * .77);
            ctx.restore();
          }
        }
        ctx.restore();
      }
      sprig(4, 18);
      ctx.restore();
    }

    function stones(x, y, size, count) {
      const tones = ['#18757b', '#236b78', '#428c87', '#469c91'];
      for (let i = 0; i < count; ++i) {
        const a = rand() * tau, d = rand() * size;
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .75;
        const r = size * (.1 + .48 * rand());
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rand() - .5);
        oval(r * .14, r * .42, r, .64 * r, '#0739525c');
        oval(0, r * .19, r, r * .74, '#164e62');
        oval(0, 0, r, r * .69, tones[i % tones.length]);
        oval(-.15 * r, -.2 * r, .8 * r, r * .45, '#b6dfab29');
        oval(-.37 * r, -.43 * r, .31 * r, r * .08, '#d4f2c467', -.28);
        ctx.restore();
      }
    }

    function star(x, y, size, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(angle);
      const shape = new Path2D('M0 -1 Q.12 -.97 .24 -.34 Q1 -.38 .93 -.22 Q.75 0 .37 .17 Q.73 .89 .56 .8 Q.27 .69 0 .4 Q-.78 1.05 -.55 .62 L-.39 .16 Q-1.33 -.37 -.87 -.33 L-.2 -.32 Q-.12 -1 0 -1');
      ctx.translate(.09, .16);
      fill(shape, '#3b655a70');
      ctx.translate(-.09, -.16);
      fill(shape, '#ea6941');
      for (let i = 0; i < 5; ++i) {
        oval(0, -.43, .09, .35, '#ff9f56');
        for (let j = 1; j < 4; ++j) disc(0, -.21 * j, .06, '#ffdf8c');
        ctx.rotate(tau / 5);
      }
      ctx.restore();
    }

    ctx.fillStyle = gradient(0, 0, 200, height, ['#ffedc3', '#ffe4ad', '#f7c886']);
    ctx.fillRect(0, 0, width, height);
    shine(323, 275, 330);
    const shore = new Path2D(
      'M85 333 Q75 222 176 175 C261 112 294 167 403 135 ' +
      'C549 95 582 173 693 133 Q841 99 922 200 ' +
      'Q975 265 929 340 C883 403 987 481 841 537 ' +
      'C755 577 699 530 610 565 Q529 594 415 554 ' +
      'C313 525 254 612 150 524 Q65 471 97 408 Q109 377 85 333Z'
    );
    shore.rect(-500, -500, 2200, 1700);
    const water = ['#bbdfbf87', '#73d6bd9e', '#41c8b8c0', '#26b9afd6',
      '#149ca0dd', '#08848cec', '#076a7c', '#095569', '#093b54'];
    water.forEach((color, i) => {
      ctx.save();
      ctx.translate(512 + Math.sin(i) * 4, 349 + Math.cos(i) * 3);
      ctx.scale(.875 + i * .045, .885 + i * .057);
      ctx.translate(-512, -349);
      ctx.fillStyle = color;
      ctx.fill(shore, 'evenodd');
      ctx.restore();
    });

    for (let i = 0; i < 130; ++i) {
      const x = rand() * width, y = rand() * height, length = 12 + 74 * rand();
      const n = 2 + rand() * 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(.11 * Math.sin(y / 80) - .16);
      for (let k = 0; k < n; ++k) {
        const ripple = new Path2D();
        ripple.moveTo(0, 0);
        ripple.bezierCurveTo(.3 * length, -8, .7 * length, 9, length, 0);
        line(ripple, '#00575b12', 2.2);
        ctx.translate(0, 2);
        line(ripple, '#fffdd543', 1.8);
        ctx.translate(-6 + 12 * rand(), rand() * 5 + 4);
        ctx.scale(.86, 1);
      }
      ctx.restore();
    }
    for (let i = 0; i < 3100; ++i) {
      const x = rand() * width, y = rand() * height;
      const r = .3 + 2.3 * rand() ** 5;
      oval(x, y, r, r * .67, i % 3 ? '#fffecf8c' : '#794c3838');
    }

    for (const [x, y, size] of [
      [15, 113, 87], [24, 187, 61], [45, 465, 42], [62, 560, 103],
      [153, 626, 61], [355, 631, 44], [577, 650, 48], [774, 622, 41],
      [979, 560, 92], [1005, 389, 50], [985, 131, 93], [860, 65, 48],
      [584, 29, 74], [356, 3, 58]
    ]) {
      stones(x, y, size, 13);
      grass(x, y + 25, size, 12);
    }
    coral(63, 207, 48, '#f6755b', .6);
    coral(53, 547, 59, '#fa7862', .42);
    coral(153, 633, 39, '#ffb954', -.48);
    coral(953, 556, 58, '#ff7457', -.6);
    coral(1012, 418, 36, '#ffc05f', -.8);
    coral(960, 179, 54, '#ff9d67', -.48);
    coral(579, -6, 45, '#ff775f', 2.48);
    grass(94, 550, 62, 9);
    grass(877, 621, 55, 14);
    grass(932, 172, 50, 11);
    star(165, 486, 17, .46);
    star(841, 400, 21, -.63);
    star(799, 431, 12, -.04);
    star(334, 202, 13, .62);

    for (let i = 0; i < 210; ++i) {
      const x = rand() * width, y = rand() * height;
      if (x > 150 && x < 890 && y > 138 && y < 526) continue;
      if (i % 4 === 0) sparkle(x, y, 3 + 6 * rand(), '#fffecbbf');
      else oval(x, y, 1 + 5 * rand(), 1, '#ffffd475');
    }
    const pixels = ctx.getImageData(0, 0, width, height);
    for (let p = 0; p < pixels.data.length; p += 4) {
      const noise = 12 * (rand() - .5);
      for (let c = p; c < p + 3; ++c) pixels.data[c] += noise;
    }
    return pixels;
  }

  function shell(x, y, size, tone, edge) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    fill(fan, tone);
    line(fan, edge, 1.3);
    for (const i of [-2, -1, 0, 1, 2]) {
      const rib = new Path2D();
      rib.moveTo(i * 1.1, 7);
      rib.quadraticCurveTo(i * 3, 1, 5 * i, -10 + i * i);
      line(rib, edge, 1.15);
    }
    ctx.restore();
  }

  function site({ x, y, open }) {
    ctx.save();
    ctx.translate(x, y);
    shine(0, 0, 33);
    oval(2, 6, 21, 12, '#90543846');
    if (open) {
      shell(0, -4, 1.45, '#f46647', '#fff3c2');
      oval(0, 4, 12, 6, '#942e49');
      oval(0, 9, 13, 4, '#ff905f');
      disc(0, 1, 5.3, '#a8e5e1');
      disc(-1, 0, 4.2, '#fffefa');
    } else {
      shell(0, 0, .94, '#d85b37', '#ffedab');
      oval(0, 10, 17, 3, '#ecc387');
      oval(-2, 8, 15, 2, '#ffe9aa');
      sparkle(15, -16, 8, '#fffef2');
    }
    ctx.restore();
  }

  function bed({ x, y }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.translate(0, 2);
    line(ray, '#fffbcc', 3.4);
    line(tail, '#fff4bc', 2.1);
    ctx.translate(0, -2);
    line(ray, '#cc935996', 2);
    fill(ray, '#7457447d');
    fill(tail, '#74574476');
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      line('M14 -24 Q33 -17 52 -13', '#65463473', 2);
      for (let i = 0; i < 3; ++i) {
        line('M14 2 Q21 3 24 -1', '#ffe8ae99', 1.6);
        ctx.translate(0, 5);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function ground(g) {
    ctx.putImageData(sand, 0, 0);
    g.beds.forEach(bed);
    for (const shell of g.sites) {
      if (!shell.found) site(shell);
    }
  }

  function shade(g, lift) {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.globalAlpha = .46 * lift;
    fill(tail, '#074557');
    fill(ray, '#074557');
    ctx.restore();
  }

  function swim(g, lift) {
    const wave = Math.sin(g.tick / 12);
    ctx.save();
    ctx.translate(g.x - 35 * lift, g.y - (65 + 2 * wave) * lift);
    ctx.save();
    ctx.translate(0, 26);
    ctx.transform(1, 0, .115 * Math.sin(g.tick / 14) * lift, 1, 0, 0);
    ctx.translate(0, -26);
    fill(tail, '#102e50');
    line('M1 26 C2 42 33 46 21 69', '#56bee0', 1.5);
    ctx.restore();
    ctx.scale(1 + wave * .034 * lift, 1 - wave * .02 * lift);
    fill(ray, gradient(-40, -34, 20, 30, ['#3298ad', '#12628c', '#173662', '#122544']));
    line(ray, '#102d48', 2);
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.scale(dir, 1);
      fill(new Path2D('M18 -26 Q50 -19 63 -11 Q52 -8 41 6 Q31 18 18 19 Q31 -5 18 -26'), '#21669b');
      fill(new Path2D('M17 18 Q33 16 53 -3 Q27 29 17 18'), '#61c1cc');
      line('M0 -34 Q7 -34 17 -27 Q52 -19 63 -11', '#ffd989', 2.8);
      line('M8 -29 Q22 -20 15 2 Q13 18 4 24', '#84e2df99', 1.8);
      for (const [x, y, r] of [
        [9, -6, 3], [5, 6, 2.1], [8, 14, 1.5], [21, -17, 2.2],
        [27, -8, 3.6], [37, -14, 2.5], [45, -9, 1.7], [53, -11, 1.5],
        [37, -1, 3.5], [23, 4, 2.5], [29, 9, 2.2], [21, 13, 1.45]
      ]) {
        disc(x, y, r + 1.1, '#0c4373');
        disc(x, y, r, '#7bf1e5');
        disc(x - .3, y - .65, r * .52, '#c8fff1');
      }
      oval(9, -22, 5.1, 7, '#142e46', -.28);
      oval(10, -23, 3.6, 4.7, '#ffaa47', -.24);
      oval(9.6, -24, 2.4, 3.3, '#08273d');
      disc(9, -25, 1, '#fff6da');
      ctx.restore();
    }
    for (let i = 0; i < 5; ++i) disc(0, -16 + i * 8, 2.3 - i * .28, '#ffde8c');
    ctx.restore();
  }

  function fish(x, y, dir, tick) {
    ctx.save();
    ctx.translate(x + dir * 26 * Math.sin(tick / 120), y + 7 * Math.sin(tick / 37));
    ctx.scale(dir, 1);
    for (let i = 0; i < 4; ++i) {
      ctx.save();
      ctx.translate(i * 14, (i % 2) * 13 + Math.sin(tick / 10 + i) * 3);
      ctx.rotate(.22 * Math.cos(tick / 12 + i));
      fill(new Path2D('M-4 0 L-12 4 L-12 -4Z'), '#134d64');
      oval(0, 0, 7.2, 3.7, '#134d64');
      oval(0, -1.3, 6.3, 1.7, '#7ce0ce');
      disc(4, 0, 1.1, '#fff1af');
      ctx.restore();
    }
    ctx.restore();
  }

  function bubbles(g) {
    for (const puff of g.puffs) {
      const t = (g.tick - puff.tick) / 34;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      for (let i = 0; i < 16; ++i) {
        const a = i * tau / 16;
        const r = (i % 3 + 1.5) * (6 + 14 * t);
        const x = puff.x + r * Math.sin(a);
        const y = puff.y + r * .63 * Math.cos(a) - t * t * 28;
        const size = 1.3 + i % 4;
        disc(x, y, size + .8, '#2377788c');
        disc(x, y, size, '#ddfff6');
        disc(x + .5, y + .5, size * .62, '#72cbbc');
      }
      ctx.restore();
    }
  }

  function aim({ x, y }, tick) {
    ctx.save();
    ctx.translate(x, y);
    disc(0, 1, 5, '#c5fff7');
    disc(-1, 0, 3.8, '#ffffea');
    sparkle(-2, 0, 6 + 3 * Math.sin(tick / 8), '#fffde0');
    ctx.rotate(tick / 40);
    for (let i = 0; i < 4; ++i) {
      const arc = new Path2D();
      arc.arc(0, 0, 28, -.45, .45);
      line(arc, '#133d51', 4);
      line(arc, '#ffed9c', 2.5);
      ctx.rotate(tau / 4);
    }
    ctx.restore();
  }

  function legend(g) {
    ctx.save();
    box(22, 20, 306, 78, 21, '#063447e8');
    ctx.fillStyle = '#fff2c8';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.fillText('Calico Shoal', 43, 63, 231);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillStyle = '#92deda';
    ctx.fillText('SCALLOP HUNT', 45, 83);
    sparkle(296, 54, 12, '#f9bb6b');
    sparkle(278, 72, 5, '#ffecbe');

    const found = g.sites.filter(s => s.found).length;
    box(790, 20, 212, 66, 21, '#063447ed');
    for (let i = 0; i < g.sites.length; ++i) {
      if (i < found) shell(818 + i * 31, 53, .87, '#ffac52', '#ffe3a1');
      else shell(818 + i * 31, 53, .8, '#144f61', '#4e8b91');
    }
    ctx.letterSpacing = '0px';
    ctx.fillStyle = '#fff2c8';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText(found + ' / 4', 940, 60);
    if (found === g.sites.length) {
      box(373, 561, 278, 56, 24, '#063447ee');
      ctx.font = 'italic bold 25px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Shoal complete!', 512, 596);
      sparkle(410, 589, 10, '#ffcc70');
      sparkle(614, 589, 10, '#ffcc70');
    }
    ctx.restore();
  }

  const speed = 3;
  const radius = 24;
  const contact = 15;
  const rise = 20;
  const duration = 40;
  const step = 1000 / 60;
  const inside = (g, s) => Math.hypot(s.x - g.x, s.y - g.y) <= radius;
  const point = (x, y) => ({ x: clamp(x, 146, 880), y: clamp(y, 182, 510) });

  function begin() {
    const sites = [[230, 350], [470, 350], [758, 242], [632, 476]].map(([x, y]) => ({
      x, y, open: false, found: false
    }));
    sites[0].found = true;
    const start = point(sites[0].x, sites[0].y);
    return {
      ...start, tick: 0, phase: rise, goal: null, sites,
      beds: [start], puffs: [{ ...start, tick: 0 }], bottom: null
    };
  }

  function disturb(g, nearby, landed) {
    const spot = point(g.x, g.y);
    g.puffs.push({ ...spot, tick: g.tick });
    if (landed) g.beds.push(spot);
    if (nearby) {
      nearby.open = true;
      if (landed) nearby.found = true;
    }
    g.bottom = null;
  }

  function steer(g, keys) {
    let dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    let dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
    let distance = speed;
    if (dx || dy) {
      g.goal = null;
    } else if (g.goal) {
      dx = g.goal.x - g.x;
      dy = g.goal.y - g.y;
      distance = Math.min(distance, Math.hypot(dx, dy));
      if (distance < speed) g.goal = null;
    }
    const size = Math.hypot(dx, dy);
    if (size) Object.assign(g, point(g.x + dx / size * distance, g.y + dy / size * distance));
  }

  function advance(g, keys) {
    ++g.tick;
    g.puffs = g.puffs.filter(p => g.tick - p.tick < 34);
    if (g.phase) g.phase = (g.phase + 1) % duration;
    else if (keys.has('Space')) {
      g.goal = null;
      g.phase = 1;
    } else steer(g, keys);
    const nearby = g.sites.find(s => !s.found && inside(g, s));
    const landed = g.phase === contact;
    if (landed || (nearby && !nearby.open)) disturb(g, nearby, landed);
  }

  function altitude(phase) {
    if (phase < contact) return 1 - ease(phase / contact);
    if (phase <= rise) return 0;
    return ease((phase - rise) / (duration - rise));
  }

  function render(g) {
    const lift = altitude(g.phase);
    if (g.bottom) ctx.putImageData(g.bottom, 0, 0);
    else ground(g);
    if (!g.bottom) g.bottom = ctx.getImageData(0, 0, width, height);
    shade(g, lift);
    for (const s of g.sites) {
      if (!s.found && inside(g, s)) aim(s, g.tick);
    }
    fish(50, 317, -1, g.tick);
    fish(391, 603, 1, g.tick + 85);
    fish(963, 270, -1, g.tick + 124);
    swim(g, lift);
    bubbles(g);
    legend(g);
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const sand = reef();
  const held = new Set();
  const moves = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);
  let game, paused, last, elapsed;

  function resume() {
    if (!paused) return;
    paused = false;
    last = performance.now();
    elapsed = 0;
  }

  function reset() {
    held.clear();
    game = begin();
    paused = true;
    render(game);
    resume();
  }

  function frame(keys) {
    advance(game, keys);
    render(game);
  }

  function animate(now) {
    if (!paused) {
      elapsed += clamp(now - last, 0, 100);
      last = now;
      while (elapsed >= step) {
        frame(held);
        elapsed -= step;
      }
    }
    requestAnimationFrame(animate);
  }

  document.getElementById('guide').innerHTML =
    '<strong>Tap or use arrows</strong> to steer the shadow. Dive inside a shell’s gold ring.';
  const dive = document.getElementById('dive');
  const restart = document.getElementById('reset');
  dive.innerHTML = 'Dive <kbd>Space</kbd>';
  restart.innerHTML = 'Reset <kbd>R</kbd>';
  restart.onclick = reset;
  dive.onclick = () => {
    resume();
    if (!game.phase) frame(new Set(['Space']));
  };
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    game.goal = point(
      (event.clientX - rect.left) * width / rect.width,
      (event.clientY - rect.top) * height / rect.height
    );
    resume();
  });
  window.addEventListener('keydown', event => {
    if (event.code === 'KeyR') return reset();
    if (!moves.has(event.code)) return;
    event.preventDefault();
    if (event.repeat) return;
    resume();
    held.add(event.code);
    if (!game.phase) frame(held);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());

  window.shoal = {
    replay(steps) {
      reset();
      paused = true;
      for (const { ticks, keys = [] } of steps) {
        if (!Number.isSafeInteger(ticks) || ticks < 0 || !Array.isArray(keys) ||
            keys.some(k => !moves.has(k))) throw new TypeError('Invalid swim input');
        const buttons = new Set(keys);
        for (let i = 0; i < ticks; ++i) frame(buttons);
      }
    }
  };

  reset();
  requestAnimationFrame(animate);
})();
