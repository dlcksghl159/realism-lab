(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const g = canvas.getContext("2d", { alpha: false });
  const W = canvas.width, H = canvas.height;
  const ink = "#13374b", paper = "#fff4d6";
  const pilots = [
    { name: "Pip", key: "f", heading: 1, color: "#f54c39", shade: "#bb322b", home: 316 },
    { name: "Kit", key: "j", heading: -1, color: "#1874e2", shade: "#134ba0", home: 804 }
  ];
  const duration = 464;
  const radius = 36;
  const interval = 1000 / 60;
  const tau = Math.PI * 2;

  let flight, paused = true, lastTime = 0, remainder = 0;

  function start(breeze, launched = true) {
    flight = {
      breeze, launched, tick: 0, receipt: null,
      planes: pilots.map(p => ({ ...p, x: 0, y: 0 })),
      towers: pilots.map(p => ({
        x: p.home, pilot: p, scan: { name: null, tick: -100 }
      }))
    };
    navigate();
  }

  function nearest(planes, x) {
    return planes.reduce((a, b) => Math.abs(a.x - x) < Math.abs(b.x - x) ? a : b);
  }

  function navigate() {
    const gust = flight.breeze * 48 * Math.sin(Math.PI * flight.tick / duration);
    for (const p of flight.planes) {
      p.x = W / 2 + p.heading * (2 * flight.tick - duration) + gust;
      const approach = (p.x - W / 2) / 176;
      p.y = 214 - p.heading * 82 * Math.exp(-approach * approach) + 3 * Math.sin(p.x / 38);
    }
    for (const tower of flight.towers) {
      const passing = nearest(flight.planes, tower.x);
      if (Math.abs(passing.x - tower.x) <= radius && tower.scan.name !== passing.name) {
        tower.scan.name = passing.name;
        tower.scan.tick = flight.tick;
      }
    }
  }

  function step() {
    flight.tick++;
    navigate();
  }

  function send(key) {
    if (!flight.launched || flight.receipt || flight.tick === duration) return;
    const tower = flight.towers.find(t => t.pilot.key === key);
    const plane = flight.planes.find(p => p.key === key);
    const offset = (plane.x - tower.x) * plane.heading;
    const distance = Math.abs(offset);
    const penalty = Math.round(60 * Math.max(0, distance - 1) / (radius - 1));
    const points = distance <= radius ? 100 - penalty : 0;
    flight.receipt = { tower, scan: { ...tower.scan }, tick: flight.tick, points, offset };
  }

  function shape(path, fill, outline, width = 2) {
    if (typeof path === "string") path = new Path2D(path);
    if (fill) {
      g.fillStyle = fill;
      g.fill(path);
    }
    if (outline) {
      g.lineWidth = width;
      g.strokeStyle = outline;
      g.stroke(path);
    }
  }

  function line(path, color, width) {
    shape(path, null, color, width);
  }

  function oval(x, y, rx, ry, fill, outline, width) {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, tau);
    shape(path, fill, outline, width);
  }

  function block(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }

  function fade(top, bottom, ...colors) {
    const gradient = g.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }

  function cloud(x, y, scale) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    shape("M-156 0 Q-148 -9 -111 -10 Q-105 -27 -77 -22 Q-69 -54 -24 -43 C-5 -85 66 -79 71 -32 Q102 -39 118 -12 Q149 -14 166 0Z", "#fff6d6");
    shape("M-125 0 Q-72 -12 -36 -11 C-20 -23 -8 -23 6 -21 C35 -39 56 -33 69 -20 Q87 -21 101 -9 Q119 -10 154 0Z", "#ffe1bd");
    line("M-184 9H-42 M82 8H202 M43 16H127", "#fff0cc", 4);
    g.restore();
  }

  function sky(t) {
    block(0, 0, W, 397, fade(0, 380, "#419aba", "#9bd4d4", "#ffdfad", "#ffae79"));
    const halo = g.createRadialGradient(560, 247, 74, 560, 247, 262);
    halo.addColorStop(0, "#fff4b9c0");
    halo.addColorStop(1, "#ffe6b500");
    block(290, 0, 540, 380, halo);
    oval(560, 247, 85, 85, "#ffefb4");
    const drift = t * flight.breeze / 14;
    cloud(63 + drift, 111, 1.21);
    cloud(392 + drift, 161, .51);
    cloud(973 + drift, 125, 1.11);
    cloud(751 + drift, 192, .54);
    cloud(206 + drift, 238, .89);
    cloud(556 + drift, 305, .56);
    cloud(1101 + drift, 224, .78);
    line("M263 52h69m9 0h27 M166 41h103 M652 101h103 M904 165h62 M476 268h64 M620 230h32", "#fff4d097", 3);
    for (let i = 0; i < 6; i++) {
      g.save();
      g.translate(683 + i * 19 + drift * 1.6, 64 + 19 * Math.sin(i * 1.37));
      const tilt = 3.2 * Math.sin(i + t * .09);
      line("M-7 " + tilt + "Q-3 -2 0 2 Q3 -2 7 " + tilt, "#296481", 1.7);
      g.restore();
    }
  }

  function coast() {
    shape("M0 342L190 250 236 268 292 255 397 311 454 293 478 312 517 322 544 342 602 324 657 330 736 282 809 294 965 224 1014 251 1120 203V367H0Z", "#cb9e93");
    shape("M292 255L361 318 397 311Z M454 293L448 322 466 312 491 327Z M736 282L693 325 752 302 808 294Z M965 224L921 271 984 252 1014 251Z", "#e8b296");
    shape("M0 195L92 225 160 271 205 265 307 328 381 314 424 342 481 357 532 362 657 352 765 322 797 326 875 292 903 303 993 265 1040 267 1120 223V377H0Z", "#698d9a");
    shape("M0 252L97 275 168 316 197 310 293 350 420 366H0Z M1120 241L1076 265 1036 264 994 286 902 314 853 340 786 347 754 369H1120Z", "#39768a");
    shape("M0 195L41 247 27 231 62 277 92 225Z M92 225L140 286 156 283 185 300 160 271Z M993 265L1051 249 1120 223 1057 265Z", "#80a6a8");
    for (const side of [1, -1]) {
      g.save();
      g.translate(side > 0 ? 0 : W, 0);
      g.scale(side, 1);
      for (let i = 0; i < 25; i++) {
        const x = 15 * i;
        const y = 304 + i * 2.5 + 6 * Math.sin(i * 3.4 + side);
        const width = 12 + (i * 7) % 10;
        const color = ["#fde0b2", "#f6b581", "#ffefc6", "#e89766"][i % 4];
        block(x, y, width, 82, color);
        block(x, y, width * .35, 82, "#3262804d");
        shape("M" + (x - 2) + " " + y + "l" + (width * .55) + " -7h4l" + (width * .5) + " 7Z", "#b95d48");
        for (let k = 0; k < 4; k++) {
          block(x + width * .48, y + 5 + k * 11, 4, 6, "#36607a");
        }
      }
      const steeple = side > 0 ? 117 : 176;
      block(steeple, 277, 21, 62, "#ffe7b7");
      block(steeple, 277, 7, 62, "#e8966c");
      oval(steeple + 10.5, 276, 12, 13, "#437487");
      block(steeple - 2, 276, 25, 5, "#ffda98");
      block(steeple + 9, 254, 3, 14, "#315468");
      oval(steeple + 11, 296, 5, 10, "#246079");
      shape("M0 305 Q42 301 75 335 Q110 327 135 346 Q197 344 227 365 H0Z", "#246074");
      const grove = side > 0 ? [12, 47, 55, 84, 97, 161] : [33, 68, 82, 89, 146, 208];
      for (const x of grove) {
        const base = 319 + x * .26;
        const h = 23 + (x * 7) % 28;
        oval(x, base - h / 2, 5, h / 2, "#215464");
        oval(x + 1.5, base - h * .63, 2.5, h * .36, "#2c6a72");
      }
      shape("M0 347L60 342 79 351 117 360 195 364 228 375H0Z", "#194757");
      g.restore();
    }
  }

  function sea(t) {
    block(0, 366, W, H - 366, fade(366, H, "#6cc1bf", "#248fa7", "#116981", "#104866"));
    block(0, 366, W, 2, "#fff1be");
    for (let i = 0; i < 220; i++) {
      const depth = (i * 47 % 199) / 199;
      const x = (i * 307 + t * (.04 + depth * .15)) % (W + 80) - 45;
      const y = 370 + 183 * depth * depth + Math.sin(i + t * .04);
      const bright = Math.abs(x - 554) < 38 + depth * 72;
      const tint = bright ? "#ffe1a0" : (i % 2 ? "#86d3c688" : "#164b6757");
      oval(x, y, 5 + (i % 9) * (1 + depth * 4), .7 + depth, tint);
    }
    for (let i = 0; i < 45; i++) {
      const wave = i * 4 + 1.3 * Math.sin(t * .1 + i);
      const x = 560 + Math.cos(i * 17.3) * (38 + i * .9);
      oval(x, 370 + wave, 15 + 15 * Math.sin(i * 8 + t * .06), 1.3, "#ffefb0");
    }
  }

  function sailboat(x, y, size, t) {
    g.save();
    g.translate(x, y + 1.4 * Math.sin(.055 * t + x));
    g.scale(size, size);
    oval(0, 4, 52, 3, "#b0e7d2");
    line("M-52 9H-12 M-23 14H11 M26 10H38", "#bce6cf", 2);
    shape("M-34 -6L38 -9 23 4H-22Z", ink);
    shape("M-30 -5L34 -7 29 -3H-27Z", "#ee734c");
    line("M3 -9V-70", ink, 2);
    shape("M-31 -12Q-5 -36 0 -66V-12Z", paper);
    shape("M7 -59Q13 -29 30 -15L7 -13Z", "#ffce92");
    shape("M2 -70L-15 -65 2 -63Z", "#d8523d");
    g.restore();
  }

  function agave(x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    for (let i = -3; i <= 3; i++) {
      g.save();
      g.rotate(i * .37);
      const h = 47 + 14 * Math.cos(i * 8);
      shape("M0 0Q-13 -18 0 -" + h + " Q11 -20 0 0", i % 2 ? "#224e56" : "#183c4c");
      line("M-2 -9L0 -" + (h - 7), "#31706b", 2);
      g.restore();
    }
    g.restore();
  }

  function shore() {
    shape("M0 476L39 480 72 507 132 513 168 536 205 532 248 560H0Z M1120 462L1089 477 1064 471 1018 515 987 512 957 528 888 560H1120Z", "#14384b");
    shape("M0 477L45 481 89 517 45 504 11 514Z M205 532L241 554 179 541Z M1120 462L1078 510 1025 512 1062 470 1080 476Z M990 510L1022 516 950 536Z", "#225368");
    agave(106, 530, 1.06);
    agave(27, 497, 1.87);
    agave(178, 552, .6);
    agave(1003, 536, 1.14);
    agave(1103, 501, 1.75);
  }

  function lighthouse(tower, t) {
    const { color, shade, heading } = tower.pilot;
    g.save();
    g.translate(tower.x, 0);
    g.scale(heading, 1);
    oval(0, 458, 121, 8, "#a5ddc5");
    oval(0, 454, 110, 7, "#226983");
    shape("M-111 456L-97 436 -66 416 -23 413 28 419 39 430 78 438 93 454 71 459 -54 460Z", "#163b51");
    shape("M-111 455L-96 435 -68 417 -45 421 -69 432 -75 445Z M33 457L45 440 72 440 89 454Z", "#2b5d6a");
    shape("M-96 435L-68 417 -45 421 -69 425Z M-42 455L-19 435 4 437 12 445 -22 443Z M38 431L78 438 60 438Z", "#3b7881");
    line("M-106 462H-66 M-76 468H-32 M4 460H53 M64 465H84", "#87d5c6", 2.5);
    shape("M-69 430H-27V397H-69Z", "#fce4ac", ink);
    block(-68, 404, 41, 5, "#e09b6d");
    shape("M-77 404L-64 388H-32L-22 404Z", shade, ink);
    shape("M-72 402L-62 389H-45L-57 402Z", color);
    block(-61, 413, 7, 9, ink);
    block(-47, 412, 10, 17, ink);
    line("M-64 384V355", ink, 2.4);
    const tail = -64 + 29 * heading * flight.breeze;
    shape("M-64 355L" + tail + " " + (361 + 2 * Math.sin(t * .18)) + "L-64 368Z", color, ink, 1.5);

    shape("M-16 332H16L30 427H-30Z", "#ffedc1", ink, 3);
    shape("M-19 350H19L22 371H-22Z M-24 389H24L27 410H-27Z", color);
    shape("M-16 333H-6L-13 427H-29Z", "#7834474d");
    shape("M-16 332H16L18 345H-18Z", ink);
    line("M-22 372H22 M-27 410H27", shade, 2);
    block(-3, 353, 6, 12, ink);
    block(-3, 376, 6, 10, ink);
    oval(0, 411, 7, 8, ink);
    block(-7, 410, 14, 18, ink);
    block(-31, 426, 62, 6, ink);

    shape("M-15 329H15V300H-15Z", "#ffca69", ink, 3);
    const light = 1 - Math.min(1, (t - tower.scan.tick) / 30);
    const glow = g.createRadialGradient(0, 313, 1, 0, 313, 35 + light * 18);
    glow.addColorStop(0, "#fff9b9");
    glow.addColorStop(1, "#fff5a100");
    block(-54, 256, 108, 108, glow);
    oval(0, 313, 6 + light * 4, 10, "#fffdd7");
    line("M-25 316V329 M-17 316V329 M17 316V329 M25 316V329 M-25 316H25", ink, 2.7);
    block(-28, 327, 56, 7, ink);
    shape("M-21 300L0 282 21 300Z", color, ink, 3);
    shape("M-20 299L0 282 -6 299Z", shade);
    line("M0 283V274", ink, 3);
    oval(0, 273, 3, 3, paper, ink, 1.8);
    g.restore();
  }

  function beam(tower) {
    g.save();
    g.translate(tower.x, 214);
    const p = tower.pilot;
    shape("M-36 -126H36V45L9 98H-9L-36 45Z", fade(-126, 98, "#ffffdc00", "#fff7cf80", "#fff8bbad"));
    line("M-36 -55V50 M36 -55V50", "#fff6d5cc", 2);
    const brackets = "M-24 -40H-36V-24 M24 -40H36V-24 M-24 40H-36V24 M24 40H36V24";
    line(brackets, paper, 8);
    line(brackets, p.shade, 4.5);
    shape("M-8 53H8L0 42Z", p.color, ink, 2);
    const elapsed = flight.tick - tower.scan.tick;
    if (elapsed < 30) {
      g.globalAlpha = 1 - elapsed / 30;
      oval(0, 0, 39 + elapsed, 39 + elapsed, null, paper, 5);
    }
    g.restore();
  }

  function postmark(receipt) {
    const age = flight.tick - receipt.tick;
    g.save();
    g.translate(receipt.tower.x, 214);
    g.rotate(-.24);
    const foil = "#ffbc1b";
    const bars = "M29 -12Q39 -18 50 -13T72 -13 M31 0Q41 -6 52 -1T74 -1 M29 12Q39 6 50 11T72 11";
    line(bars, ink, 6);
    line(bars, foil, 3);
    oval(0, 0, 31, 31, "#fff1b6", ink, 8);
    oval(0, 0, 31, 31, null, foil, 4);
    oval(0, 0, 24, 24, null, ink, 1.8);
    line("M-12 -1L-4 8 13 -8", ink, 10);
    line("M-12 -1L-4 8 13 -8", foil, 5);
    if (age < 42) {
      g.globalAlpha = 1 - age / 42;
      for (let i = 0; i < 14; i++) {
        g.rotate(tau / 14);
        const d = 39 + age * (i % 2 ? 1.6 : 1.2);
        block(-2, d, 4, 13, i % 3 ? paper : foil);
      }
    }
    g.restore();
  }

  function plane(p, t) {
    g.save();
    g.translate(p.x, p.y);
    g.scale(p.heading, 1);
    const { color, shade } = p;
    const flutter = 4 * Math.sin(t * .22);

    line("M-187 -6H-133 M-158 6H-102 M-113 -6H-84", "#fffbe9b0", 2.3);
    line("M-129 16H-92", "#fffbe979", 1.8);
    oval(53, -1, 8, 36, "#fffeeda6");
    oval(53, -1, 3, 34 * Math.abs(Math.cos(t * .32)), paper, ink, 1.4);
    line("M24 12L14 34 M-2 14L14 34", ink, 3);
    oval(14, 33, 8, 8, ink);
    oval(14, 33, 3, 3, "#a4c5ca");

    shape("M-59 1L-70 -27Q-71 -33 -63 -33H-55L-32 -4Z", color, ink, 3);
    line("M-64 -16L-50 -25", paper, 5);
    shape("M-49 -2L-73 -7Q-80 0 -69 3L-50 7Z", shade, ink, 2.5);
    shape("M8 -10L-14 -26Q-16 -31 -10 -31H13L37 -9Z", color, ink, 3);
    shape("M-7 -29H5L12 -23H0Z", paper);
    const scarf = "M-13 -19Q-25 " + (-21 + flutter) + " -42 " + (-20 - flutter) +
      "L-39 -16L-44 " + (-12 - flutter) + "Q-31 " + (-11 + flutter) + " -12 -12Z";
    shape(scarf, "#ffda79", ink, 1.5);
    oval(-9, -21, 12, 14, "#9f5736", ink, 2.8);
    oval(-6, -20, 9, 10, "#ffd398", ink, 1.6);
    line("M-19 -24H-6", paper, 3.2);
    oval(-1, -23, 6, 5, "#87d8da", ink, 2.7);
    line("M-3 -24L0 -26", "#fff4dc", 1.8);
    shape("M6 -11Q17 -38 22 -10Z", "#abebea", ink, 2.2);

    shape("M-65 1Q-65 -7 -43 -7L-14 -11Q9 -16 34 -13Q54 -8 45 9Q37 24 2 19L-49 7Z", color, ink, 3);
    shape("M-55 4Q-5 12 41 5Q39 20 6 18Z", shade);
    line("M-50 -3L-23 -6 M17 -9H28", "#fff2cd", 2.4);
    shape("M33 -14H42Q55 -3 44 13L34 16Q39 2 33 -14Z", "#ffc879", ink, 2.7);
    oval(52, -1, 7, 6, color, ink, 2.5);
    line("M24 -4V5 M29 -4V5", ink, 2);
    shape("M-13 -6H13V10H-13Z", paper, ink, 1.8);
    line("M-12 -5L0 4 12 -5", ink, 1.8);
    shape("M-6 13H26L-1 29Q-8 33 -28 29Q-33 27 -28 24Z", color, ink, 2.7);
    shape("M-20 21L-11 17L6 22L-2 27Z", paper);
    g.restore();
  }

  function medal(p) {
    g.save();
    g.translate(p.x, p.y - 76);
    shape("M-15 9L-19 34 -10 29 -4 36 1 15 6 36 12 29 20 34 15 8Z", "#ec6e2c", ink, 2.7);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      shape("M15 -8Q25 -6 40 -12Q39 -5 34 -3Q33 5 25 6Q24 10 15 10Z", paper, ink, 2.4);
      line("M34 -3L24 0 M27 5L22 6", ink, 1.7);
      g.restore();
    }
    oval(0, 0, 21, 21, "#ffbc1b", ink, 3);
    shape("M0 -14L4 -5 14 -4 7 3 9 13 0 8 -9 13 -7 3 -14 -4 -4 -5Z", paper, ink, 2.3);
    g.globalAlpha = .6 + .4 * Math.sin(flight.tick * .22);
    shape("M24 -32Q24 -23 31 -23Q24 -23 24 -14Q24 -23 17 -23Q24 -23 24 -32 M-24 10Q-24 17 -18 17Q-24 17 -24 24Q-24 17 -30 17Q-24 17 -24 10", paper);
    g.restore();
  }

  function draw() {
    const { tick, towers, planes, receipt } = flight;
    g.lineJoin = "round";
    g.lineCap = "round";
    sky(tick);
    coast();
    sea(tick);
    sailboat(480 + tick * .09, 413, .52, tick);
    sailboat(957 - tick * .12, 395, .36, tick);
    for (const tower of towers) {
      beam(tower);
      lighthouse(tower, tick);
    }
    sailboat(690 - tick * .12, 502, 1.06, tick);
    shore();
    if (receipt?.points) postmark(receipt);
    for (const p of planes) plane(p, tick);
    if (receipt?.points) {
      const carrier = planes.find(p => p.name === receipt.scan.name);
      medal(carrier);
    }
  }

  const pip = document.getElementById("pip");
  const kit = document.getElementById("kit");
  const launch = document.getElementById("launch");
  const result = document.getElementById("result");
  const wind = document.getElementById("wind");
  const action = document.getElementById("action");

  function present() {
    draw();
    const { launched, tick, breeze, receipt } = flight;
    const done = tick === duration;
    const score = receipt?.points;
    const status = !launched ? "Ready to fly" : score ? score + " / 100 pts" :
      receipt ? (receipt.offset < 0 ? "Too early" : "Too late") : done ? "Unsent" : "In flight";
    const direction = breeze === 1 ? "Wind east →" : "← Wind west";
    if (result.textContent !== status || wind.textContent !== direction) {
      result.textContent = status;
      wind.textContent = direction;
      action.textContent = launched ? "Fly again" : "Launch";
      pip.disabled = kit.disabled = !launched || !!receipt || done;
    }
  }

  function resume() {
    if (!flight.launched || flight.tick === duration) return;
    remainder = 0;
    lastTime = performance.now();
    paused = false;
  }

  function control(key) {
    if (key === " ") {
      start(flight.launched ? -flight.breeze : 1);
      resume();
    } else {
      send(key);
    }
    present();
  }

  function animate(time) {
    if (!paused && flight.tick < duration) {
      remainder += Math.max(0, time - lastTime);
      lastTime = time;
      if (remainder >= interval) {
        while (remainder >= interval && flight.tick < duration) {
          step();
          remainder -= interval;
        }
        present();
      }
    }
    requestAnimationFrame(animate);
  }

  function replay(tick, inputs = [], direction = "east") {
    if (!Number.isInteger(tick) || tick < 0 || tick > duration ||
        !["east", "west"].includes(direction)) throw new RangeError("Invalid flight");
    let previous = -1;
    for (const [at, key] of inputs) {
      if (!Number.isInteger(at) || at < 0 || at < previous || at > duration ||
          !["f", "j"].includes(key)) throw new RangeError("Invalid send");
      previous = at;
    }
    paused = true;
    start(direction === "east" ? 1 : -1);
    let next = 0;
    for (;;) {
      while (inputs[next]?.[0] === flight.tick) send(inputs[next++][1]);
      if (flight.tick === tick) break;
      step();
    }
    present();
  }

  start(1, false);
  present();
  window.airmail = { replay, resume };
  pip.addEventListener("click", () => control("f"));
  kit.addEventListener("click", () => control("j"));
  launch.addEventListener("click", () => control(" "));
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (!["f", "j", " "].includes(key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) control(key);
  });
  requestAnimationFrame(animate);
})();
