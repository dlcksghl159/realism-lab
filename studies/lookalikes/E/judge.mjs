// Frame observations are in the canvas's own pixels.
async function inspect({ hold, after, view, focus = 891, live = false }) {
  if (!live) window.replay({ hold, after, view });
  await new Promise(requestAnimationFrame);
  const canvas = document.getElementById('game');
  const { width, height } = canvas;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0);
  const data = ctx.getImageData(0, 0, width, height).data;
  const high = view === 'high';
  const [left, right, top] = high ? [806, 976, 274] : [797, 960, 330];
  const angle = (high ? 78 : 19) * Math.PI / 180;
  const sin = Math.sin(angle), cos = Math.cos(angle);
  const bands = [[1.42, 2.02], [2.04, 2.97], [2.52, 3.34]];
  const petals = bands.map(() => new Uint32Array(32));
  let violet = 0, faint = 0, west = 0, east = 0, fur = 0, sx = 0, sy = 0;
  let stars = 0, splash = 0, front = 0, back = 0, frontSum = 0, backSum = 0;
  let title = 0, titleEnd = 0;
  for (let y = 85; y < 646; y++) {
    // Intersect rays with the plane of the seal.
    const v = (y + .5 - 369) / 1740;
    const z = ((25 + .95 * sin) * v - .95 * cos) / (sin + v * cos);
    const units = (25 + .95 * sin - z * cos) / 1740;
    for (let x = 0, i = 4 * width * y; x < width; x++, i += 4) {
      const red = data[i], green = data[i+1], blue = data[i+2];
      if (y >= 600) {
        if (x >= 60 && x < 550 && red > 220 && green > 210 && blue > 175) {
          title++;
          titleEnd = Math.max(titleEnd,x);
        }
        continue;
      }
      if (x > 530 && red > 245 && green >= 220 && green < 244 && blue > 247) stars++;
      if (Math.abs(x-focus) < 125 && y > 228 && y < 530 &&
          green >= 245 && blue > 230 && red > 155 && red < 192) splash++;
      if (blue > green + 19 && red > 60 && blue > 100 && blue > red - 5) {
        const dx = (x + .5 - 600) * units - 4.2, dz = z + .72;
        const d = Math.hypot(dx,dz);
        if (d >= 2.65 && d <= 3.34) faint++;
      }
      if (red > 122 && blue > 156 && blue >= red - 16 && red > green + 34 && blue > green + 56) {
        violet++;
        const dx = (x + .5 - 600) * units - 4.2, dz = z + .72;
        const d = Math.hypot(dx,dz);
        // A raised ring can fit the broad bands, but its near and far arcs
        // no longer have matching radii when projected onto the deck.
        if (dz > .65*d) { front++; frontSum += d; }
        if (dz < -.65*d) { back++; backSum += d; }
        const sector = Math.floor((Math.atan2(dz,dx) / (2*Math.PI) + .5) * 32) % 32;
        for (let j = 0; j < bands.length; j++) {
          if (d >= bands[j][0] && d <= bands[j][1]) petals[j][sector]++;
        }
      }
      if (Math.abs(y-top) < 21 && red > 231 && green > 193 && blue < 114) {
        if (Math.abs(x-left) < 19) west++;
        if (Math.abs(x-right) < 19) east++;
      }
      if (y < 454 && Math.abs(x-focus) < 78 && red > 226 && green > 200 && blue > 170 &&
          red > green+2 && green > blue+11 && red-blue < 66) {
        fur++;
        sx += x;
        sy += y;
      }
    }
  }
  return {
    violet, faint, stars, splash, west, east, fur, cx: Math.round(sx / Math.max(1,fur)),
    level: front > 100 && back > 100 && Math.abs(frontSum/front - backSum/back) < .16,
    cy: Math.round(sy / Math.max(1,fur)), title, titleEnd,
    arcs: petals.map(bin => bin.filter(n => n >= 6).length),
    share: petals.map(bin => Math.round(100 * bin.reduce((a,b) => a+b,0) / Math.max(1,violet)))
  };
}

const absent = frame => frame.violet < 60 && frame.faint < 90;
const ring = (frame, band) => frame.violet > 950 &&
  frame.arcs[band] >= 21 && frame.share[band] >= 65;
const lampsOff = frame => frame.west + frame.east < 50;
const lampsOn = frame => frame.west > 75 && frame.east > 75;
const courier = (frame, x, y) => frame.fur > 2200 &&
  Math.abs(frame.cx - x) < 28 && Math.abs(frame.cy - y) < 23;

// Allow a slow machine as much time as needed within the timeout. Never use the
// wall clock to decide whether an impact was early.
async function controls(page) {
  const waitFor = phase => page.waitForFunction(state => {
    const display = document.getElementById('game');
    const copy = document.createElement('canvas');
    const pixels = (x, y, w, h) => {
      copy.width = w;
      copy.height = h;
      const ctx = copy.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(display, x, y, w, h, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h).data;
    };
    if (state !== 'jump') {
      const [r,g,b] = state === 'reset' ? pixels(603,649,1,1) : pixels(637,661,1,1);
      const filled = r > 117 && g > 173 && b > 150;
      if (state === 'reset' || !filled) return filled;
    }
    // A frozen jump already has a full gauge. Look for the courier back
    // on the launch pad while charging, then moving away after release.
    const region = state === 'jump' ? pixels(435,205,755,266) : pixels(180,270,230,215);
    let pale = 0;
    for (let i = 0; i < region.length; i += 4) {
      if (region[i] > 226 && region[i+1] > 200 && region[i+2] > 170 &&
          region[i] - region[i+2] < 66) pale++;
    }
    return pale > 2000;
  }, phase, { timeout: 4500 });
  await page.getByRole('button', { name: /Reset/ }).click();
  await waitFor('reset');
  const initial = await page.evaluate(inspect, { live: true, view: 'high', focus: 307 });
  await page.keyboard.down('Space');
  try {
    await waitFor('charge');
  } finally {
    await page.keyboard.up('Space');
  }
  await waitFor('jump');
  await page.keyboard.press('r');
  await waitFor('reset');
  const again = await page.evaluate(inspect, { live: true, view: 'high', focus: 307 });
  await page.evaluate(inspect, { hold: 44, after: 68, view: 'high' });
  await page.getByRole('button', { name: /Hold to jump/ }).hover();
  await page.mouse.down();
  try {
    await waitFor('charge');
  } finally {
    await page.mouse.up();
  }
  await waitFor('jump');
  return [initial, again].every(frame =>
    absent(frame) && lampsOff(frame) && courier(frame, 300, 407));
}

export async function judge(page) {
  async function run(hold, view, offsets) {
    const frames = {};
    const contact = 28 + hold;
    for (const offset of offsets) {
      const after = contact + offset;
      const focus = offset === -36 ? 607 : 890 + 8 * (hold - 44);
      frames[offset] = await page.evaluate(inspect, { hold, after, view, focus });
    }
    return frames;
  }

  const high = await run(44, 'high', [-36,-10,-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,7,8,11,19,23,24]);
  const low = await run(44, 'low', [-36,-1,0,10,18]);
  await run(44, 'high', [-4]);
  await page.keyboard.press('v');
  low[-4] = await page.evaluate(inspect, { live: true, view: 'low' });

  const short = await run(32, 'high', [-9,-8,-4,-1,0,10,24]);
  const long = await run(56, 'low', [-11,-10,-5,-1,0,10,18]);
  const odd = await run(41, 'low', [-7,-1,0,10]);
  // q34 and q47 clear the bulbs by less than .005 units one tick before
  // the threshold. q40/41 and q47/48 straddle the two perfect-score edges.
  const close = await run(34, 'high', [-9,-8]);
  const lastPerfect = await run(47, 'high', [-10,-9,0]);
  const beforePerfect = await run(40, 'high', [0]);
  const afterPerfect = await run(48, 'low', [0]);
  const under = await run(31, 'high', [-4,0,10]);
  const over = await run(57, 'low', [-4,0,10]);

  const starts = f => ring(f,0) && f.stars > 200;
  const symptom = {
    approach: [-10,-9,-8,-7,-6,-5].every(t => absent(high[t])),
    finalDescent: [-4,-3,-2,-1].every(t => absent(high[t])),
    atContact: starts(high[0]) && starts(high[1]),
    expansionAndFade: ring(high[11],1) && ring(high[19],2) &&
      high[23].faint > 550 && high[23].violet < high[19].violet / 2 && absent(high[24])
  };
  const onTime = frames => absent(frames[-1]) && starts(frames[0]) && ring(frames[10],1) &&
    frames[0].level && frames[10].level;
  const transfer = {
    lowerCamera: absent(low[-4]) && onTime(low) && ring(low[18],2),
    nearRim: absent(short[-8]) && absent(short[-4]) && onTime(short) && absent(short[24]),
    farRim: absent(long[-10]) && absent(long[-5]) && onTime(long) && ring(long[18],2),
    oddDuration: absent(odd[-7]) && onTime(odd)
  };

  const preserve = {
    lamps: lampsOff(high[-10]) && [-9,-4,-1,0,7].every(t => lampsOn(high[t])) &&
      lampsOff(high[8]) && lampsOn(low[-4]) && lampsOn(low[0]),
    differentApproaches: lampsOff(short[-9]) && short[-8].east > 140 &&
      lampsOff(long[-11]) && long[-10].west > 140 && lampsOff(close[-9]) && close[-8].east > 140 &&
      lampsOff(lastPerfect[-10]) && lampsOn(lastPerfect[-9]),
    highOverlap: courier(high[-36],594,313) && courier(high[-4],890,302) &&
      courier(high[0],890,311) && Math.abs(high[-4].cx-high[0].cx) < 16 &&
      Math.abs(high[-4].cy-high[0].cy) < 18,
    lowDescent: courier(low[-36],599,203) && courier(low[-4],877,302) &&
      courier(low[-1],881,325) && courier(low[0],881,334) &&
      low[-1].cy - low[-4].cy > 13 && low[0].cy - low[-1].cy > 3 &&
      low[0].cy - low[-4].cy < 44,
    results: high[-1].title > 470 && high[0].titleEnd > high[-1].titleEnd+68 &&
      short[0].titleEnd > short[-1].titleEnd+12 && long[0].titleEnd < high[0].titleEnd-39 &&
      courier(short[0],790,327) && courier(long[0],975,329),
    perfectWindow: [odd[0],lastPerfect[0]].every(f => Math.abs(f.titleEnd-high[0].titleEnd) < 16) &&
      [beforePerfect[0],afterPerfect[0]].every(f => Math.abs(f.titleEnd-short[0].titleEnd) < 16),
    misses: [...Object.values(under),...Object.values(over)].every(f => absent(f) && lampsOff(f)) &&
      under[0].titleEnd > under[-4].titleEnd+22 && over[0].title < .9*over[-4].title &&
      courier(under[0],782,328) && courier(over[0],983,329) &&
      over[0].splash > 70 && over[10].cy - over[0].cy > 22
  };
  await run(44, 'high', [0]);
  preserve.controls = await controls(page).catch(() => false);
  return { symptom, transfer, preserve };
}
