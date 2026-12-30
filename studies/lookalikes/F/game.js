(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const { width: W, height: H } = canvas;
  const action = document.getElementById("action");
  const TAU = Math.PI * 2;
  const CROSSING = 120, PEAK = 192, END = 300;

  function newRun(direction = 1) {
    return { direction, bank: 1, tick: 0, sailing: false, shot: null };
  }

  let run = newRun();

  function press(code) {
    if (code === "ArrowRight") run = newRun(1);
    if (code === "ArrowLeft") run = newRun(-1);
    if (code === "KeyR") run = newRun();
    if (code === "KeyV") run.bank *= -1;
    if (code === "Space") {
      if (run.shot !== null || run.tick === END) run = newRun(run.direction);
      if (!run.sailing) run.sailing = true;
      else run.shot = run.tick;
    }
  }

  function step() {
    if (!run.sailing) return;
    run.tick++;
    if (run.tick === CROSSING) run.bank *= -1;
    if (run.tick === END) run.sailing = false;
  }

  const light = tick => Math.max(0, 1 - Math.abs(tick - PEAK) / 50);

  // World axes are east, up and south. One unit is a metre.
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const times = (a, n) => a.map(v => v * n);
  const unit = a => times(a, 1 / Math.hypot(...a));

  function crossing() {
    const { bank, direction, tick } = run;
    const x = direction * (tick - CROSSING) / 25;
    const center = [x, 0.025 * Math.sin(tick / 11), 0];
    const heading = [direction, 0, 0];
    const burner = [0, 3.24 + 0.08 * Math.sin(tick / 32), -1.7];
    const pivot = add(center, [0, 1.52, 0]);
    const aim = unit(sub(burner, pivot));
    return { center, heading, burner, aim, pivot, bank, tick };
  }

  const tilt = 0.13, focal = 940;
  const horizon = H / 2 - focal * Math.tan(tilt);

  function view({ center, bank }) {
    const yaw = bank > 0 ? 0.23 : Math.PI + 0.44;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const up = Math.cos(tilt), down = Math.sin(tilt);
    const focus = [center[0] * 0.55, 1.98, 0];

    return point => {
      const [x, y, z] = sub(point, focus);
      const near = x * s + z * c;
      const depth = 14.6 - near * up - y * down;
      const k = focal / depth;
      return [W / 2 + k * (x * c - z * s), H / 2 - k * (y * up - near * down), depth];
    };
  }

  function gradient(y0, y1, colors) {
    const fill = ctx.createLinearGradient(0, y0, 0, y1);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function box(color, x, y, w, h, radius = 0) {
    ctx.fillStyle = color;
    if (!radius) return ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function path(points) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
  }

  function panel(color, points, seam = 0) {
    path(points);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (seam) {
      ctx.strokeStyle = color;
      ctx.lineWidth = seam;
      ctx.stroke();
    }
  }

  function line(color, width, points) {
    path(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function oval(color, x, y, rx, ry = rx) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function glow(x, y, radius, color) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
    fill.addColorStop(0, color);
    fill.addColorStop(1, color.slice(0, 7) + "00");
    oval(fill, x, y, radius);
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function fir(x, y, size, color) {
    const wing = size / 4;
    panel(color, [[x, y - size], [x - wing * 0.65, y - size * 0.52],
      [x - wing * 0.4, y - size * 0.56], [x - wing, y - size * 0.23],
      [x - wing * 0.6, y - size * 0.26], [x - wing * 1.2, y], [x + wing, y],
      [x + wing * 0.5, y - size * 0.33], [x + wing * 0.85, y - size * 0.24],
      [x + wing * 0.38, y - size * 0.57], [x + wing * 0.6, y - size * 0.51]]);
  }

  function ridge(x, y, w, h, shadow, sunlit) {
    const local = points => points.map(([u, v]) => [x + u * w, y - v * h]);
    panel(shadow, local([[-1, 0], [-0.5, 0.58], [-0.4, 0.6], [0, 1],
      [0.12, 0.84], [0.16, 0.85], [0.4, 0.52], [0.5, 0.5], [1, 0]]));
    panel(sunlit, local([[-1, 0], [-0.5, 0.58], [-0.4, 0.6], [0, 1],
      [-0.19, 0.58], [-0.12, 0.62], [-0.31, 0.26], [-0.3, 0.43]]));
    panel(sunlit, local([[0.16, 0.85], [0.28, 0.57], [0.09, 0.31], [0.19, 0.6]]));
  }

  function landscape({ center, bank, tick }) {
    const coast = bank > 0;
    const rand = random(coast ? 46 : 220);
    const drift = -bank * center[0];
    const lightX = coast ? 277 : 861;
    box(gradient(0, horizon, coast ? ["#ee7770", "#ffb366", "#ffe7a3"]
      : ["#9b82c1", "#f69e94", "#ffe6a2"]), 0, 0, W, horizon + 2);
    if (coast) {
      glow(lightX, 126, 187, "#ffdd65ca");
      oval("#fff4be", lightX, 126, 59);
    } else {
      const stars = random(133);
      for (let i = 0; i < 66; i++) {
        oval("#ffeedda0", stars() * W, stars() * 96, 0.5 + stars());
      }
      glow(lightX, 87, 87, "#ffeedda8");
      oval("#fff1d7", lightX, 87, 31);
      oval("#f6dec5", lightX + 12, 78, 8);
      oval("#f6dec5", lightX + 4, 89, 4);
      oval("#f6dec5", lightX + 13, 100, 5);
    }
    for (let i = 0; i < 23; i++) {
      const x = rand() * W, y = 24 + rand() * 145, w = 26 + rand() * 111;
      panel("#ffeed073", [[x - w, y], [x - w * 0.2, y - 4], [x, y - 9],
        [x + w * 0.34, y - 6], [x + w * 0.44, y - 2], [x + w, y]]);
    }
    for (let x = -48; x <= W + 55; x += 105) {
      ridge(x + drift, 224, 165, 42 + rand() * 61, "#e38c83", "#ffc797");
    }
    ridge((coast ? 890 : 173) + drift * 2, 229, 327, 186, "#9e6787", "#ed9387");
    ridge((coast ? 704 : 480) + drift * 2, 229, 239, 123, "#9d6785", "#ed9a89");
    ridge(43 + drift * 2, 224, 180, coast ? 119 : 62, "#8b6281", "#ca777f");
    ridge(1125 + drift * 2, 221, 208, coast ? 112 : 122, "#815b81", "#d58086");
    for (let i = 0; i < 5; i++) {
      const x = lightX + 96 + 24 * i - (tick % 600) * 0.12;
      const y = 90 - i * 8 + Math.sin(i * 2) * 7;
      const f = 3 + 2 * Math.sin(tick / 13 + i);
      line("#764963", 1.5, [[x - 7, y - f], [x, y], [x + 6, y - f]]);
    }
    box(gradient(horizon, H, coast ? ["#ffcf8b", "#e78377", "#64738a", "#285b70", "#0e3248"]
      : ["#ffce93", "#d48790", "#677195", "#285972", "#0e3248"]),
      0, horizon, W, H);
    for (let i = 0; i < 640; i++) {
      const distance = rand() ** 1.6;
      const y = horizon + distance * 444;
      const x = rand() * (W + 180) - 90 + 10 * drift * distance + 5 * Math.sin(i + tick / 17);
      const w = (0.15 + rand()) * (18 + distance * 61);
      const flash = Math.abs(x - lightX) < 19 + 52 * rand() + distance * 110;
      box(flash ? (coast ? "#ffcf899e" : "#ffe9dd84") :
        (i % 2 ? "#ffd4a435" : "#442c6128"), x - w * 0.5, y, w, 1 + rand() * distance * 4);
    }
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side > 0 ? 0 : W, 0);
      ctx.scale(side, 1);
      for (let layer = 0; layer < 3; layer++) {
        const w = 456 - 142 * layer + 62 * rand() + side * drift * (3 + layer);
        const y = 222 + 37 * layer;
        const color = ["#71557a", "#484a68", "#23384e"][layer];
        const h = 86 + 31 * layer;
        panel(color, [[-1, y], [-1, y - h], [w * 0.48, y - h * 0.5],
          [w * 0.66, y - h * 0.27], [w, y]]);
        for (let i = 0; i < 55; i++) {
          const t = rand(), elevation = (1 - t) ** 1.4;
          fir(w * t, y - h * elevation * 0.7, (0.25 + rand()) * h * (elevation + 0.14), color);
        }
        for (let i = 0; i < 30; i++) {
          const u = rand();
          box(color + "55", -5, y + u * u * 85, (1 - u * 0.84) * w * rand(), 1 + 5 * rand());
        }
      }
      ctx.restore();
    }
  }

  // A surface of revolution. Each ring is [height, radius] in model space.
  function turn(project, profile, sides, paint, caps = []) {
    const rings = profile.map(([height, r]) => Array.from({ length: sides }, (_, i) => {
      const a = TAU * i / sides;
      return project([r * Math.cos(a), height, r * Math.sin(a)]);
    }));
    const patches = [];
    function patch(color, points) {
      const depth = points.reduce((sum, p) => sum + p[2], 0) / points.length;
      patches.push({ color, points, depth });
    }
    for (let j = 1; j < rings.length; j++) {
      for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides;
        patch(paint(j - 1, i), [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]]);
      }
    }
    patches.sort((a, b) => b.depth - a.depth);
    for (const { color, points } of patches) panel(color, points, 0.65);
    if (!caps.length) return;
    const first = project([0, profile[0][0], 0]);
    const last = project([0, profile.at(-1)[0], 0]);
    if (first[2] < last[2]) panel(caps[0], rings[0]);
    else panel(caps[1], rings.at(-1));
  }

  function balloon(project, { burner, tick }) {
    const local = p => project(add(burner, p));
    const [x, y] = local([0, 0, 0]);
    const power = light(tick);
    const dyes = ["#f1533d", "#fa9347", "#fff0b9", "#344259"];
    const shade = ["#ae3751", "#d45939", "#ebb378", "#263149"];
    const shape = [[0.32, 0.27], [0.38, 0.32], [0.88, 0.71], [1.35, 1.02],
      [1.48, 1.06], [1.93, 1.09], [2.29, 0.92], [2.56, 0.56], [2.64, 0.16]];
    for (const sign of [-1, 1]) {
      line("#483144", 1.6, [local([sign * 0.18, -0.07, 0]), local([sign * 0.31, 0.42, 0])]);
    }
    turn(local, shape, 16, (j, i) => {
      const palette = i % 8 < 1 || i % 8 > 5 ? shade : dyes;
      if (j === 0 || j === 7) return "#693b48";
      if (j === 3) return palette[3];
      return palette[[0, 2, 0, 1, 0, 2, 0, 1][i % 8]];
    });
    const belt = local([0, 1.41, 0]);
    for (let i = 0; i < 16; i++) {
      const angle = TAU * (i + 0.5) / 16;
      const gem = local([1.04 * Math.cos(angle), 1.41, 1.04 * Math.sin(angle)]);
      const size = belt[2] - gem[2];
      const [u, v] = gem;
      if (size > 0.28) {
        panel("#ffde87", [[u, v - 3.5], [u - size * 6, v], [u, v + 3.5], [u + size * 6, v]]);
      }
    }
    const crown = local([0, 2.64, 0]);
    oval("#773447", crown[0], crown[1], 11, 3);
    turn(local, [[-0.4, 0.14], [-0.17, 0.23], [-0.08, 0.23]], 8,
      (j, i) => j ? "#382e44" : i % 2 ? "#ab4f33" : "#e58a43");
    glow(x, y - 6, 17 + 86 * power, "#ffb13ec9");
    oval("#ffd66b", x, y - 5, 3 + 11 * power, 6 + 21 * power);
    oval("#fffece", x, y - 6, 1.8 + 6 * power, 3 + 13 * power);
    for (let i = 0; i < 17 * power; i++) {
      const a = i * 2.39 + tick / 60, r = 26 + (tick + i * 19) % 55;
      oval("#fff2a4", x + Math.cos(a) * r, y + Math.sin(a) * r, 1.6);
    }
  }

  function floats(project, bank, tick) {
    for (let i = -2; i <= 2; i++) {
      const [x, y, d] = project([6 * i, Math.sin(tick / 10 + i) * 0.034, bank * 3.75]);
      const k = 940 / d;
      oval("#1e2d4d7a", x, y, k * 0.33, 5);
      oval("#fff0ce8a", x, y + 3, k * 0.4, 1);
      oval("#223448", x, y - 4, k * 0.17, k * 0.095);
      box("#243047", x - 3, y - 0.26 * k, 6, 0.2 * k);
      oval("#fea85b", x, y - 0.26 * k, 5);
      if (!i) {
        glow(x, y - 0.26 * k, 38, "#ffca6ccc");
        oval("#fffeca", x, y - 0.26 * k, 3.5);
      }
    }
  }

  function wash(project, { center, tick }) {
    const [x, y, d] = project(center);
    oval("#19283b70", x, y + 4, 2310 / d, 22);
    const rand = random(163);
    for (let i = 0; i < 56; i++) {
      const [u, v] = project(add(center, [rand() * 4 - 2, 0, run.bank * (0.51 + rand() * 1.1)]));
      box(i % 3 ? "#1c314740" : "#ffdb9c73", u - 14, v, rand() * 42 + 4, 1 + rand() * 3);
    }
    if (!tick) return;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 104; i++) {
        const distance = ((rand() * 12 + tick / 25) % 12);
        if (distance > tick / 25 + 2) continue;
        const offset = side * (0.46 + rand() * 0.52 + distance * 0.15);
        const [u, v] = project(add(center, [-run.direction * distance, 0.035, offset]));
        oval(i % 3 ? "#ffefce8a" : "#fef6db", u, v, 3 + rand() * 23, 0.7 + rand() * 2);
      }
    }
  }

  function hull(project, { center, heading }) {
    const across = [-heading[2], 0, heading[0]];
    const ship = ([x, y, z]) => project(add(add(center, times(heading, x)), add([0, y, 0], times(across, z))));
    const side = ship([0, 0, 1])[2] < ship([0, 0, -1])[2] ? 1 : -1;
    const stations = [[-1.96, 0.61, 0.67], [-1.14, 0.77, 0.67], [0.74, 0.73, 0.68],
      [1.38, 0.56, 0.71], [2.59, 0.025, 0.91]];
    const rim = (u, w) => {
      const points = [];
      for (const sign of [-side, side]) {
        const edge = stations.map(([x, r, y]) => ship([x * w, y * u, r * sign * w]));
        points.push(...(sign === side ? edge.reverse() : edge));
      }
      return points;
    };
    const hullRings = [rim(0, 0.79), rim(0.25, 0.88), rim(0.78, 0.98), rim(0.9, 1), rim(1, 1)];
    const bands = ["#142f45", "#fff3cf", "#348089", "#eeb471"];
    const bow = ["#172e43", "#fa2443", "#ffedc8", "#ff8a49"];
    const faces = [];
    for (let i = 1; i < hullRings.length; i++) {
      const lo = hullRings[i - 1], hi = hullRings[i];
      for (let j = 0; j < hi.length; j++) {
        const k = (j + 1) % hi.length;
        const paint = j >= 3 && j <= 5 ? bow : bands;
        faces.push({ points: [lo[j], lo[k], hi[k], hi[j]], fill: paint[i - 1], z: hi[j][2] + hi[k][2] });
      }
    }
    for (const { points, fill } of faces.sort((a, b) => b.z - a.z)) panel(fill, points, 0.7);
    panel("#ffc979", hullRings.at(-1));
    panel("#ac6542", rim(1, 0.89));
    for (const a of [-1.12, -0.7, -0.28, 0.14, 0.56]) {
      const [x, y] = ship([a, 0.35, side * 0.72]);
      oval("#183546", x, y, 6.7, 7);
      oval("#43819a", x - 0.6, y - 0.7, 4);
      oval("#ffeacc", x - 2.1, y - 2.4, 1.4);
    }
    const rail = [1.02, 1.55, 2.16].map((u, i) => {
      const p = [u, 0.69 + i * 0.065, side * (0.56 - 0.204 * i)];
      const end = ship(add(p, [0, 0.25, 0]));
      line("#53374a", 2.8, [ship(p), end]);
      return end;
    });
    line("#53374a", 3.8, rail);
    line("#ffdd91", 1.1, rail);
    const [badgeX, badgeY, depth] = ship([1.78, 0.42, side * 0.32]);
    const badge = 68 / depth;
    panel("#ffebbb", [[badgeX, badgeY - 1.65 * badge], [badgeX + badge, badgeY],
      [badgeX, badgeY + 1.65 * badge], [badgeX - badge, badgeY]]);
    const motor = p => ship(add([-1.96, 0.62, 0], p));
    turn(motor, [[-0.41, 0.17], [0.01, 0.25], [0.09, 0.33], [0.36, 0.33], [0.42, 0.25]],
      10, (j, i) => j === 2 ? i % 2 ? "#45ebbb" : "#29dca4" : "#16334d", ["#173147", "#31556b"]);
    const [u, v] = motor([0, 0.42, 0]);
    const [a, b] = motor([0, 0.18, side * 0.34]);
    for (const offset of [-2, 2]) box("#1b6170", a - 7, b + offset, 14, 2, 1);
    oval("#ffe299", u, v, 7, 2.8);
  }

  function optics(project, { center, aim, pivot }) {
    const base = p => project(add(center, p));
    const footing = [[0.66, 0.68], [0.79, 0.68], [0.9, 0.59],
      [1.05, 0.54], [1.13, 0.57], [1.28, 0.35]];
    turn(base, footing, 14, (j, i) => {
      if (j === 2) return i % 2 ? "#2b5264" : "#223c52";
      return ["#1b3047", "#ffce69", "", "#ffb142", "#784344"][j];
    }, ["#18344b", "#163044"]);
    const lateral = unit([aim[2], 0, -aim[0]]);
    const normal = [-lateral[2] * aim[1], lateral[2] * aim[0] - lateral[0] * aim[2], lateral[0] * aim[1]];
    const tube = ([x, y, z]) => project(add(pivot, add(times(aim, y), add(times(lateral, x), times(normal, z)))));
    const pivotDepth = project(pivot)[2];
    const hinge = side => {
      const p = tube([0.43 * side, 0, 0]);
      line("#17344b", 12, [base([0, 1.04, 0]), p]);
      oval("#1a2c44", p[0], p[1], 12);
      oval("#ffd57a", p[0], p[1], 7);
      oval("#bf5c35", p[0], p[1], 3);
    };
    const side = tube([0.43, 0, 0])[2] < pivotDepth ? 1 : -1;
    hinge(-side);
    const profile = [[-0.5, 0.28], [-0.41, 0.42], [0.23, 0.42], [0.3, 0.31],
      [0.57, 0.31], [0.62, 0.34], [0.83, 0.34], [0.88, 0.3]];
    turn(tube, profile, 16, (j, i) => {
      const top = i > 7;
      const bands = ["#8f4440", top ? "#ffb63d" : "#ed772f", "#753c38",
        top ? "#2e4157" : "#19263f", "#f5c369", top ? "#cf87ff" : "#a855fa", "#152b44"];
      return bands[j];
    }, ["#995138", "#22355d"]);
    if (tube([0, 0.88, 0])[2] < pivotDepth) {
      const glass = (color, r, dx, dz) => panel(color, Array.from({ length: 24 }, (_, i) => {
        const a = i * TAU / 24;
        return tube([dx + r * Math.cos(a), 0.89, dz + r * Math.sin(a)]);
      }));
      glass("#6077b7", 0.256, 0, 0);
      glass("#152340", 0.221, 0, 0);
      glass("#e4f8fe", 0.063, -0.085, -0.09);
      glass("#afbbff", 0.034, 0.118, 0.075);
    }
    hinge(side);
  }

  function label(text, x, y, font, color, align = "left") {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  function instruments({ bank, tick }) {
    const shot = run.shot !== null;
    const ended = tick === END;
    const strength = light(run.shot ?? tick);
    const ink = "#fff2d4", accent = "#ffb567";
    const small = "bold 13px 'Segoe UI',sans-serif";
    const title = "bold 24px Georgia,serif";
    const status = shot ? Math.round(100 * strength) + " / 100"
      : ended ? "No shot" : run.sailing ? "Take photo" : "Cast off";
    const prompt = shot || ended ? "New run" : status;
    if (action.textContent !== prompt) action.textContent = prompt;
    box(gradient(503, H, ["#081f3000", "#0a2238da"]), 0, 503, W, H - 503);
    label(run.direction === 1 ? "EASTBOUND" : "WESTBOUND", 36, 583, small, accent);
    label(bank === 1 ? "South bank" : "North bank", 35, 615, title, ink);
    label(shot ? "EXPOSURE" : ended ? "FINISHED" : "ONE FRAME", W - 36, 583, small, accent, "right");
    label(status, W - 36, 615, title, ink, "right");
    const stop = run.shot ?? tick;
    const gauge = t => 341 + 438 * t / END;
    const x = gauge(stop);
    for (let t = 0; t <= END; t += 3) {
      const h = (t % 15 ? 5 : 10) + 15 * light(t);
      const color = light(t) > 0 ? accent : t <= stop ? ink : "#d6e9dd66";
      box(color, gauge(t) - 1, 599 - h / 2, 2, h);
    }
    const peak = gauge(PEAK);
    panel(ink, [[peak, 580], [peak - 5, 575], [peak, 570], [peak + 5, 575]]);
    if (strength) glow(x, 599, 46, "#ffab4fc9");
    box(ink, x - 2.5, 582, 5, 34, 2.5);
    if (shot && tick - stop < 12) {
      ctx.globalAlpha = 0.93 * (1 - (tick - stop) / 12);
      box("#fffbf2", 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  function draw() {
    const scene = crossing();
    const project = view(scene);
    landscape(scene);
    balloon(project, scene);
    floats(project, -run.bank, run.tick);
    wash(project, scene);
    hull(project, scene);
    optics(project, scene);
    floats(project, run.bank, run.tick);
    instruments(scene);
  }

  let frozen = false, previous = 0, credit = 0;
  function live(code) {
    frozen = false;
    previous = performance.now();
    press(code);
    draw();
  }

  const controls = [...document.querySelectorAll("[data-code]")];
  for (const button of controls) {
    button.addEventListener("click", () => live(button.dataset.code));
  }
  window.addEventListener("keydown", event => {
    if (!controls.some(b => b.dataset.code === event.code)) return;
    event.preventDefault();
    if (!event.repeat) live(event.code);
  });

  // Input pairs are [elapsed tick, KeyboardEvent.code]. Tick zero is before step one.
  window.replay = (ticks, events = []) => {
    frozen = true;
    credit = 0;
    run = newRun();
    let next = 0;
    for (let t = 0; t <= ticks; t++) {
      if (t) step();
      while (events[next]?.[0] === t) press(events[next++][1]);
    }
    draw();
  };

  function animate(now) {
    if (!frozen && run.sailing) {
      credit += Math.max(0, Math.min(now - previous, 250)) * 60 / 1000;
      if (credit >= 1) {
        while (credit >= 1) {
          step();
          credit--;
        }
        draw();
      }
    }
    previous = now;
    requestAnimationFrame(animate);
  }

  draw();
  requestAnimationFrame(animate);
})();
