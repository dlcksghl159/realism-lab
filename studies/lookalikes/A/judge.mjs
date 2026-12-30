// Executed in the page. All measurements use the visible backing bitmap.
function observe({ sky, moves }) {
  if (sky) window.replayFlight(sky, moves);
  const canvas = document.getElementById('game');
  const { width, height } = canvas;
  const copy = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
  copy.drawImage(canvas, 0, 0);
  const rgb = copy.getImageData(0, 0, width, height).data;
  const index = (x, y) => 4 * (width * y + x);
  const pearl = i => rgb[i] > 219 && rgb[i + 1] > 213 && rgb[i + 2] > 177;

  // Locate the circular glass using its turquoise, independently of any glints.
  let x0 = width, x1 = 0, y0 = height, y1 = 0, water = 0;
  for (let y = 60; y < 520; y++) {
    for (let x = 0; x < width; x++) {
      const i = index(x, y);
      const r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      if (g < 100 || b < 120 || r > 120 || g - r < 53 || b - r < 60) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      water++;
    }
  }
  const x = Math.round((x0 + x1) / 2);
  const y = Math.round((y0 + y1) / 2);
  const glass = water > 2700 && water < 5800 && x1 - x0 > 74 && x1 - x0 < 96
    && y1 - y0 > 70 && y1 - y0 < 96;

  // Trace separate ivory shapes in a sun-facing coordinate system. A blank
  // border keeps the eight-neighbour search inside the 83-pixel glass crop.
  const stride = 85;
  function hasPair(mask) {
    const marks = [];
    for (let seed = 0; seed < mask.length; seed++) {
      if (!mask[seed]) continue;
      const stack = [seed];
      mask[seed] = 0;
      let area = 0, sx = 0, sy = 0, first = Math.PI / 2, last = 0;
      while (stack.length) {
        const i = stack.pop();
        const u = i % stride - 42, v = Math.floor(i / stride) - 42;
        area++;
        sx += u;
        sy += v;
        if (u > 0 && v < 0) {
          const bearing = Math.atan2(u, -v);
          first = Math.min(first, bearing);
          last = Math.max(last, bearing);
        }
        for (let row = i - stride; row <= i + stride; row += stride) {
          for (let j = row - 1; j <= row + 1; j++) {
            if (!mask[j]) continue;
            mask[j] = 0;
            stack.push(j);
          }
        }
      }
      if (area >= 10) marks.push({ area, u: sx / area, v: sy / area, sweep: last - first });
    }
    const arc = marks.find(m => m.area >= 190 && m.area < 660 &&
      m.u > 6 && m.v < -10 && m.sweep > .9);
    return !!arc && marks.some(m => m.area < 100 && m.u > 4 && m.v < 10 &&
      Math.hypot(m.u - arc.u, m.v - arc.v) < 39);
  }

  function measure(side) {
    const mask = new Uint8Array(stride * stride);
    let stray = 0, cheek = 0, spot = 0, brass = 0, n = 0;
    for (let v = -41; v <= 41; v++) {
      for (let u = -41; u <= 81; u++) {
        const radius = Math.hypot(u, v);
        const i = index(x + side * u, y + v);
        if (u > 40 && radius >= 48 && radius <= 52) {
          brass += rgb[i + 1];
          n++;
        }
        if (!pearl(i)) continue;
        if (u >= 61 && v >= 3 && v <= 21) cheek++;
        if ((u - 62) ** 2 + (v - 23) ** 2 <= 16) spot++;
        if (radius > 41) continue;
        mask[(v + 42) * stride + u + 42] = 1;
        if (u < -5 || v > 10 || radius < 19) stray++;
      }
    }
    return { pair: hasPair(mask), stray, cheek, spot, warmth: brass / n };
  }

  function count(left, top, w, h, match) {
    let total = 0;
    for (let j = top; j < top + h; j++) {
      for (let i = left; i < left + w; i++) {
        if (match(index(i, j))) total++;
      }
    }
    return total;
  }
  const gold = i => rgb[i] > 220 && rgb[i + 1] > 145;
  const sun = count(981, 72, 28, 28, pearl) - count(71, 72, 28, 28, pearl);
  const score = [40, 73, 106].filter(cx => count(cx - 4, 552, 9, 13, gold) > 78).length;
  const floating = count(831, 66, 40, 131, i =>
    rgb[i] > 245 && rgb[i + 1] > 212 && rgb[i + 2] < 165);
  const timer = [];
  for (let cy = 540; cy < 576; cy += 6) {
    for (let cx = 890; cx < 1050; cx += 4) timer.push(count(cx, cy, 4, 6, pearl));
  }
  return { x, y, glass, left: measure(-1), right: measure(1), sun, score, floating, timer };
}

function glint(frame, side) {
  const p = side < 0 ? frame.left : frame.right;
  return frame.glass && frame.sun * side > 415 && p.pair && p.stray < 38;
}

function painted(frame, side) {
  const [face, tail] = side < 0 ? [frame.left, frame.right] : [frame.right, frame.left];
  return frame.glass && face.cheek > 74 && face.spot > 10 && tail.cheek < 38;
}

function timeChange(a, b) {
  return a.timer.reduce((sum, n, i) => sum + Math.abs(n - b.timer[i]), 0);
}

async function liveFlight(page) {
  const frame = () => page.evaluate(observe, {});
  async function waitForGlass(from, to) {
    await page.waitForFunction(([from, to]) => {
      const copy = new OffscreenCanvas(to - from, 58).getContext('2d', { willReadFrequently: true });
      copy.drawImage(document.getElementById('game'), -from, -291);
      const data = copy.getImageData(0, 0, to - from, 58).data;
      let area = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 1] - data[i] > 60 && data[i + 2] - data[i] > 60) area++;
      }
      return area > 650;
    }, [from, to], { timeout: 5000 });
  }

  try {
    await page.evaluate(() => window.replayFlight('dawn'));
    await page.getByRole('button', { name: 'Dusk' }).click();
    const canvas = page.locator('#game');
    const box = await canvas.boundingBox();
    await canvas.click({ position: { x: box.width * 836 / 1080, y: box.height * 304 / 600 } });
    await waitForGlass(840, 930);
    const arrival = await frame();
    await page.keyboard.down('ArrowLeft');
    try {
      await waitForGlass(80, 664);
    } finally {
      await page.keyboard.up('ArrowLeft');
    }
    const departure = await frame();
    await page.getByRole('button', { name: 'Restart' }).click();
    await waitForGlass(501, 579);
    const reset = await frame();
    return {
      lighting: glint(arrival, 1) && glint(departure, 1),
      controls: arrival.x > 810 && arrival.score === 1 && painted(arrival, 1) &&
        departure.x < 710 && departure.score === 1 && painted(departure, -1) &&
        Math.abs(reset.x - 540) < 5 && reset.score === 0 && reset.sun > 415
    };
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    return { lighting: false, controls: false };
  }
}

export async function judge(page) {
  const shot = (sky, moves) => page.evaluate(observe, { sky, moves });
  const dawn = [];
  for (const n of [0, 1, 7, 14, 30, 68]) {
    dawn.push(await shot('dawn', [{ keys: 'R', ticks: 76 }, { keys: 'L', ticks: n }]));
  }
  const approach = await shot('dawn', [{ keys: 'R', ticks: 55 }]);
  const dusk = [];
  for (const n of [0, 1, 10, 20, 38, 68]) {
    dusk.push(await shot('dusk', [{ to: [196, 410], ticks: 112 }, { keys: 'RU', ticks: n }]));
  }
  const coast = await shot('dusk', [{ keys: 'LU', ticks: 21 }, { ticks: 35 }]);

  const course = [
    { to: [851, 304], ticks: 105 }, { to: [226, 410], ticks: 160 },
    { to: [486, 154], ticks: 115 }
  ];
  const second = await shot('dawn', course.slice(0, 2));
  const finish = await shot('dawn', course);
  const after = await shot('dawn', [...course, { keys: 'RD', ticks: 95 }]);
  const live = await liveFlight(page);

  return {
    symptom: {
      inbound: glint(approach, -1) && glint(dawn[0], -1),
      turn: dawn.slice(1, 3).every(f => glint(f, -1)),
      returnLeg: dawn.slice(3).every(f => glint(f, -1))
    },
    transfer: {
      westLanternAtDusk: dusk.slice(0, 3).every(f => glint(f, 1)),
      climbingAtDusk: dusk.slice(3).every(f => glint(f, 1)),
      coasting: glint(coast, 1),
      liveFlight: live.lighting
    },
    preserve: {
      turnAndGlide: dawn[0].x > 853 && dawn[0].x < 882 &&
        dawn[1].x >= dawn[0].x && dawn[3].x < 846 && Math.abs(dawn[5].x - 590) < 15,
      paintedFace: painted(dawn[0], 1) && dawn.slice(1).every(f => painted(f, -1)) &&
        painted(dusk[0], -1) && dusk.slice(1).every(f => painted(f, 1)) && painted(coast, -1),
      brassGlow: dawn[3].right.warmth > approach.right.warmth + 20 &&
        Math.abs(dawn[5].right.warmth - approach.right.warmth) < 14,
      lanternRise: approach.score === 0 && dawn.every(f => f.score === 1) &&
        dawn[5].floating > approach.floating + 425,
      route: Math.abs(dusk[0].x - 196) < 7 && Math.abs(dusk[0].y - 410) < 9 &&
        dusk[5].y < 220 && dusk[5].x > 380 && dusk.every(f => f.score === 1),
      finish: second.score === 2 && finish.score === 3 && after.score === 3 &&
        timeChange(second, finish) > 50 && timeChange(finish, after) < 18,
      realControls: live.controls
    }
  };
}
