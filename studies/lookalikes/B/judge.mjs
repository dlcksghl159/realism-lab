async function snapshot(take) {
  if (take) window.airmail.replay(...take);
  // A held replay may queue its draw for the next paint.
  await new Promise(requestAnimationFrame);
  const c = document.getElementById("game");
  const stride = c.width * 4;
  const copy = document.createElement("canvas");
  copy.width = c.width;
  copy.height = c.height;
  const ctx = copy.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(c, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const pixel = (x, y) => stride * y + x * 4;
  const ink = i => data[i] < 84 && data[i + 1] < 109 && data[i + 2] < 133;
  const cream = i => data[i] > 228 && data[i + 1] > 207 && data[i + 2] > 150;
  const gold = i => data[i] > 223 && data[i + 1] > 154 && data[i + 1] < 215 && data[i + 2] < 86;
  const red = i => data[i] > 167 && data[i + 1] < 115 && data[i + 2] < 101;
  const blue = i => data[i] < 75 && data[i + 1] > 55 && data[i + 1] < 148 && data[i + 2] > 143;

  function count(cx, cy, r, color, inner = 0) {
    let n = 0;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (d <= r * r && d >= inner * inner && color(pixel(cx + x, cy + y))) n++;
      }
    }
    return n;
  }

  // Look for the envelope frame and both painted sides of the fuselage.
  const planes = {};
  const edge = (i, step) => ink(i) || ink(i - step) || ink(i + step);
  for (let y = 116; y <= 310; y++) {
    for (let x = 65; x < c.width - 65; x++) {
      if (!edge(pixel(x, y - 6), stride) || !edge(pixel(x, y + 10), stride) ||
          !edge(pixel(x - 13, y + 2), 4) || !edge(pixel(x + 13, y + 2), 4) ||
          !cream(pixel(x - 8, y + 6)) || !cream(pixel(x + 8, y + 6))) continue;
      const left = pixel(x - 17, y), right = pixel(x + 17, y);
      const id = red(left) && red(right) ? "f" : blue(left) && blue(right) ? "j" : null;
      if (!id || planes[id] || count(x, y, 46, id === "f" ? red : blue) < 700) continue;
      const above = y - 76;
      // The pilot's head sits nine pixels aft of the envelope. Locate the
      // disc first so both cockpit and envelope alignment work in either wind.
      let sum = 0, n = 0;
      for (let u = x - 33; u <= x + 33; u++) {
        for (let v = above - 23; v <= above + 23; v++) {
          if (gold(pixel(u, v))) { sum += u; n++; }
        }
      }
      const cx = n > 390 && Math.abs(sum / n - x) <= 12 ? Math.round(sum / n) : x;
      const face = count(cx, above, 22, gold);
      const star = count(cx, above, 11, cream);
      const wings = count(cx - 28, above, 8, cream) + count(cx + 28, above, 8, cream);
      const tails = count(cx - 11, above + 25, 8, red) + count(cx + 11, above + 25, 8, red);
      planes[id] = { x, y, cx, face, star, wings, tails };
    }
  }
  const light = i => data[i] > 248 && data[i + 1] > 242 && data[i + 2] > 191;
  const flash = i => data[i] > 247 && data[i + 1] > 236 && data[i + 1] < 249 &&
    data[i + 2] > 205 && data[i + 2] < 222;
  const stamps = [316, 804].map(x => ({
    flash: count(x, 214, 43, flash, 36),
    light: count(x, 313, 12, light),
    ring: count(x, 214, 36, gold, 26),
    center: count(x, 214, 18, gold),
    bars: count(x + 54, 199, 21, gold)
  }));
  let stray = 0;
  for (let y = 0; y < 260; y++) {
    for (let x = 0; x < c.width; x++) {
      if (!gold(pixel(x, y))) continue;
      if (y > 172 && ((x > 276 && x < 398) || (x > 764 && x < 886))) continue;
      const byHead = p => p && Math.abs(p.cx - x) < 26 && Math.abs(p.y - 76 - y) < 26;
      if (!byHead(planes.f) && !byHead(planes.j)) stray++;
    }
  }
  return {
    ...planes, stamps, stray, result: document.getElementById("result").textContent,
    wind: document.getElementById("wind").textContent
  };
}

function awarded(view, key) {
  const winner = view[key];
  const rival = view[key === "f" ? "j" : "f"];
  return !!winner && !!rival && winner.face > 390 && winner.star > 70 &&
    winner.wings > 67 && winner.tails > 67 && rival.face < 100 && view.stray < 230;
}

function stamped(view, key) {
  const [a, b] = key === "f" ? view.stamps : [...view.stamps].reverse();
  return a.ring > 450 && a.center > 90 && a.bars > 130 && b.ring < 60;
}

function clear(view) {
  return view.f?.face < 100 && view.j?.face < 100 && view.stray < 80 &&
    view.stamps.every(s => s.ring < 60);
}

export async function judge(page) {
  const shot = (...args) => page.evaluate(snapshot, args.length ? args : null);
  const moving = () => page.evaluate(() => new Promise(done => {
    const start = performance.now();
    requestAnimationFrame(function check(time) {
      if (time > start + 100) done();
      else requestAnimationFrame(check);
    });
  }));

  // No replay or launch may precede the first wind check.
  await page.keyboard.press("Space");
  await moving();
  const firstLaunch = await shot();

  async function run(wind, key, send, revisit) {
    const inputs = [[send, key]];
    const read = tick => shot(tick, inputs, wind);
    const before = await read(send - 1);
    const release = await read(send);
    const open = await read(196);
    const crossing = [await read(231), await read(232), await read(233)];
    const approach = await read(revisit - 1);
    const encounter = [await read(revisit), await read(revisit + 1), await read(revisit + 16)];
    const end = await read(464);
    const score = parseInt(end.result, 10);
    const lane = key === "f" ? 0 : 1;
    return {
      issue: clear(before) && awarded(release, key) && awarded(open, key),
      pass: crossing.every(v => awarded(v, key)),
      continue: [await read(282), approach].every(v => awarded(v, key)),
      second: encounter.every(v => awarded(v, key)),
      finish: awarded(end, key),
      // The fuselage can cover most of the check on the sending tick.
      postmark: release.stamps[lane].ring > 100 && [open, ...crossing, end].every(v => stamped(v, key)),
      signal: encounter[0].stamps[lane].light > approach.stamps[lane].light + 40,
      route: open.f?.x < open.j?.x && end.f?.x > 980 && end.j?.x < 140 &&
        Math.abs(crossing[1].f?.x - crossing[1].j?.x) < 6 &&
        crossing[1].j?.y - crossing[1].f?.y > 120 &&
        Math.abs(crossing[1].f?.x - (wind === "east" ? 608 : 512)) < 6,
      score: [release, open, end].every(v => parseInt(v.result, 10) === score) ? score : NaN
    };
  }

  const primary = await run("east", "f", 96, 353);
  const reverse = await run("west", "j", 111, 353);
  const headwind = await run("east", "j", 128, 316);
  const first = await run("west", "f", 109, 316);
  const all = [primary, reverse, headwind, first];
  const passed = v => v.issue && v.pass && v.continue && v.second && v.finish;

  // Resume just before Kit enters the red beam. Judge progress by Pip's
  // visible position, allowing the browser to advance several ticks at once.
  const held = await shot(352, [[96, "f"]]);
  await page.evaluate(() => window.airmail.resume());
  await moving();
  const resumed = await shot();

  const empty = await shot(232);
  const early = await shot(232, [[79, "f"], [128, "j"]]);
  const late = await shot(464, [[112, "j"]], "west");
  const locked = await shot(230, [[96, "f"], [128, "j"]]);
  const justEarly = await shot(108, [[108, "j"]]);
  const lastHit = await shot(148, [[148, "j"]]);
  const justLate = await shot(149, [[149, "j"]]);
  const offCenter = await shot(104, [[104, "f"]]);
  const idle = await shot(0);
  const pipEntry = await shot(80);
  if (await page.locator("#pip").isEnabled()) await page.locator("#pip").click();
  const pipButton = await shot();
  const kitEntry = await shot(109);
  await page.keyboard.press("j");
  const kitKey = await shot();
  await shot(96);
  await page.keyboard.press("f");
  const byKey = await shot();
  await shot(128);
  if (await page.locator("#kit").isEnabled()) await page.locator("#kit").click();
  const byButton = await shot();
  await page.locator("#launch").click();
  await moving();
  const flying = await shot();
  await page.keyboard.press("Space");
  const again = await shot();
  await shot(0);

  return {
    symptom: {
      starOnRelease: primary.issue,
      samePilotThroughPass: primary.pass,
      samePilotBeyondPass: primary.continue,
      samePilotAtReturnBeam: primary.second,
      samePilotAfterResume: resumed.f?.x > held.f?.x && awarded(resumed, "f"),
      samePilotAtFinish: primary.finish
    },
    transfer: {
      kitLastChance: passed(reverse),
      kitIntoWind: passed(headwind),
      pipFirstChance: passed(first)
    },
    preserve: {
      bothRoutes: all.every(v => v.route),
      fixedPostmarks: all.every(v => v.postmark),
      firstFlybys: pipEntry.stamps[0].flash > 600 && kitEntry.stamps[1].flash > 600 &&
        pipEntry.stamps[0].light > idle.stamps[0].light + 40 &&
        kitEntry.stamps[1].light > idle.stamps[1].light + 40,
      bothBeamsRespondAgain: all.every(v => v.signal),
      accuracy: primary.score === 100 && headwind.score === 100 &&
        reverse.score === 42 && first.score === 43 && parseInt(offCenter.result, 10) === 69,
      beamEdges: clear(justEarly) && /early/i.test(justEarly.result) &&
        clear(justLate) && /late/i.test(justLate.result) && awarded(lastHit, "j") &&
        parseInt(lastHit.result, 10) === 41 && parseInt(pipButton.result, 10) === 41 &&
        parseInt(kitKey.result, 10) === 43,
      oneParcel: awarded(locked, "f") && stamped(locked, "f"),
      misses: clear(early) && clear(late) && /early/i.test(early.result) && /late/i.test(late.result),
      noFreeAward: clear(idle) && clear(empty) && idle.f?.x < 120 && idle.j?.x > 1000,
      realSends: awarded(byKey, "f") && awarded(byButton, "j") &&
        awarded(pipButton, "f") && awarded(kitKey, "j"),
      relaunch: clear(firstLaunch) && /east/i.test(firstLaunch.wind) && firstLaunch.f?.x > idle.f?.x &&
        clear(flying) && flying.f?.x > idle.f?.x && flying.j?.x < idle.j?.x &&
        /west/i.test(flying.wind) && clear(again) && /east/i.test(again.wind)
    }
  };
}
