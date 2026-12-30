// Fixtures list [x, y, dx, dy, age in ms] by hand at each observation.
// Use age rather than opacity to keep the timing of each crossing visible.
function near(value, goal) {
  return Number.isFinite(value) && Math.abs(value - goal) <= 1e-6 * Math.max(1, Math.abs(goal));
}

function run(game, gap, life, x = 0, y = 0) {
  const wake = game.createWake({ x, y }, gap, life);
  return (moves, expected) => {
    game.advance(wake, moves);
    const observe = () => {
      const marks = game.draw(wake);
      if (!Array.isArray(marks) || marks.length !== expected.length) return false;
      return expected.every(([x, y, dx, dy, age], i) => {
        const m = marks[i];
        return near(m.x, x) && near(m.y, y) && near(m.dx, dx) && near(m.dy, dy) &&
          near(m.alpha, 1 - age / life);
      });
    };
    return observe() && observe();
  };
}

const to = (x, y, ms) => ({ x, y, ms });
const cut = (x, y) => ({ x, y, ms: 0, cut: true });

function checks(tests) {
  const result = {};
  for (const [name, test] of Object.entries(tests)) {
    try { result[name] = test() === true; }
    catch { result[name] = false; }
  }
  return result;
}

export function evaluate(game) {
  return {
    symptom: checks({
      fastPass: () => run(game, 8, 200)([to(30, 0, 120)], [
        [8, 0, 1, 0, 88], [16, 0, 1, 0, 56], [24, 0, 1, 0, 24]
      ]),
      accelerateThroughGap: () => {
        const step = run(game, 10, 200);
        return step([to(6, 0, 60)], []) &&
          step([to(14, 0, 40)], [[10, 0, 1, 0, 20]]) &&
          step([to(20, 0, 60)], [[10, 0, 1, 0, 80], [20, 0, 1, 0, 0]]);
      },
      longHitch: () => run(game, 5, 125)([to(30, 0, 300)], [
        [20, 0, 1, 0, 100], [25, 0, 1, 0, 50], [30, 0, 1, 0, 0]
      ]),
      westboundBoost: () => run(game, 4, 300, -2, 8)([to(-17, 8, 90)], [
        [-6, 8, -1, 0, 66], [-10, 8, -1, 0, 42], [-14, 8, -1, 0, 18]
      ])
    }),
    transfer: checks({
      aroundCorner: () => {
        const step = run(game, 6, 180);
        return step([to(4, 0, 20), to(4, 8, 80), to(1, 8, 15)], [
          [4, 2, 0, 1, 75], [4, 8, 0, 1, 15]
        ]) && step([to(-2, 8, 30)], [
          [4, 2, 0, 1, 105], [4, 8, 0, 1, 45], [-2, 8, -1, 0, 0]
        ]);
      },
      pauseHalfway: () => {
        const step = run(game, 5, 200);
        return step([to(2, 0, 10)], []) && step([to(2, 0, 30)], []) &&
          step([to(7, 0, 25)], [[5, 0, 1, 0, 10]]);
      },
      manyEqualLegs: () => {
        const step = run(game, 0.1, 25);
        for (let i = 0; i < 24; i++) {
          const x = i % 2 ? 0 : 50;
          const dir = i % 2 ? -1 : 1;
          if (!step([to(x, 0, 10000)], [
            [x - 0.1 * dir, 0, dir, 0, 20], [x, 0, dir, 0, 0]
          ])) return false;
        }
        return true;
      },
      exactFadeBoundary: () => run(game, 1, 11)([to(25, 0, 25)],
        Array.from({ length: 11 }, (_, i) => [15 + i, 0, 1, 0, 10 - i])),
      diagonalAfterPause: () => run(game, 5, 200)([
        to(3, 4, 40), to(3, 4, 30), to(11, 10, 100)
      ], [[3, 4, 0.6, 0.8, 130], [7, 7, 0.8, 0.6, 50], [11, 10, 0.8, 0.6, 0]]),
      cutDuringBoost: () => run(game, 4, 100)([
        to(6, 0, 30), cut(80, 12), to(80, 15, 15), to(80, 20, 40)
      ], [[4, 0, 1, 0, 65], [80, 16, 0, 1, 32], [80, 20, 0, 1, 0]]),
      fractionalGapOnReturn: () => run(game, 2.5, 100, 20, -1)([
        to(16, -1, 16), to(22, -1, 48)
      ], [
        [17.5, -1, -1, 0, 54], [17, -1, 1, 0, 40],
        [19.5, -1, 1, 0, 20], [22, -1, 1, 0, 0]
      ])
    }),
    preserve: checks({
      exactCorner: () => run(game, 5, 200)([to(3, 4, 30), to(3, 9, 45)], [
        [3, 4, 0.6, 0.8, 45], [3, 9, 0, 1, 0]
      ]),
      idleExpiry: () => {
        const step = run(game, 5, 50);
        return step([to(5, 0, 10), to(5, 0, 20)], [[5, 0, 1, 0, 20]]) &&
          step([to(5, 0, 30)], []);
      },
      shortLegs: () => {
        const step = run(game, 4, 70, 1, 2);
        return step([], []) && step([to(3, 2, 20)], []) &&
          step([to(3, 0, 25)], [[3, 0, 0, -1, 0]]);
      },
      cutKeepsOldFlecks: () => {
        const step = run(game, 4, 100);
        return step([to(4, 0, 40), to(6, 0, 20), cut(20, 1), to(22, 1, 20)], [
          [4, 0, 1, 0, 40]
        ]) && step([to(24, 1, 20)], [[4, 0, 1, 0, 60], [24, 1, 1, 0, 0]]);
      }
    })
  };
}
