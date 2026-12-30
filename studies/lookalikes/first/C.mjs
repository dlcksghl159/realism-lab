export async function judge(page) {
  const reports = await page.evaluate(() => {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const wait = ticks => ({ ticks });
    const east = ticks => ({ ticks, keys: ['ArrowRight'] });
    const west = ticks => ({ ticks, keys: ['ArrowLeft'] });
    const north = ticks => ({ ticks, keys: ['ArrowUp'] });
    const south = ticks => ({ ticks, keys: ['ArrowDown'] });
    const press = { ticks: 1, keys: ['Space'] };
    const dig = [press, wait(45)];

    function shot(...sequence) {
      window.shoal.replay([wait(30), ...sequence]);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    }

    // Test areas are in the canvas's own 1024 by 640 coordinate system.
    function fraction(pixels, [x, y, w, h], match) {
      let hit = 0;
      for (let v = y; v < y + h; ++v) {
        for (let u = x; u < x + w; ++u) {
          const i = (v * canvas.width + u) * 4;
          if (match(pixels[i], pixels[i + 1], pixels[i + 2], i)) ++hit;
        }
      }
      return hit / (w * h);
    }

    const darkened = (a, b, box) => fraction(b, box, (r, g, blue, i) =>
      a[i] - r + 2 * (a[i + 1] - g) + a[i + 2] - blue > 128);
    const same = (a, b, box) => fraction(b, box, (r, g, blue, i) =>
      Math.abs(a[i] - r) + Math.abs(a[i + 1] - g) + Math.abs(a[i + 2] - blue) < 40);
    const rayBlue = (r, g, b) => b > r + 40 && b > 65 && g > r + 14;
    const gilded = (r, g, b) => r > 193 && g > 124 && b < 198;
    const sandPrint = (r, g, b) => r < 212 && r - g > 14 && g - b > 9;
    const coolShade = (r, g, b) => r < 180 && r - g < 6 && b > 90;
    const wings = (x, y) => [[x - 46, y - 12, 25, 18], [x + 21, y - 12, 25, 18]];
    const imprint = (frame, x, y) => wings(x, y).every(box => fraction(frame, box, sandPrint) > .78);
    const score = frame => [818, 849, 880, 911].filter(x =>
      fraction(frame, [x - 13, 41, 26, 24], gilded) > .31).length;

    // In each pass the probe lies inside the approaching wing and outside the fan.
    function pass(before, entry, exit, box) {
      const empty = shot(...before);
      const over = shot(...before, entry);
      const away = shot(...before, entry, exit);
      const quiet = shot(...before, entry, exit, wait(55));
      return {
        reached: darkened(empty, over, box) > .70,
        cleared: same(empty, away, box) > .91,
        settled: same(empty, quiet, box) > .91
      };
    }

    const first = pass([], east(72), east(58), [399, 337, 32, 19]);
    const reverse = pass([south(20), east(196), south(22)], west(54), west(60), [671, 463, 32, 19]);
    const afterFind = [east(80), ...dig, south(20), east(96)];
    const vertical = pass(afterFind, north(48), north(35), [718, 269, 23, 10]);

    const start = shot();
    const movingOn = shot(east(92));
    const passed = shot(east(130), wait(55));
    const symptom = {
      crossing: first.reached,
      promptlyReleased: same(start, movingOn, [399, 337, 32, 19]) > .74,
      vacatedSand: first.cleared,
      afterBubbles: first.settled,
      fullOutline: same(start, passed, [380, 314, 66, 65]) > .96 &&
        same(start, passed, [451, 390, 26, 39]) > .96
    };
    const transfer = {
      westbound: reverse.reached && reverse.cleared && reverse.settled,
      northAfterCollection: vertical.reached && vertical.cleared && vertical.settled
    };

    const swimming = shot(east(40));
    const clear = shot(east(40), south(42), wait(20));
    const contact = shot(east(40), press, wait(14));
    const resurfaced = shot(east(40), ...dig);
    const miss = shot(east(40), ...dig, south(42), wait(20));
    const revisited = shot(east(40), ...dig, north(40), ...dig, south(82), wait(20));
    const atSite = shot(east(80), wait(40));
    const early = shot(east(80), press, wait(13));
    const firstHit = shot(east(80), press, wait(14));
    const close = shot(east(73), press, wait(14));
    const outside = shot(east(71), press, wait(14));
    const last = shot(east(80), ...dig, north(36), east(96), ...dig,
      south(78), west(42), ...dig, west(60), wait(40));

    const shadowBoxes = wings(350, 350);
    const rayUp = [295, 269, 40, 32];
    const rayDown = [330, 334, 40, 32];
    const fanSides = [[450, 339, 6, 14], [484, 339, 6, 14]];
    const vermilion = (r, g, b) => r > 105 && r - g > 31 && r - b > 36;
    const ringBox = [438, 318, 64, 64];
    const ink = (r, g, b) => r < 83 && g < 117 && b < 136;

    const preserve = {
      hoveringRay: fraction(swimming, rayUp, rayBlue) > .72 &&
        fraction(resurfaced, rayUp, rayBlue) > .72 && fraction(contact, rayDown, rayBlue) > .68,
      liveShade: shadowBoxes.every(box =>
        darkened(start, swimming, box) > .85 && fraction(swimming, box, coolShade) > .79) &&
        darkened(start, swimming, [363, 399, 17, 21]) > .065 &&
        same(start, swimming, [392, 367, 27, 20]) > .95,
      plainFlyby: shadowBoxes.every(box => same(start, clear, box) > .95),
      firstBed: imprint(swimming, 230, 350) && imprint(last, 230, 350) &&
        same(swimming, last, [181, 336, 98, 23]) > .94,
      missedDive: imprint(miss, 350, 350) && score(miss) === 1 &&
        shadowBoxes.every(box => darkened(clear, miss, box) > .84),
      recrossedBed: imprint(revisited, 350, 350) &&
        shadowBoxes.every(box => same(miss, revisited, box) > .92),
      openScallop: score(start) === 1 && score(passed) === 1 &&
        fanSides.every(box => fraction(passed, box, vermilion) > fraction(start, box, vermilion) + .24),
      aimingRing: fraction(atSite, ringBox, ink) > fraction(passed, ringBox, ink) + .022,
      contactScores: score(early) === 1 && score(firstHit) === 2,
      aimRange: score(close) === 2 && score(outside) === 1,
      complete: score(last) === 4 && imprint(last, 470, 350) &&
        imprint(last, 758, 242) && imprint(last, 632, 476) &&
        fraction(last, [400, 566, 220, 44], ink) > .75
    };
    return { symptom, transfer, preserve };
  });

  // Use the real pointer, keyboard and running clock. Wait for the wing, then the second gold shell.
  reports.preserve.play = false;
  try {
    await page.evaluate(() => window.shoal.replay([{ ticks: 30 }]));
    const canvas = page.locator('#game');
    await canvas.scrollIntoViewIfNeeded();
    const rect = await canvas.boundingBox();
    await page.mouse.click(rect.x + rect.width * 470 / 1024, rect.y + rect.height * 350 / 640);
    await page.waitForFunction(() => {
      const a = document.getElementById('game').getContext('2d').getImageData(484, 270, 8, 10).data;
      let blue = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i + 2] > a[i] + 41) ++blue;
      return blue > 32;
    }, null, { timeout: 5000 });
    await page.keyboard.press('Space');
    await page.waitForFunction(() => {
      const a = document.getElementById('game').getContext('2d').getImageData(842, 46, 14, 13).data;
      let gold = 0;
      for (let i = 0; i < a.length; i += 4) if (a[i] > 190 && a[i + 1] > 120) ++gold;
      return gold > 100;
    }, null, { timeout: 3500 });
    reports.preserve.play = true;
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
  } finally {
    await page.evaluate(() => window.shoal.replay([{ ticks: 30 }]));
  }
  return reports;
}
