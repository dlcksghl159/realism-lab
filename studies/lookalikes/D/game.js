(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const g = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  const W = canvas.width, H = canvas.height, TAU = Math.PI * 2;
  const sites = {
    shelf:  { metres: 784,  opening: 404, shoulder: 4, side: -1, yaw: 0.31, pitch: 0.17 },
    trench: { metres: 1488, opening: 508, shoulder: 8, side:  1, yaw: -0.41, pitch: 0.24 }
  };
  const keys = { KeyF: "feed", ArrowLeft: "back", ArrowRight: "trim",
                 Space: "ping", KeyR: "reset", Digit1: "shelf", Digit2: "trench" };
  const controls = document.querySelectorAll("button");
  let run, backdrop, project;

  // One detent is 0.01 mm. The fixed face is at the station's cable marker.
  function loadSite(id) {
    if (!Object.hasOwn(sites, id)) throw new Error("Unknown station");
    const site = sites[id];
    run = { id, site, travel: 0, tick: 0, pulse: null };
    project = makeCamera(site);
    for (const button of document.querySelectorAll("nav [data-action]:not([data-action=reset])")) {
      button.setAttribute("aria-pressed", button.dataset.action === id);
    }
    backdrop = seascape(id === "trench");
  }

  function apply(action) {
    if (action === "reset") return loadSite(run.id);
    if (Object.hasOwn(sites, action)) return loadSite(action);
    const { opening, shoulder } = run.site;
    const remaining = opening - run.travel;
    if (action === "ping") {
      run.pulse = { tick: run.tick, sent: remaining === 0 };
      return;
    }
    let step;
    switch (action) {
      case "feed": step = Math.min(100, Math.max(0, remaining - shoulder)); break;
      case "trim": step = Math.min(1, remaining); break;
      case "back": step = -Math.min(1, run.travel); break;
      default: throw new Error("Unknown control");
    }
    if (step !== 0) {
      run.travel += step;
      run.pulse = null;
    }
  }

  function locateFaces() {
    const { metres, opening, side } = run.site;
    const anchor = metres * 100000;
    const mobile = anchor + side * (opening - run.travel);
    const centre = anchor + side * opening / 2;
    return side < 0 ? { left: mobile, right: anchor, centre }
                    : { left: anchor, right: mobile, centre };
  }

  const pickups = new Float64Array(2);

  function sampleInstrument(faces) {
    pickups[0] = faces.left;
    pickups[1] = faces.right;
    const span = faces.right - faces.left;
    const reading = (Math.round(span / 10) / 10).toFixed(1);
    return { reading, connected: pickups[0] === pickups[1] };
  }

  function gradient(ramp, colours) {
    colours.forEach((c, i) => ramp.addColorStop(i / (colours.length - 1), c));
    return ramp;
  }

  function vertical(y0, y1, ...colours) {
    return gradient(g.createLinearGradient(0, y0, 0, y1), colours);
  }

  function halo(x, y, radius, ...colours) {
    g.fillStyle = gradient(g.createRadialGradient(x, y, 0, x, y, radius), colours);
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function disc(x, y, radius, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(x, y, radius, 0, TAU);
    g.fill();
  }

  function box(x, y, width, height, radius, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, width, height, radius);
    g.fill();
  }

  function path(d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) { g.fillStyle = fill; g.fill(p); }
    if (stroke) { g.lineWidth = width; g.strokeStyle = stroke; g.stroke(p); }
  }

  function text(value, x, y, font, colour, align = "left", spacing = 0) {
    g.fillStyle = colour;
    g.textAlign = align;
    g.font = font;
    g.letterSpacing = spacing + "px";
    g.fillText(value, x, y);
    g.letterSpacing = "0px";
  }

  // A deterministic scatter keeps each reef fixed while the equipment moves.
  function scatter(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function kelp(x, base, height, lean, colour, random) {
    g.fillStyle = colour;
    const bend = t => x + lean * t + 0.07 * height * Math.sin(6 * t);
    g.beginPath();
    for (let i = 0; i <= 9; i++) {
      const t = i / 9;
      g.lineTo(bend(t) - 4 * (1 - t), base - height * t);
    }
    for (let i = 9; i >= 0; i--) {
      const t = i / 9;
      g.lineTo(bend(t) + 4 * (1 - t), base - height * t);
    }
    g.fill();
    for (let i = 1; i < 13; i++) {
      const t = i / 13;
      const a = bend(t), b = base - height * t;
      const w = (i % 2 ? -1 : 1) * height * (0.05 + random() * 0.12);
      const h = height * (0.07 + random() * 0.16);
      g.beginPath();
      g.moveTo(a, b);
      g.bezierCurveTo(a + w * 0.1, b - h * 0.7, a + w, b - h * 0.4, a + w, b - h);
      g.bezierCurveTo(a + w, b - h * 0.25, a + w * 0.7, b, a, b);
      g.fill();
    }
  }

  function coral(x, y, size, colour, random) {
    g.lineCap = "round";
    g.strokeStyle = colour;
    function branch(a, b, angle, length, depth) {
      const u = a + length * Math.sin(angle);
      const v = b - length * Math.cos(angle);
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo((a + u) / 2, b - length * 0.3, u, v);
      g.lineWidth = depth * 1.4 + 1.2;
      g.stroke();
      if (!depth) return;
      branch(u, v, angle * 0.8 - random() * 0.8, length * 0.76, depth - 1);
      branch(u, v, angle * 0.8 + random() * 0.8, length * 0.72, depth - 1);
    }
    branch(x, y, 0, size, 5);
    g.lineCap = "butt";
  }

  function seascape(deep) {
    const random = scatter(deep ? 919 : 223);
    const water = deep ? ["#196082", "#125078", "#10335c", "#091a35"]
                       : ["#197a88", "#116071", "#09415c", "#061f32"];
    g.fillStyle = vertical(0, 580, ...water);
    g.fillRect(0, 0, W, H);
    const sun = deep ? 713 : 458;
    halo(sun, -15, 560, deep ? "#8fdeffdc" : "#8ffeddcc", "#66eee533", "#58bdd400");
    for (let i = 0; i < 48; i++) {
      const x = sun + (random() - 0.5) * 620;
      const w = 4 + random() ** 3 * 130;
      const drift = (x - sun) * 1.5 - 130;
      g.globalAlpha = random() * 0.17;
      g.fillStyle = vertical(0, 500, "#c4fff7", "#b4ffff00");
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + w, 0);
      g.lineTo(x + drift + w * 2.4, 530);
      g.lineTo(x + drift, 530);
      g.fill();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 300; i++) {
      const x = random() * W, y = 83 * random() ** 2;
      g.fillStyle = "#dfffff14";
      g.beginPath();
      g.ellipse(x, y, random() * 45, 0.5 + random() * 1.7, -0.045, 0, TAU);
      g.fill();
    }
    const reef = deep ? ["#113757", "#0a2948", "#0b2139", "#071727"]
                      : ["#125366", "#0a3b50", "#082e42", "#061e2c"];
    for (let i = 0; i < 4; i++) {
      const height = x => 432 + i * 45 - 190 * (1 - i * 0.21) * ((x - 570) / 560) ** 2
        + 17 * Math.sin(x / 56 + i * 4) + 22 * Math.cos(x / 107 - i);
      g.fillStyle = reef[i];
      g.beginPath();
      g.moveTo(0, 600);
      for (let x = 0; x < W + 19; x += 18) g.lineTo(x, height(x) + random() * 14);
      g.lineTo(W, 600);
      g.fill();
      for (let j = 0; j < 45; j++) {
        const x = random() * W;
        kelp(x, height(x) + 19, 16 + random() ** 3 * 100, random() * 44 - 22, reef[i], random);
      }
    }
    for (const x of [95, 185, 225, 965, 1057, 1090]) {
      coral(x, 577, 21 + random() * 23, deep ? "#664875" : "#a05354", random);
    }
    for (let i = 0; i < 47; i++) {
      const x = i % 2 ? random() * 374 : W - random() * 310;
      kelp(x, 584, 20 + random() * 145, random() * 64 - 32, "#071e2d", random);
    }
    for (let i = 0; i < 1050; i++) {
      disc(random() * W, random() * 563, 0.35 + random() ** 4 * 1.7, "#bcfffa35");
    }
    g.fillStyle = vertical(0, 135, "#04182cad", "#04182c00");
    g.fillRect(0, 0, W, 135);
    g.fillStyle = vertical(453, 557, "#051a2c00", "#03142091");
    g.fillRect(0, 453, W, 104);
    return g.getImageData(0, 0, W, 558);
  }

  function manta(x, y, scale, phase, alpha) {
    g.save();
    g.translate(x, y + Math.sin(phase) * 3.4);
    g.scale(scale, scale);
    g.globalAlpha = alpha;
    const wing = 1 + Math.sin(phase) * 0.1;
    path("M30 -1 Q103 -7 182 12 Q124 -7 30 -5", "#103b53");
    g.save();
    g.scale(1, wing);
    path("M-68 -10 Q-29 -55 41 -76 Q24 -54 33 -27 L50 -4Z", "#185169");
    path("M-50 -15 Q-24 -43 28 -67 Q-6 -42 5 -14Z", "#248092");
    g.restore();
    path("M-76 -9 Q-95 -9 -111 -18 Q-107 -6 -98 -3 Q-88 1 -104 9 " +
         "Q-92 16 -77 10 C-58 26 -12 17 7 8 Q35 4 64 -2 " +
         "Q17 -10 1 -18 Q-25 -30 -62 -16Z", "#113d53");
    path("M-95 8 Q-76 4 -50 6 L-23 17 Q-64 27 -78 10Z", "#5da7ac");
    g.save();
    g.scale(1, wing);
    path("M-66 -2 C-53 36 -17 52 61 67 Q29 39 36 25 Q43 7 54 -1 " +
         "Q15 3 -15 -10 Q-42 -7 -66 -2", "#123c53");
    path("M-65 0 Q-55 39 51 64 Q-31 51 -65 0", "#76cdcc");
    path("M-38 -3 Q-7 4 28 15 L16 19 Q-18 12 -38 -3", "#1f586e");
    for (let i = 0; i < 18; i++) {
      disc(-35 + i * 3.8, 9 + Math.sin(i * 44) * 5 + i * 1.7, i % 3 + 0.5, "#3d8797");
    }
    g.restore();
    disc(-71, -6, 2.5, "#99dee1");
    g.restore();
  }

  function seaLife(time) {
    const deep = run.id === "trench";
    const sway = 17 * Math.sin(time / 7);
    manta(deep ? 392 : 680, 112, 0.48, time * 1.3 + 2, 0.48);
    manta((deep ? 636 : 474) - sway, 142, 1.02, time * 1.3, 0.82);
    const random = scatter(3597);
    for (let i = 0; i < 48; i++) {
      const u = random();
      const x = (i < 30 ? 80 : 705) + u * 355 - sway;
      const y = (i < 30 ? 135 : 478) + (random() - 0.5) * 79 + 27 * Math.sin(5 * u + 1.6);
      const s = 1 + random() * 3;
      g.save();
      g.translate(x, y + 4 * Math.sin(time * 1.4 + u * 20));
      g.rotate(-0.12 + 0.27 * Math.sin(u * 8));
      g.scale(s, s);
      path("M-3 0 Q-1 -1.8 2 0 L3.5 -1 L3.2 1 L2 0 Q-1 1.7 -3 0",
           i < 30 ? "#06334998" : "#73d6cc75");
      g.restore();
    }
    for (let i = 0; i < 56; i++) {
      const x = random() * W + Math.sin(time + i) * 5;
      const y = 565 - (random() * 565 + time * (6 + random() * 12)) % 565;
      const r = 1.1 + random() ** 3 * 6;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.strokeStyle = "#b6ffff54";
      g.lineWidth = 0.8;
      g.stroke();
      disc(x - r * 0.38, y - r * 0.5, 0.24 * r, "#dcffffaa");
    }
  }

  // Local coordinates are millimetres, with the cable along X and Y up.
  function makeCamera({ yaw, pitch }) {
    const sy = Math.sin(yaw), cy = Math.cos(yaw);
    const sp = Math.sin(pitch), cp = Math.cos(pitch);
    const eye = [86 * sy * cp, 86 * sp, 86 * cy * cp];
    function projectPoint(x, y = 0, z = 0) {
      const depth = 86 - x * sy * cp - y * sp - z * cy * cp;
      const scale = 2840 / depth;
      return {
        x: 580 + (x * cy - z * sy) * scale,
        y: 310 + ((x * sy + z * cy) * sp - y * cp) * scale,
        depth
      };
    }
    projectPoint.eye = eye;
    return projectPoint;
  }

  // Reflected sea, work lights and dark deck in brushed and polished finishes.
  const finishes = {
    copper: ["8a4227","e68848","854029","a04422","d66d32","ffb856","fff2b2","ec9444","ffda80"],
    chrome: ["537484","a5c5b9","344a56","384551","74929a","c2e0da","ffffea","a9c6c4","e3fbf1"],
    steel:  ["143442","355a67","102132","132837","253d50","476679","79999d","456578","889f9e"],
    rubber: ["0b2531","163042","061827","081825","122431","213645","344b57","1d384a","406170"],
    paint:  ["903c22","cb5c23","ad401d","cb4b1f","eb6023","ff872f","ffbb57","f98a33","ffcd67"],
    shell:  ["385968","8ca6a1","4a6670","69868b","a5b4a7","dddebb","fffad8","d6d9bd","fff6cd"],
    glow:   ["208d95","2fc9cb","237f91","209d9c","50e0d4","99f5df","dafff9","5fead9","b6fff4"]
  };
  const tones = [0, 0.09, 0.24, 0.37, 0.55, 0.72, 0.79, 0.87, 1];
  for (const key in finishes) {
    finishes[key] = finishes[key].map(hex => hex.match(/../g).map(byte => parseInt(byte, 16)));
  }

  function finish(name, nx, ny, nz) {
    const colours = finishes[name];
    const t = (ny + 1) * 0.5;
    let i = 1;
    while (i < tones.length - 1 && t > tones[i]) i++;
    const ratio = (t - tones[i - 1]) / (tones[i] - tones[i - 1]);
    const light = 1 + Math.abs(nx) * 0.28 + Math.min(0, nz) * 0.42;
    const rgb = colours[i].map((v, j) =>
      Math.round(light * (v * ratio + colours[i - 1][j] * (1 - ratio))));
    return "rgb(" + rgb.join(",") + ")";
  }

  // Each row takes the lathe profile to an axial distance and a new radius.
  const profile = [
    [0,.66,"copper"], [0,.71,"chrome"], [0,.93,"copper"], [0,.98,"chrome"],
    [0,1.08,"copper"], [.08,1.19,"copper"], [.29,1.19,"copper"], [.35,1.15,"copper"],
    [.44,1.15,"rubber"], [.49,1.19,"copper"], [.71,1.19,"copper"], [.78,1.12,"copper"],
    [2.21,1.12,"copper"], [2.24,1.18,"steel"], [2.58,1.18,"rubber"],
    [2.65,1.49,"chrome"], [2.76,1.61,"chrome"], [3.22,1.61,"chrome"], [3.28,1.53,"steel"],
    [3.42,1.53,"rubber"], [3.42,2.06,"steel"], [3.65,2.29,"steel"], [4.43,2.29,"steel"],
    [4.49,2.21,"rubber"], [4.76,2.21,"glow"], [4.82,2.32,"steel"], [5.15,2.32,"steel"],
    [5.18,2.85,"case"], [5.45,3.12,"case"], [8.86,3.12,"case"], [9.04,2.97,"case"],
    [9.04,2.89,"rubber"], [9.25,2.89,"rubber"], [9.35,3.19,"chrome"],
    [9.61,3.19,"chrome"], [9.7,3.32,"steel"], [10.14,3.32,"steel"], [10.22,3.17,"rubber"],
    [13.12,3.17,"steel"], [13.2,3.32,"steel"], [13.65,3.32,"steel"],
    [13.8,3.11,"rubber"], [13.85,2.8,"rubber"], [14.09,2.8,"rubber"],
    [14.25,2.95,"case"], [14.92,2.95,"case"], [15.1,2.69,"case"], [15.1,2.48,"rubber"],
    [16,2.48,"rubber"], [16.08,2.6,"steel"], [16.45,2.6,"steel"], [16.54,2.48,"rubber"],
    [17.36,2.48,"rubber"], [17.45,2.6,"steel"], [17.8,2.6,"steel"], [17.89,2.48,"rubber"],
    [30,2.48,"rubber"]
  ];

  function buildProbe(tip, side) {
    const parts = [];
    const { eye } = project;
    const steps = 48;
    const angle = TAU / steps;
    const mobile = side === run.site.side;
    function vertex(u, r, a) {
      return project(tip + side * u, r * Math.cos(a), r * Math.sin(a));
    }
    function add(points, colour, bias = 0) {
      const outline = new Path2D();
      let depth = 0;
      for (const p of points) {
        outline.lineTo(p.x, p.y);
        depth += p.depth;
      }
      outline.closePath();
      parts.push({ outline, colour, depth: depth / points.length - bias });
    }
    let u = 0, r = 0;
    for (const [v, s, material] of profile) {
      const finishName = material === "case" ? (mobile ? "paint" : "shell") : material;
      const norm = Math.hypot(v - u, s - r);
      const nx = side * (r - s) / norm;
      const radial = (v - u) / norm;
      for (let i = 0; i < steps; i++) {
        const a = i * angle;
        const ny = radial * Math.cos(a + angle / 2);
        const nz = radial * Math.sin(a + angle / 2);
        const facing = nx * (eye[0] - tip - u * side) + ny * eye[1] + nz * eye[2] - radial * r;
        if (facing <= 0) continue;
        const strip = [vertex(u,r,a), vertex(v,s,a), vertex(v,s,a+angle), vertex(u,r,a+angle)];
        add(strip, finish(finishName, nx, ny, nz));
      }
      u = v;
      r = s;
    }

    // Stencilled arrows and grip slots wrap around the sleeves.
    for (let i = 1; i < 21; i++) {
      const a = i * angle, b = a + angle;
      for (const start of [5.76, 6.73, 7.70]) {
        const offset = t => 1.12 * Math.abs(t - 1.44);
        const stripe = (t, w) => vertex(start + offset(t) + w, 3.13, t);
        if (a > 0.81 && b < 2.22) {
          add([stripe(a,0),stripe(a,.44),stripe(b,.44),stripe(b,0)],
              mobile ? "#ffedba" : "#1c3846", 0.7);
        }
      }
      if (i % 3 === 1) {
        add([vertex(10.5,3.18,a),vertex(12.8,3.18,a),vertex(12.8,3.18,b),vertex(10.5,3.18,b)],
            "#071c2b", 0.7);
      }
    }
    for (const a of [0.33, 1.17, 2.01, 2.85]) {
      for (const [radius, colour] of [[.23,"#142731"],[.17,"#9cafa9"],[.095,"#122735"]]) {
        const hex = Array.from({ length: 6 }, (_, i) =>
          vertex(4.03 + radius * Math.sin(i * TAU / 6), 2.31, a + radius / 2.31 * Math.cos(i * TAU / 6)));
        add(hex, colour, .5 - radius);
      }
    }
    return parts.sort((a, b) => b.depth - a.depth);
  }

  function drawProbes(left, right) {
    if (!run.mesh || run.mesh.travel !== run.travel) {
      const pair = [buildProbe(left, -1), buildProbe(right, 1)];
      if (project.eye[0] < 0) pair.reverse();
      run.mesh = { travel: run.travel, pair };
    }
    g.lineJoin = "round";
    g.lineWidth = .9;
    for (const probe of run.mesh.pair) {
      for (const { outline, colour } of probe) {
        g.fillStyle = g.strokeStyle = colour;
        g.stroke(outline);
        g.fill(outline);
      }
    }
  }

  function guide(left, right) {
    const a = project(left), b = project(right);
    const centre = (a.x + b.x) / 2;
    const floor = 418;
    g.save();
    g.strokeStyle = "#d9fbff9c";
    g.setLineDash([4, 4]);
    for (const p of [a, b]) {
      g.beginPath();
      g.moveTo(p.x, p.y + 50);
      g.lineTo(p.x, floor + 7);
      g.stroke();
    }
    g.setLineDash([]);
    box(a.x, floor - 1, b.x - a.x, 2, 1, "#dfffffd6");
    for (const side of [-1, 1]) {
      g.save();
      g.translate(side < 0 ? a.x : b.x, floor);
      g.scale(side, 1);
      path("M3 0 L17 -7 L17 7 Z", side === run.site.side ? "#ffb650" : "#f4f4dc");
      g.restore();
    }
    if (run.pulse) {
      const { sent, tick } = run.pulse;
      const elapsed = run.tick - tick;
      if (sent) {
        for (let i = 0; i < 4; i++) {
          const radius = 14 + elapsed * 4 - i * 48;
          if (radius <= 0 || radius >= 380) continue;
          g.globalAlpha = 1 - radius / 380;
          g.beginPath();
          g.arc(centre, 310, radius, 0, TAU);
          g.strokeStyle = "#70ffe9";
          g.lineWidth = 4;
          g.stroke();
        }
        g.globalAlpha = 1;
        halo(centre, 310, 147, "#91fff595", "#39ffec00");
      }
      g.translate(centre, 473);
      disc(0, 0, 25, "#061d2e");
      disc(0, 0, 21, sent ? "#4cfaba" : "#ff7860");
      g.lineCap = "round";
      path(sent ? "M-9 0 L-2 7 L11 -8" : "M-7 -7 L7 7 M7 -7 L-7 7", null, "#082237", 4.5);
    }
    g.restore();
  }

  function title() {
    g.save();
    g.translate(58, 54);
    disc(0, 0, 25, "#ffbb64");
    g.lineCap = "round";
    for (const y of [-7, 0, 7]) {
      g.translate(0, y);
      path("M-14 2 C-4 2 -7 -6 1 -1 Q9 4 14 -2", null, "#102738", 3.3);
      g.translate(0, -y);
    }
    g.restore();
    text("TIDEWIRE", 96, 56, "900 31px 'Segoe UI',sans-serif", "#fff6dc", "left", 3.4);
    const marker = String(run.site.metres).padStart(4, "0");
    text("SUBSEA RELAY   /   " + marker + " m", 98, 77,
         "bold 12px Consolas,monospace", "#a9e3e7", "left", 1.45);
  }

  function lamp(x, y, connected) {
    const glass = connected ? ["#b0ffd4","#48ffab","#18cf85","#0d795e"]
                            : ["#ffed9b","#ffbb41","#ff9427","#a04314"];
    disc(x, y, 47, vertical(y-47,y+47,"#06131f","#608292"));
    disc(x, y, 44, vertical(y-44,y+44,"#64838c","#203342","#112634"));
    disc(x, y, 38, "#07171d");
    halo(x, y, 60, glass[2] + "a8", glass[2] + "4b", glass[2] + "00");
    disc(x, y, 34, gradient(g.createRadialGradient(x-4,y-7,1,x,y,37), glass));
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(x, y, 8 + 5.5 * i, 0, TAU);
      g.lineWidth = 1.3;
      g.strokeStyle = "#ffffff40";
      g.stroke();
    }
    g.save();
    g.translate(x, y);
    path("M-24 -8 Q-14 -33 15 -22 Q-9 -22 -24 -8", "#fffde3b9");
    g.restore();
  }

  function digit(x, y, value) {
    const map = ["abcdef","bc","abged","abgcd","fgbc","afgcd","afgecd","abc","abcdefg","abcdfg"];
    const on = map[Number(value)];
    const segments = [[5,0,26,6],[30,5,6,22],[30,33,6,22],[5,54,26,6],
                      [0,33,6,22],[0,5,6,22],[5,27,26,6]];
    segments.forEach(([a,b,w,h], i) => {
      box(x+a, y+b, w, h, 2, on.includes("abcdefg"[i]) ? "#bfffee" : "#14373f");
    });
  }

  function consolePanel({ reading, connected }) {
    g.fillStyle = vertical(558, H, "#2a4655", "#122d3d", "#102231");
    g.fillRect(0, 558, W, H - 558);
    box(0, 558, W, 2, 0, "#7b9ca3");
    box(0, 562, W, 3, 0, "#0f2636");
    for (const y of [577, 719]) {
      for (const x of [19, 1141]) {
        disc(x, y, 5, "#0a2333");
        disc(x, y, 3.5, "#597481");
        box(x-2.5, y-1, 5, 2, 1, "#172c3a");
      }
    }
    const label = "bold 13px 'Segoe UI',sans-serif";
    text("CONTACT", 96, 601, label, "#b6ced1", "center", 2.6);
    text("GAP", 259, 601, label, "#b6ced1", "center", 2.6);
    lamp(96, 659, connected);
    box(164,609,196,100,12,"#486573");
    box(164,608,196,99,12,"#061824");
    box(169,613,186,89,9,vertical(613,702,"#051823","#0e2c36"));
    digit(189,628,reading[0]);
    disc(237,684,4.3,"#bfffee");
    digit(249,628,reading[2]);
    text("mm", 300, 685, "bold 21px Consolas,monospace", "#8edbd2");
    box(386,582,2,130,1,"#102634");
    box(388,582,1,130,1,"#74939c63");
    const sent = run.pulse?.sent;
    const message = sent === true ? "Signal received. The relay is online."
                  : sent === false ? "Open circuit. Close the gap and try again."
                  : "Feed to the stop, trim to green, then ping.";
    const ink = sent === true ? "#7bffd0" : sent === false ? "#ffad91" : "#e0eeea";
    text(message, 415, 602, "600 19px 'Segoe UI',sans-serif", ink);
  }

  function draw() {
    const faces = locateFaces();
    const left = (faces.left - faces.centre) / 100;
    const right = (faces.right - faces.centre) / 100;
    g.putImageData(backdrop, 0, 0);
    g.save();
    g.beginPath();
    g.rect(0,0,W,558);
    g.clip();
    seaLife(run.tick / 60);
    drawProbes(left, right);
    guide(left, right);
    title();
    g.restore();
    consolePanel(sampleInstrument(faces));
  }

  let playing = true;
  let last = performance.now();

  function frame(now) {
    if (playing) {
      const count = Math.floor((now - last) * 60 / 1000);
      if (count >= 2) {
        run.tick += count;
        last += count * 1000 / 60;
        draw();
      }
    }
    requestAnimationFrame(frame);
  }

  function input(action) {
    playing = true;
    last = performance.now();
    apply(action);
    draw();
  }

  for (const button of controls) {
    button.addEventListener("click", () => input(button.dataset.action));
  }
  window.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const action = keys[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) input(action);
  });

  window.tidewire = {
    replay(site, sequence = []) {
      playing = false;
      loadSite(site);
      for (const item of sequence) {
        if (Number.isSafeInteger(item) && item >= 0) run.tick += item;
        else apply(item);
      }
      draw();
    }
  };
  loadSite("shelf");
  draw();
  requestAnimationFrame(frame);
})();
