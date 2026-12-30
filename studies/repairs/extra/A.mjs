// SPDX-License-Identifier: MIT

function tickIs(frame, height, speed, pose, ...effects) {
  return frame.height === height && frame.speed === speed && frame.pose === pose &&
    frame.effects.length === effects.length && effects.every((cue, i) => frame.effects[i] === cue);
}

function risingHandoff(Hopper) {
  const h = new Hopper();
  return tickIs(h.tick([["key", true]]), 0, 9, "lift", "spring") &&
    tickIs(h.tick([["pad", true], ["key", false], ["pad", true]]), 9, 8, "lift") &&
    tickIs(h.tick([["pad", false], ["key", true]]), 13, 3, "lift") &&
    tickIs(h.tick(), 16, 2, "lift");
}

function refresh(Hopper, gap) {
  const h = new Hopper(20, -2);
  const batch = gap
    ? [["key", false], ["pad", true], ["pad", false]]
    : [["pad", true], ["key", false], ["pad", false]];
  return tickIs(h.tick([["key", true]]), 18, -3, "dive") &&
    tickIs(h.tick(batch), 15, -4, "dive") &&
    tickIs(h.tick(), 11, -5, "dive") &&
    tickIs(h.tick(), 6, -6, "dive") &&
    (gap
      ? tickIs(h.tick(), 0, 4, "lift", "land", "spring") && tickIs(h.tick(), 4, 3, "lift")
      : tickIs(h.tick(), 0, 0, "perch", "land") && tickIs(h.tick(), 0, 0, "perch"));
}

function combine(a, u, b = 0, v = u) {
  return u.map((x, i) => a * x + b * v[i]);
}

function boardIs(frame, up, nose, right, velocity) {
  return Object.entries({ up, nose, right, velocity }).every(([key, expected]) =>
    expected.every((x, i) => Math.abs(frame[key][i] - x) <= 1e-5));
}

function obliqueLoop(Skater) {
  const X = [2/3, 2/3, -1/3], Y = [-1/3, 2/3, 2/3], Z = [2/3, -1/3, 2/3];
  const d = 0.96;
  const s = new Skater(combine(3, Y), combine(-1, Z), combine(2, X, -3, Z));
  return boardIs(s.tick(combine(2, X)), X, combine(-1, Z), combine(-1, Y), combine(-2*d, Y, -3*d, Z)) &&
    boardIs(s.tick(combine(3, Z)), Z, X, combine(-1, Y), combine(3*d*d, X, -2*d*d, Y)) &&
    boardIs(s.tick(combine(0.5, Y)), Y, X, Z, combine(3*d**3, X, 2*d**3, Z));
}

function twoReversals(Skater) {
  const s = new Skater([0, 1, 0], [0, 0, -1], [2, 0, -3]);
  const a = 1/8192, b = Math.sqrt(1 - a*a), k = Math.SQRT1_2;
  const U = [a, -b, 0], R = [-b, -a, 0], F = [0, 0, -1];
  const d = 0.96, p = 0.45*k;
  return boardIs(s.tick(U, Math.PI/4), U, combine(k, F, k, R), combine(k, R, -k, F),
    combine(2*d, R, 3*d, F)) &&
    boardIs(s.tick(combine(-2, U), -Math.PI/4, [1, 1]),
      combine(-1, U), combine(-1, R), combine(-1, F), combine(-3*d*d-p, R, -2*d*d-p, F));
}

function sparksAre(events, ...expected) {
  return events.length === expected.length && expected.every(([id, ...values], i) =>
    events[i].id === id && ["ms", "x", "y"].every((key, j) =>
      Math.abs(events[i][key] - values[j]) <= 2e-7 * Math.max(1, Math.abs(values[j]))));
}

function growingTangency(Brush, split) {
  const b = new Brush();
  function sample(dt, t) {
    const x = -9 + 20*t, y = -2 - 12*t, r = 3 + 10*t;
    return b.sample(dt, { x: 2 + 10*t, y: -4 + 8*t }, [
      { id: 1, x: x - 0.125, y, r }, { id: 9, x, y, r },
    ]);
  }
  if (!sparksAre(sample(5, 0))) return false;
  const hit = [9, 21, 7, 0];
  return split
    ? sparksAre(sample(16, 0.5), hit) && sparksAre(sample(16, 1))
    : sparksAre(sample(32, 1), hit);
}

function driftingTieGroup(Brush) {
  const b = new Brush();
  const bloom = (id, x) => ({ id, x, y: 4, r: 3 });
  return sparksAre(b.sample(1, { x: -100, y: 4 }, [
    bloom(2, -45 + 0.0000375), bloom(10, -45), bloom(1, -45 + 0.000075), bloom(7, -110),
  ])) && sparksAre(b.sample(16, { x: 1500, y: 4 }, [
    bloom(1, 755 + 0.000075), bloom(7, -60), bloom(10, 755), bloom(2, 755 + 0.0000375),
  ]), [2, 2.00000075, 0.000075, 4], [10, 2, 0, 4]);
}

export function challenge(id, game) {
  switch (id) {
    case "A1": return {
      risingHandoff: risingHandoff(game.Hopper),
      requestRefresh: refresh(game.Hopper, false) && refresh(game.Hopper, true),
    };
    case "A2": return {
      obliqueLoop: obliqueLoop(game.Skater),
      twoReversals: twoReversals(game.Skater),
    };
    case "A3": return {
      growingTangency: growingTangency(game.Brush, false) && growingTangency(game.Brush, true),
      driftingTieGroup: driftingTieGroup(game.Brush),
    };
    default: return {};
  }
}
