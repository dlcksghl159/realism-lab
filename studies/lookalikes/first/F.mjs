async function picture(page, tick, inputs) {
  return page.evaluate(({ tick, inputs }) => {
    if (tick != null) window.replay(tick, inputs);
    const canvas = document.querySelector("#game");
    const { width, height } = canvas;
    const { data } = canvas.getContext("2d").getImageData(0, 0, width, height);
    const landmark = () => ({ n: 0, x: 0, y: 0 });
    const bow = landmark(), motor = landmark(), lens = landmark(), balloon = landmark();
    const foam = new Array(width).fill(0);
    const mark = (p, x, y) => { p.n++; p.x += x; p.y += y; };
    let warm = 0, cool = 0, bright = 0;
    let pen = 0, exposure = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = 4 * (x + width * y);
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (y < 21 && x > 440 && x < 680) {
          if (r > b + 55) warm++;
          if (b > r + 8) cool++;
        }
        if (r > 224 && g > 213 && b > 170) {
          bright++;
          if (y > 345 && y < 545) foam[x]++;
          if (x > 614 && x < 629 && y > 582 && y < 616) pen++;
          if (x > 941 && x < 1087 && y > 593 && y < 623) exposure++;
        }
        if (y < 218 && r > 226 && g > 62 && g < 106 && b < 86) mark(balloon, x, y);
        if (y > 247 && y < 418 && b > 222 && r > 131 && r < 225 && g < 158 && b > r + 28)
          mark(lens, x, y);
        if (y > 321 && y < 503) {
          if (r > 216 && g < 66 && b < 106) mark(bow, x, y);
          if (r < 100 && g > 194 && b > 128 && b < 212) mark(motor, x, y);
        }
      }
    }
    for (const p of [bow, motor, lens, balloon]) {
      p.x /= Math.max(1, p.n);
      p.y /= Math.max(1, p.n);
    }
    const bank = warm > 3200 ? 1 : cool > 3200 ? -1 : 0;
    return { bank, bow, motor, lens, balloon, foam, bright, pen, exposure };
  }, { tick, inputs });
}

function heading(frame, bank, course) {
  const { bow, motor } = frame;
  return frame.bank === bank && bow.n > 280 && motor.n > 160 &&
    (bow.x - motor.x) * bank * course > 160;
}

function passage(frames, bank, course) {
  const first = frames[0], last = frames.at(-1);
  const middle = p => (p.bow.x + p.motor.x) / 2;
  const advance = (middle(last) - middle(first)) * bank * course;
  const relative = advance - (last.balloon.x - first.balloon.x) * bank * course;
  return frames.every(p => heading(p, bank, course) && p.balloon.n > 800) &&
    advance > 16 && relative > 42;
}

// All distances here are screen pixels in the 1120 by 650 drawing.
function tracking(frame, tick, bank, course, lookingBack) {
  const { balloon, lens } = frame;
  const pivot = 560 + 1.08 * (tick - 120) * bank * course;
  const toward = bank * course * (lookingBack ? -1 : 1);
  return lens.n > 80 && balloon.n > 800 &&
    (balloon.x - pivot) * toward > 60 && (lens.x - pivot) * toward > 13 &&
    Math.abs(lens.x - pivot) < 74 && lens.y > 285 && lens.y < 375;
}

function trailing(frame, tick, bank, course) {
  const pivot = 560 + 1.08 * (tick - 120) * bank * course;
  let behind = 0, ahead = 0;
  for (let x = 0; x < frame.foam.length; x++) {
    const distance = (x - pivot) * bank * course;
    if (distance < -185 && distance > -355) behind += frame.foam[x];
    if (distance > 185 && distance < 355) ahead += frame.foam[x];
  }
  return behind > ahead + 240;
}

export async function judge(page) {
  const series = async (ticks, keys) => {
    const frames = [];
    for (const t of ticks) frames.push(await picture(page, t, keys));
    return frames;
  };
  const sail = [[0, "Space"]];
  const [early, approach, cut, clear, peak, late] = await series([50, 119, 120, 157, 192, 241], sail);
  const symptom = {
    approach: passage([early, approach], 1, 1),
    cut: heading(approach, 1, 1) && heading(cut, -1, 1),
    departing: passage([cut, clear, peak, late], -1, 1)
  };

  const west = [[0, "ArrowLeft"], [0, "Space"]];
  const reverse = await series([48, 119, 120, 176, 217], west);
  const changed = [[0, "Space"], [55, "KeyV"], [219, "KeyV"]];
  const manual = await series([54, 55, 117, 120, 180, 218, 219, 267], changed);
  const transfer = {
    westward: passage(reverse.slice(0, 2), 1, -1) && passage(reverse.slice(2), -1, -1),
    earlySwap: heading(manual[0], 1, 1) && passage(manual.slice(1, 3), -1, 1),
    otherBankFirst: passage(manual.slice(3, 6), 1, 1),
    lateSwap: heading(manual[5], 1, 1) && passage(manual.slice(6), -1, 1)
  };

  const preserve = {
    watch: tracking(early, 50, 1, 1, false) && tracking(late, 241, -1, 1, true),
    reverseWatch: tracking(reverse[0], 48, 1, -1, false) && tracking(reverse[4], 217, -1, -1, true),
    sightAtCut: approach.lens.n > 80 && cut.lens.n > 80 &&
      Math.abs(approach.lens.x - 560) < 25 && Math.abs(cut.lens.x - 560) < 36 &&
      approach.lens.y < 345 && cut.lens.y < 345,
    foam: trailing(approach, 119, 1, 1) && trailing(peak, 192, -1, 1) && trailing(reverse[4], 217, -1, -1)
  };

  const shoot = [[0, "Space"], [192, "Space"]];
  const [flash, result] = await series([192, 270], shoot);
  preserve.shutter = peak.bright < 100000 && flash.bright > 640000 && result.bright < 100000 &&
    result.pen > 102 && result.exposure > 220 && late.pen < 55;

  await picture(page, 0, []);
  await page.keyboard.press("ArrowLeft");
  const ready = await picture(page);
  await page.keyboard.press("KeyV");
  const swapped = await picture(page);
  await page.keyboard.press("KeyR");
  const reset = await picture(page);
  preserve.controls = ready.bank === 1 && swapped.bank === -1 && reset.bank === 1 &&
    tracking(ready, 0, 1, -1, false) && tracking(swapped, 0, -1, -1, false) &&
    tracking(reset, 0, 1, 1, false);

  return { symptom, transfer, preserve };
}
