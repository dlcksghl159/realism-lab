// Expected values below come from specific plate geometries, permutations
// of world axes and the control constants. No general fold solver is needed.
const d = Math.SQRT1_2;
const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];
const F = [0, 0, -1];
const quarter = Math.PI / 2;

function near(actual, expected) {
  const tol = 2e-6 * Math.max(1, Math.hypot(...expected));
  return actual?.length === 3 && expected.every((v, i) =>
    Number.isFinite(actual[i]) && Math.abs(actual[i] - v) <= tol);
}

function pose(out, up, nose, right) {
  return near(out.up, up) && near(out.nose, nose) && near(out.right, right);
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
      diagonalOntoWall() {
        const board = new game.Skater([...Y], [d, 0, -d]);
        return pose(board.tick([...X]), X, [0, -d, -d], [0, -d, d]);
      },
      skidThroughQuarterTurn() {
        const board = new game.Skater([...Y], [...F], [0, 0, -5]);
        return near(board.tick([...Z]).velocity, [0, 4.8, 0]);
      },
      bankedCorner() {
        const board = new game.Skater([...Y], [d, 0, -d], [-2, 0, -3]);
        const out = board.tick([d, d, 0]);
        return pose(out, [d, d, 0], [0.5, -0.5, -d], [0.5, -0.5, d])
          && near(out.velocity, [-1.92*d, 1.92*d, -2.88]);
      },
      independentSteeringOnEntry() {
        const board = new game.Skater([...Y], [...F], [3, 0, -1]);
        const out = board.tick([...X], quarter, [0.6, 0.8]);
        return pose(out, X, [0, -1, 0], Z) && near(out.velocity, [0, -3.24, -0.69]);
      },
    }),
    transfer: checks({
      partialTurnWithThrustOnWall() {
        const board = new game.Skater([...Y], [...F], [3, 0, -1]);
        const out = board.tick([...X], Math.PI / 6, [0, 1]);
        // Facing -Z on the wall, right is -Y. Turn thirty degrees toward it.
        const c = Math.sqrt(3) / 2;
        return pose(out, X, [0, -0.5, -c], [0, -c, 0.5])
          && near(out.velocity, [0, -2.88 - 0.225, -0.96 - 0.45*c]);
      },
      threeFoldsBackToFloor() {
        const board = new game.Skater([...Y], [...F], [2, 0, -3]);
        board.tick([3, 0, 0]);
        board.tick([0, 0, 0.5]);
        const out = board.tick([0, 2, 0]);
        const decay = 0.96 ** 3;
        // A loop of three right angles returns to the original normal
        // but turns the tangent frame through one quarter of a circle.
        return pose(out, Y, X, Z) && near(out.velocity, [3*decay, 0, 2*decay]);
      },
      exactFlipBeforeTurn() {
        const board = new game.Skater([0, 2, 0], [d, 0, -d], [3, 0, -1]);
        const out = board.tick([0, -0.75, 0], quarter);
        return pose(out, [0, -1, 0], [d, 0, d], [d, 0, -d])
          && near(out.velocity, [-0.96, 0, 2.88]);
      },
      almostOppositeStillHasASeam() {
        const c = Math.cos(0.0005), s = Math.sin(0.0005);
        const board = new game.Skater([...Y], [...F], [2, 0, 1]);
        const out = board.tick([s, -c, 0]);
        return pose(out, [s, -c, 0], F, [-c, -s, 0])
          && near(out.velocity, [-1.92*c, -1.92*s, 0.96]);
      },
      leaveTiltedStart() {
        // Start tilted about [d,0,d], with 3 m/s along that axis and
        // 2 m/s across it. On the floor the across direction is [-d,0,d].
        const c = 0.6, s = 0.8;
        const board = new game.Skater([-d*s, c, d*s], [d, 0, d],
          [d*(3-2*c), -2*s, d*(3+2*c)]);
        const out = board.tick([...Y]);
        return pose(out, Y, [d, 0, d], [-d, 0, d])
          && near(out.velocity, [0.96*d, 0, 4.8*d]);
      },
    }),
    preserve: checks({
      steeringDoesNotRedirectSkid() {
        const board = new game.Skater([...Y], [...F], [0, 0, -4]);
        const out = board.tick([...Y], quarter);
        return pose(out, Y, X, Z) && near(out.velocity, [0, 0, -3.84]);
      },
      analogPushAfterTurning() {
        const board = new game.Skater();
        const out = board.tick([...Y], -quarter, [0.2, 0.5]);
        return pose(out, Y, [-1, 0, 0], F) && near(out.velocity, [-0.225, 0, -0.09]);
      },
      roundStickLimit() {
        const out = new game.Skater().tick([...Y], 0, [-1, 1]);
        return near(out.velocity, [-0.45*d, 0, -0.45*d]);
      },
      capAtSix() {
        const board = new game.Skater([...Y], [...F], [0, 0, -6]);
        return near(board.tick([...Y], 0, [0, 1]).velocity, [0, 0, -6]);
      },
      parallelScaledWall() {
        const board = new game.Skater([2, 0, 0], [0, -1, 0], [0, -1, 2]);
        const out = board.tick([0.25, 0, 0], -quarter, [0, 1]);
        return pose(out, X, F, [0, -1, 0]) && near(out.velocity, [0, -0.96, 1.47]);
      },
    }),
  };
}
