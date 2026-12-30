const point = (x, y = 0) => ({ x, y });
const flower = (id, x, y = 0, r = 3) => ({ id, x, y, r });

function near(a, b) {
  return Number.isFinite(a) && Math.abs(a - b) <= 2e-7 * Math.max(1, Math.abs(b));
}

// Expected events use tuples [id, time in ms, tip x, tip y].
function sparks(events, ...expected) {
  return Array.isArray(events) && expected.length === events.length
    && expected.every(([id, ms, x, y], i) => {
      const e = events[i];
      return e.id === id && near(e.ms, ms) && near(e.x, x) && near(e.y, y);
    });
}

function checks(tests) {
  const result = {};
  for (const [name, run] of Object.entries(tests)) {
    try { result[name] = run() === true; }
    catch { result[name] = false; }
  }
  return result;
}

export function evaluate(game) {
  return {
    symptom: checks({
      crossingBetweenSamples() {
        const b = new game.Brush();
        b.sample(16, point(0), [flower(7, 50, -30)]);
        const events = b.sample(80, point(100), [flower(7, 50, 30)]);
        // Centres meet halfway through. Touch occurs five relative pixels earlier.
        const t = 0.5 - 5 / Math.hypot(100, 60);
        return sparks(events, [7, 16 + 80*t, 100*t, 0]);
      },
      parallelMiss() {
        const b = new game.Brush();
        b.sample(10, point(0), [flower(6, -30)]);
        return sparks(b.sample(50, point(100), [flower(6, 70)]));
      },
      movingContactTimestamp() {
        const b = new game.Brush();
        b.sample(11, point(100, 40), [flower(3, 30, 40)]);
        const events = b.sample(140, point(0, 40), [flower(3, 70, 40)]);
        // Closing at one pixel per ms. Initial gap between edges is 65 px.
        return sparks(events, [3, 76, 100 - 100*65/140, 40]);
      },
      firstTwoInTimeDespiteReordering() {
        const b = new game.Brush();
        b.sample(10, point(0), [flower(13, 35), flower(5, 10), flower(7, 25)]);
        const out = b.sample(100, point(100), [flower(7, 25), flower(13, 5), flower(5, 60)]);
        // First contacts at fractions 5/50, 20/100 and 30/130.
        return sparks(out, [5, 20, 10, 0], [7, 30, 20, 0]);
      },
    }),
    transfer: checks({
      swellingUnderStillTip() {
        const b = new game.Brush();
        b.sample(3, point(0), [flower(1, 20)]);
        return sparks(b.sample(80, point(0), [flower(1, 20, 0, 33)]), [1, 43, 0, 0]);
      },
      shrinkingDuringPass() {
        const b = new game.Brush();
        b.sample(7, point(0), [flower(2, 60, 0, 18)]);
        const out = b.sample(88, point(100), [flower(2, 56, 0, 2)]);
        return sparks(out, [2, 47, 500/11, 0]);
      },
      growingFlowerOffAxis() {
        const b = new game.Brush();
        b.sample(9, point(0), [flower(4, 20, 8, 3)]);
        // At halfway the centre distance is 8, as is the combined radius.
        // Before that the distance is larger and the combined radius smaller.
        const out = b.sample(80, point(40), [flower(4, 20, 8, 9)]);
        return sparks(out, [4, 49, 20, 0]);
      },
      growthMatchesTravel() {
        const b = new game.Brush();
        b.sample(8, point(0), [flower(4, 25)]);
        return sparks(b.sample(40, point(20), [flower(4, 25, 0, 23)]), [4, 28, 10, 0]);
      },
      recedingButExpanding() {
        const b = new game.Brush();
        b.sample(10, point(0), [flower(7, 10)]);
        return sparks(b.sample(80, point(0), [flower(7, 20, 0, 23)]), [7, 50, 0, 0]);
      },
      movingTangentAndNearMiss() {
        const b = new game.Brush();
        b.sample(6, point(0), [flower(9, 20, 5), flower(1, 20, 5.01)]);
        const out = b.sample(120, point(60, 80), [flower(9, 40, 85), flower(1, 40, 85.01)]);
        return sparks(out, [9, 66, 30, 40]);
      },
      simultaneousArrivalAtSplit() {
        // Travel distances differ by three orders of magnitude. Each
        // flower first reaches x=5 exactly 50 ms into the 100 ms move.
        const garden = xs => xs.map((x, i) => flower(i + 1, x));
        for (const split of [false, true]) {
          const b = new game.Brush();
          b.sample(7, point(0), garden([3449.125, 8, 9]));
          const end = garden([-3439.125, 2, 1]);
          const out = split ? b.sample(50, point(0), garden([5, 5, 5]))
            : b.sample(100, point(0), end);
          if (!sparks(out, [1, 57, 0, 0], [2, 57, 0, 0])) return false;
          if (split && !sparks(b.sample(50, point(0), end))) return false;
        }
        return true;
      },
      nearTiesUseEarliestContact() {
        // At 1 px/ms the x offsets are also the contact delays in ms.
        // Only 2 is in 3's tie group. Flower 1 is too late for a charge.
        const gap = 0.75e-6;
        const garden = x => [flower(1, x + 2*gap), flower(2, x + gap), flower(3, x)];
        const b = new game.Brush();
        b.sample(6, point(0), garden(55));
        const out = b.sample(100, point(0), garden(-45));
        return sparks(out, [2, 56 + gap, 0, 0], [3, 56, 0, 0]);
      },
      splitInterval() {
        // Two straight paths. The gaps between edges close at fractions
        // 50/125 and 65/75, regardless of how the 120 ms are delivered.
        for (const n of [1, 4, 10]) {
          const b = new game.Brush();
          const events = [];
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            const a = flower(8, 55 - 20*t, 10, 3 + 5*t);
            const c = flower(3, 75 + 20*t, 10, 8 - 5*t);
            events.push(...b.sample(i ? 120/n : 5, point(100*t, 10), i%2 ? [a,c] : [c,a]));
          }
          if (!sparks(events, [8, 53, 40, 10], [3, 109, 260/3, 10])) return false;
        }
        return true;
      },
    }),
    preserve: checks({
      fixedFlowersAndBudget() {
        const b = new game.Brush();
        const garden = [flower(3, 60), flower(8, 35), flower(1, 40)];
        b.sample(10, point(0), garden);
        return sparks(b.sample(100, point(100), garden), [8, 40, 30, 0], [1, 45, 35, 0])
          && sparks(b.sample(80, point(0), garden));
      },
      lingerLiftAndReturn() {
        const b = new game.Brush();
        const garden = [flower(7, 0)];
        return sparks(b.sample(25, point(0), garden), [7, 25, 0, 0])
          && sparks(b.sample(10, point(1), garden))
          && sparks(b.sample(11, null, garden))
          && sparks(b.sample(7, point(100), garden))
          && sparks(b.sample(100, point(0), garden), [7, 148, 5, 0]);
      },
      numericTieAtCapacity() {
        const b = new game.Brush();
        const garden = [flower(9, 50), flower(100, 50), flower(4, 50)];
        b.sample(10, point(0), garden);
        return sparks(b.sample(100, point(100), garden), [4, 55, 45, 0], [9, 55, 45, 0]);
      },
      noBridgeAcrossLift() {
        const b = new game.Brush();
        const garden = [flower(1, 50)];
        b.sample(8, point(0), garden);
        return sparks(b.sample(25, null, garden)) && sparks(b.sample(25, point(100), garden));
      },
      fixedEndpointTangentOnce() {
        const b = new game.Brush();
        const garden = [flower(2, 25, 5)];
        b.sample(8, point(0), garden);
        return sparks(b.sample(30, point(25), garden), [2, 38, 25, 0])
          && sparks(b.sample(30, point(50), garden));
      },
    }),
  };
}
