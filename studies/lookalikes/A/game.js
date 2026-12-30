(() => {
  'use strict';

  const canvas = document.getElementById('game');
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  const status = document.getElementById('status');
  const skyButtons = document.querySelectorAll('[data-sky]');
  const tau = Math.PI * 2;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const skies = {
    dawn: {
      x: 85, y: 86,
      air: ['#826790', '#e98981', '#ffbf81', '#ffdc9d'],
      haze: '#ffdfab', peaks: '#b96971', snow: '#ffc99d',
      ridges: ['#91546b', '#653e60', '#432e50'], ink: '#251f3b'
    },
    dusk: {
      x: 995, y: 86,
      air: ['#292653', '#674f87', '#df777f', '#ffab78'],
      haze: '#ffc08f', peaks: '#975371', snow: '#fd9a80',
      ridges: ['#744369', '#4e3560', '#302746'], ink: '#1a1936'
    }
  };

  let sky, tick, koi, lamps, target, lit, elapsed, frozen;
  const sparks = [];
  const held = new Set();

  function newFlight(name) {
    sky = skies[name];
    tick = lit = elapsed = 0;
    koi = { x: 540, y: 304, vx: 0, vy: 0, face: 1 };
    lamps = [[851, 304], [226, 410], [486, 154]].map(([x, y]) =>
      ({ x, y, home: y, ignition: null }));
    target = null;
    sparks.length = 0;
    held.clear();
    frozen = false;
    for (const button of skyButtons) {
      button.setAttribute('aria-pressed', button.dataset.sky === name);
    }
    status.textContent = 'Light all three lanterns. The clock starts when you move.';
  }

  function steerTo(x, y) {
    target = { x: clamp(x, 134, 946), y: clamp(y, 120, 466) };
  }

  function fly() {
    let dx = Number(held.has('R')) - Number(held.has('L'));
    let dy = Number(held.has('D')) - Number(held.has('U'));
    if (target) {
      dx = target.x - koi.x;
      dy = target.y - koi.y;
      if (distance(koi, target) < 3) {
        koi.x = target.x;
        koi.y = target.y;
        koi.vx = koi.vy = dx = dy = 0;
        target = null;
      }
    }
    if (dx !== 0) koi.face = Math.sign(dx);
    const speed = 4.5 / Math.max(target ? 39 : 1, Math.hypot(dx, dy));
    koi.vx += (dx * speed - koi.vx) * 0.25;
    koi.vy += (dy * speed - koi.vy) * 0.25;
    koi.x = clamp(koi.x + koi.vx, 134, 946);
    koi.y = clamp(koi.y + koi.vy, 120, 466);
    if (lit < lamps.length && (elapsed || dx || dy)) elapsed++;
  }

  function step() {
    tick++;
    fly();
    if (tick % 3 === 0 && Math.hypot(koi.vx, koi.vy) > 1) {
      sparks.push({ x: koi.x - 100 * koi.face, y: koi.y + 60 * (grain(tick) - 0.5), born: tick });
    }
    while (sparks.length && tick - sparks[0].born >= 42) sparks.shift();
    for (const lamp of lamps) {
      if (lamp.ignition === null && distance(koi, lamp) <= 46) {
        lamp.ignition = tick;
        lit++;
        status.textContent = lit === lamps.length
          ? 'The pass is alight! Restart to beat ' + seconds() + ' seconds.'
          : lit + ' of 3 alight. Visit the dark lanterns.';
      }
      const age = lamp.ignition === null ? 0 : tick - lamp.ignition;
      const rise = Math.min(age / 170, 1);
      lamp.y = lamp.home - (lamp.home - 83) * rise * (2 - rise)
        + Math.sin(tick / 33 + lamp.x) * 5;
    }
  }

  function seconds() {
    return (elapsed / 60).toFixed(2);
  }

  function colorRamp(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }

  function wash(y1, y2, colors) {
    return colorRamp(g.createLinearGradient(0, y1, 0, y2), colors);
  }

  function paint(shape, fill, stroke, weight) {
    if (fill) {
      g.fillStyle = fill;
      g.fill(shape);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = weight;
      g.stroke(shape);
    }
  }

  function path(d, fill, stroke, weight = 1) {
    paint(new Path2D(d), fill, stroke, weight);
  }

  function oval(x, y, rx, ry, fill, stroke, weight = 1) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, 0, 0, tau);
    paint(shape, fill, stroke, weight);
  }

  function halo(x, y, size, color) {
    const glow = g.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, color);
    glow.addColorStop(1, color.slice(0, 7) + '00');
    g.fillStyle = glow;
    g.fillRect(x - size, y - size, size * 2, size * 2);
  }

  function star(x, y, size, color) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    path('M0 -1 Q.09 -.12 .72 0 Q.09 .12 0 1 Q-.09 .12 -.72 0 Q-.09 -.12 0 -1Z', color);
    g.restore();
  }

  function grain(n) {
    const v = Math.sin(n * 73.617) * 7361.9;
    return v - Math.floor(v);
  }

  function cloud(x, y, scale, opacity) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    g.globalAlpha = opacity;
    path('M-170 6 Q-155 0 -98 -2 Q-86 -16 -55 -11 C-44 -38 12 -57 40 -23 Q75 -31 96 -9 Q146 -8 170 0 L39 3 Q-8 14 -134 10 L-73 6Z', sky.haze);
    path('M-28 18 Q65 9 124 14Z M-194 21 Q-146 15 -77 18Z M124 7 Q179 3 205 8Z', sky.haze);
    g.restore();
  }

  function atmosphere() {
    g.fillStyle = wash(0, 424, sky.air);
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < 114; i++) {
      const x = grain(i * 2) * width, y = grain(i * 2 + 1) * 238;
      const size = 1 + Math.sin(i + tick / 36) * 0.5;
      if (i % 10 === 1) star(x, y, size * 3.3, '#fff3cbcd');
      else oval(x, y, size * 0.7, size * 0.7, '#ffead4a1');
    }
    const { x, y } = sky;
    halo(x, y, 360, '#ffce7de3');
    halo(x, y, 146, '#ffe494b3');
    for (const radius of [48, 58, 95, 153]) {
      oval(x, y, radius, radius, null, '#ffecb94f');
    }
    oval(x, y, 36, 36, '#fff8ce');
    cloud(2, 150, 1.3, 0.42);
    cloud(230, 170, 0.6, 0.36);
    cloud(340, 60, 0.86, 0.17);
    cloud(955, 126, 1.5, 0.34);
    cloud(733, 166, 0.67, 0.24);
    cloud(36, 222, 1.35, 0.6);
    cloud(379, 270, 1, 0.46);
    cloud(685, 237, 1.21, 0.48);
    cloud(1060, 221, 1.4, 0.6);
    g.save();
    g.translate(620 + Math.sin(tick / 147) * 31, 110);
    path('M-1 4 q0 -6 -12 -9 q9 -1 14 4 q8 -5 13 -4 q-12 4 -15 9 M27 -8 q-4 -5 -10 -5 q5 -2 10 1 q5 -4 11 -3 q-8 2 -11 7 M55 1 q5 0 8 2 q5 -3 9 -2 q-6 1 -9 6 q-3 -4 -8 -6', '#61385a');
    g.restore();
  }

  const pine = new Path2D('M0 -100 L9 -71 L4 -74 L14 -50 L8 -53 L19 -28 L11 -32 L24 -9 L3 -13 L3 0 H-3 V-13 L-24 -9 L-10 -32 L-19 -28 L-8 -53 L-13 -50 L-4 -74 L-8 -71Z');

  function forest(base, color, tallest, count) {
    const hill = new Path2D();
    hill.moveTo(0, height);
    for (let i = 0; i <= count; i++) {
      const x = width * i / count;
      const y = base(x) + grain(i) * 8;
      const size = (0.18 + grain(i + 97) ** 2) * tallest / 100;
      hill.lineTo(x, y);
      g.save();
      g.translate(x, y + 4);
      g.scale(size, size);
      paint(pine, color);
      g.restore();
    }
    hill.lineTo(width, height);
    paint(hill, color);
  }

  function pagoda(x, y, scale) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    const color = sky.ridges[2];
    path('M-26 5 L-24 -65 L-2 -73 L-1 -122 L1 -122 L3 -73 L24 -65 L26 5Z', color);
    for (let i = 0; i < 4; i++) oval(0, -99 + i * 6, i + 1.7, 2, color);
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate(0, -69 + i * 23);
      g.scale(1 + i * 0.18, 1);
      path('M-35 -6 Q-29 3 -2 -12 L0 -18 L2 -12 Q29 3 35 -6 L31 1 L24 4 L21 8 H-21 L-24 4 L-31 1Z', color);
      for (let j = -2; j <= 2; j++) {
        g.fillStyle = '#ffc278';
        g.fillRect(6 * j - 1, 10, 3, 6);
      }
      g.restore();
    }
    g.restore();
  }

  function landscape() {
    const [far, middle, near] = sky.ridges;
    path('M0 302 L54 271 L101 281 L155 236 L179 244 L206 274 L253 293 L279 278 L324 235 L341 231 L355 209 L428 269 L453 276 L541 342 L586 318 L621 291 L664 304 L728 284 L813 248 L843 259 L912 199 L950 222 L977 265 L1002 278 L1080 220 V600 H0Z',
      wash(210, 419, [sky.peaks, sky.haze]));
    path('M155 236 L126 269 L162 249 L171 258 L179 244Z M355 209 L341 231 L324 235 L288 271 L339 243 L331 260 L365 232 L402 249Z M912 199 L844 259 L891 237 L878 261 L919 220 L930 238 L951 223Z', sky.snow);
    path('M355 209 L366 234 L386 258 L370 250 L394 280 L368 267 L482 351 L542 342 L453 276 L428 269Z M912 199 L928 240 L916 226 L955 288 L945 265 L985 307 L1002 278 L977 265 L950 222Z', '#672c583b');
    cloud(94, 322, 1.7, 0.51);
    cloud(481, 337, 1.25, 0.59);
    cloud(805, 296, 1.18, 0.47);
    path('M0 301 Q69 295 179 354 L207 357 L226 350 Q260 317 314 308 L340 325 Q423 357 531 399 Q603 338 694 313 L738 306 L815 333 L924 292 L949 316 L1001 311 L1080 273 V600 H0Z',
      wash(303, 445, [far, sky.peaks]));
    cloud(1000, 360, 1.28, 0.56);
    cloud(274, 388, 1.9, 0.48);
    cloud(663, 410, 1.3, 0.49);
    path('M0 347 Q115 351 209 423 Q247 393 356 383 Q474 391 520 434 Q717 355 764 356 Q844 360 921 399 Q993 347 1080 321 V600 H0Z',
      wash(340, 500, [middle, sky.peaks]));
    forest(x => 473 - Math.cos(x / 147) * 51 - Math.cos(x / 37) * 15, middle, 36, 186);
    pagoda(995, 421, 0.85);
    pagoda(80, 445, 0.53);
    forest(x => 419 + 111 * Math.sin(x / 330) + 12 * Math.sin(x / 53), near, 51, 146);
    forest(x => 484 + 83 * Math.sin(x / 369) - 13 * Math.sin(x / 69), sky.ink, 85, 107);
    g.fillStyle = wash(462, height, [sky.ink + '00', sky.ink + 'dc', sky.ink]);
    g.fillRect(0, 462, width, height - 462);
  }

  function drawLantern(lamp) {
    const on = lamp.ignition !== null;
    const age = tick - lamp.ignition;
    const ink = '#472338';
    g.save();
    g.translate(lamp.x, lamp.y);
    if (on) {
      halo(0, 0, 103 + 6 * Math.cos(age / 11), '#ffaf2fef');
      halo(0, 0, 72, '#ffe693e6');
    } else {
      halo(0, 0, 53, '#fbb469aa');
    }
    g.rotate(Math.sin(tick / 50 + lamp.x) * 0.07);
    path('M0 -28 V-40 Q-9 -45 0 -50 Q9 -45 0 -40 M0 29 L0 48', null, ink, 2);
    path('M-4 49 Q-5 55 -3 63 L0 62 L3 64 L6 60 Q3 54 4 49Z', '#cb4b34', ink, 1.6);
    oval(0, 47, 4, 4, '#ffd475', ink, 1.6);
    path('M-11 -35 H11 L16 -24 V25 L10 37 H-10 L-16 25 V-24Z', '#9b532f', ink, 2.5);
    const bulb = wash(-30, 30, on
      ? ['#ff8c38', '#ffeb84', '#fff6a7', '#ffa238']
      : ['#93344a', '#c35754', '#b74448', '#6f2c48']);
    oval(0, 0, 31, 32, bulb, ink, 3);
    for (const r of [11, 23]) oval(0, 0, r, 31, null, on ? '#c551315e' : '#7323409c', 1.5);
    for (const y of [-30, 30]) {
      oval(0, y, 16, 3.5, '#f4a452', ink, 2);
      oval(-3, y - 1, 8, 1, '#ffe799');
    }
    path('M0 -20 Q4 -6 17 0 Q4 6 0 20 Q-4 6 -17 0 Q-4 -6 0 -20Z',
      on ? '#ffb238' : '#622443', '#ffd07f', 1.7);
    star(0, 0, 12, on ? '#fffcdc' : '#ffcc77');
    if (on) {
      for (let i = 0; i < 14; i++) {
        const t = ((age + i * 31) % 98) / 98;
        const a = i * 2.4, r = 36 + 42 * t;
        star(r * Math.cos(a), r * Math.sin(a) - t * 20, 5 * (1 - t), '#fffac4');
      }
    }
    g.restore();
  }

  const outline = '#381d35';
  const ivory = '#fff6cf';

  function tail() {
    g.save();
    g.translate(-69, 0);
    g.rotate(0.11 * Math.sin(tick / 11));
    path('M12 0 C-13 -13 -16 -47 -61 -49 C-49 -30 -56 -13 -35 0 C-60 18 -43 38 -61 55 C-24 46 -12 29 -6 15Z',
      wash(-49, 55, ['#ffab42', '#f85b37', '#d13732', '#ff8741']), outline, 4);
    path('M2 0 Q-28 -17 -52 -41 M3 2 Q-24 14 -50 45 M-12 -4 L-44 -19 M-11 9 Q-32 17 -42 26', null, '#9e2b37', 2);
    path('M-45 -45 Q-39 -17 -19 -5 Q-41 -12 -55 -46Z M-46 22 Q-37 24 -20 12 Q-24 24 -49 36Z', ivory);
    g.restore();
  }

  function hull() {
    tail();
    path('M-53 -26 Q-52 -56 -74 -76 Q-1 -72 15 -39 M-59 22 Q-49 48 -66 73 Q-10 66 4 39',
      wash(-75, 74, ['#ff8740', '#c42e39', '#f65b30']), outline, 4);
    path('M-63 -70 Q-37 -60 -29 -41 M-38 -66 Q-16 -52 -12 -37 M-54 63 L-28 37 M-32 58 L-17 42', null, '#902736', 2);
    path('M-61 -70 Q-32 -65 -21 -55 Q-44 -60 -55 -54Z M-46 57 L-37 52 L-50 64 L-58 66Z', ivory);
    path('M-89 -7 C-57 -55 -17 -62 34 -55 Q85 -44 90 -6 Q104 2 89 6 Q80 46 17 56 C-30 61 -60 44 -89 12Z',
      wash(-55, 56, ['#ffcc68', '#ff9144', '#ee4d36', '#a62535', '#ffac4f']), outline, 4);
    path('M-81 5 Q-26 45 43 37 Q71 31 88 9 Q76 46 21 54 Q-52 62 -81 5', '#ffd279');
    path('M73 -33 Q39 -57 13 -45 C-4 -35 -52 -53 -73 -24 Q-24 -37 22 -26 Q54 -25 73 -33Z', '#fff0b5');
    path('M-62 -27 Q-80 -6 -64 27 M-73 -20 Q-86 -5 -74 20', null, '#9f3234', 2.7);
    path('M45 31 Q50 66 21 71 Q27 58 18 44Z', '#e34a32', outline, 3);
    path('M38 41 L30 62 M31 44 L28 52', null, '#ffad46', 2);
    oval(68, -13, 13, 14, '#ffc371', outline, 2.8);
    oval(71, -13, 9, 10, outline);
    oval(73, -17, 3.5, 3.5, '#fff6d2');
    path('M61 3 Q74 18 85 7 Q81 21 68 19 Q61 15 61 3Z', ivory);
    oval(62, 23, 3.5, 3, ivory);
    path('M83 -3 Q88 4 96 2', null, outline, 2.7);
  }

  function drawGlass(side) {
    oval(0, 0, 46, 46, wash(-46, 46,
      ['#1c1f48', '#17426a', '#147d94', '#36ccd1', '#a6f4d7']));
    path('M-42 11 C-22 8 -9 28 17 19 Q34 12 43 14 Q19 53 -16 36 Q-39 28 -42 11Z', '#36bbcf6b');
    path('M-35 21 Q-24 38 -1 39 M5 39 Q12 39 19 35', null, '#a6f9dbb0', 2.3);
    oval(0, 0, 43, 43, null, '#57dae489', 1.6);
    g.save();
    g.beginPath();
    g.arc(0, 0, 44, 0, tau);
    g.clip();
    g.scale(side, 1);
    halo(23, -24, 40, '#89f9ed8a');
    path('M5 -36 C16 -42 37 -25 37 -11 C37 -5 31 -4 28 -10 Q22 -25 6 -28 C1 -29 0 -34 5 -36Z', ivory);
    oval(35, 1, 3.7, 3.7, ivory);
    g.restore();
  }

  function bezel(sun, lamp, power) {
    oval(0, 0, 50, 50, null, outline, 14);
    const gold = colorRamp(g.createLinearGradient(36 * sun, -36, -36 * sun, 36),
      ['#fff3a2', '#ffbd52', '#c36427', '#793043', '#ffac53']);
    oval(0, 0, 50, 50, null, gold, 8);
    oval(0, 0, 45, 45, null, '#ffbc70', 1.4);
    if (power) {
      const reflection = g.createLinearGradient(0, 0, lamp * 51, 0);
      reflection.addColorStop(0, '#ff9c2800');
      reflection.addColorStop(1, '#ffdb6a');
      g.globalAlpha = power;
      oval(0, 0, 50, 50, null, reflection, 9);
      g.globalAlpha = 1;
    }
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12;
      oval(50 * Math.cos(a), 50 * Math.sin(a), 2, 2, '#ffe097', '#712f30', 1.2);
    }
  }

  function drawKoi() {
    const sun = Math.sign(sky.x - koi.x);
    const nearby = lamps.find(lamp => lamp.ignition !== null && distance(koi, lamp) < 205);
    const glow = nearby ? Math.sign(nearby.x - koi.x) || sun : sun;
    const power = nearby ? 1 - distance(koi, nearby) / 205 : 0;
    g.save();
    g.translate(koi.x, koi.y + 2.6 * Math.sin(tick / 17));
    g.save();
    g.scale(koi.face, 1);
    hull();
    g.restore();
    drawGlass(sun);
    bezel(sun, glow, power);
    g.restore();
  }

  function flightPanel() {
    for (let i = 0; i < lamps.length; i++) {
      const x = 40 + i * 33;
      g.save();
      g.translate(x, 558);
      if (i < lit) halo(0, 0, 26, '#ffad465e');
      path('M0 -14 L11 0 L0 14 L-11 0Z', i < lit ? '#ffbe66' : '#241c35', '#ffca87', 1.8);
      star(0, 0, 8, i < lit ? '#fff6cc' : '#71506a');
      g.restore();
    }
    g.fillStyle = '#ffeac8';
    g.font = 'bold 15px sans-serif';
    g.textAlign = 'left';
    g.fillText(lit + ' / 3   LANTERNS', 137, 564);
    if (lit === lamps.length) {
      g.textAlign = 'center';
      g.font = 'italic bold 29px Georgia, serif';
      g.fillText('Pass illuminated!', width / 2, 567);
      for (let i = 0; i < 46; i++) {
        const y = (grain(i) * 180 + tick * 0.55) % 180;
        star(grain(i + 50) * width, 520 - y, 4 * Math.sin(y * Math.PI / 180), '#ffd998');
      }
    }
    g.textAlign = 'right';
    g.font = 'bold 25px monospace';
    g.fillText(seconds() + ' s', width - 30, 567);
  }

  function draw() {
    g.lineJoin = g.lineCap = 'round';
    atmosphere();
    landscape();
    for (const lamp of lamps) drawLantern(lamp);
    if (target) {
      oval(target.x, target.y, 10, 10, null, ivory, 1.6);
      star(target.x, target.y, 6, ivory);
    }
    for (const spark of sparks) {
      const age = tick - spark.born;
      star(spark.x, spark.y - age * 0.5, 5 * (1 - age / 42), '#fff2ad');
    }
    drawKoi();
    flightPanel();
  }

  const arrows = { ArrowRight: 'R', ArrowLeft: 'L', ArrowUp: 'U', ArrowDown: 'D' };
  document.addEventListener('keydown', event => {
    const direction = arrows[event.key];
    if (!direction) return;
    event.preventDefault();
    frozen = false;
    target = null;
    held.add(direction);
  });
  document.addEventListener('keyup', event => held.delete(arrows[event.key]));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', event => {
    const rect = canvas.getBoundingClientRect();
    frozen = false;
    steerTo((event.clientX - rect.left) * width / rect.width,
      (event.clientY - rect.top) * height / rect.height);
  });
  for (const button of skyButtons) {
    button.addEventListener('click', () => newFlight(button.dataset.sky));
  }
  document.getElementById('restart').addEventListener('click', () => {
    newFlight(sky === skies.dawn ? 'dawn' : 'dusk');
  });

  window.replayFlight = (name, moves = []) => {
    if (!Object.hasOwn(skies, name)) throw new RangeError('Choose dawn or dusk.');
    newFlight(name);
    for (const { ticks, keys = '', to } of moves) {
      if (!Number.isSafeInteger(ticks) || ticks < 0) throw new RangeError('Use whole ticks.');
      held.clear();
      for (const key of keys) held.add(key);
      if (keys) target = null;
      if (to) steerTo(...to);
      for (let i = 0; i < ticks; i++) step();
    }
    held.clear();
    frozen = true;
    draw();
  };

  const frameTime = 1000 / 60;
  let last = performance.now(), remainder = 0;
  function frame(now) {
    remainder += Math.min(now - last, 100);
    last = now;
    while (remainder >= frameTime) {
      if (!frozen) step();
      remainder -= frameTime;
    }
    if (!frozen) draw();
    requestAnimationFrame(frame);
  }

  newFlight('dawn');
  draw();
  requestAnimationFrame(frame);
})();
