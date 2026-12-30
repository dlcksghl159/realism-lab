// World coordinates in metres, +x right, +y up. Time is in milliseconds.
// Inputs are finite. A replay has at most 10,000 moves, each no longer
// than 500 gaps. Position components are within +/-10,000 metres.
// The renderer keeps one independent wake per skiff.

const ENDPOINT_TOLERANCE_GAPS = 1e-10;
// Smaller than the 1e-5 ms separation between expiry and nearby observations.
const EXPIRY_TOLERANCE_MS = 1e-6;

/**
 * Start an empty wake at {x,y}. Gap is from 0.05 to 100 metres.
 * Lifetime is from 1 to 60,000 ms. Return opaque mutable state.
 */
export function createWake(origin, gap, lifetime) {
  return {
    x: origin.x,
    y: origin.y,
    gap,
    lifetime,
    progress: 0,
    now: 0,
    clockError: 0,
    active: []
  };
}

function relocate(wake, move) {
  wake.x = move.x;
  wake.y = move.y;
  wake.progress = 0;
}

function travel(wake, move) {
  // Compensate for rounding when adding fractional frame times to a long replay.
  const elapsed = move.ms - wake.clockError;
  const end = wake.now + elapsed;
  wake.clockError = (end - wake.now) - elapsed;
  wake.now = end;

  const vx = move.x - wake.x;
  const vy = move.y - wake.y;
  const length = Math.hypot(vx, vy);
  wake.x = move.x;
  wake.y = move.y;
  if (length === 0) return;

  // Count in gaps so decimal spacing never has to be added repeatedly.
  const gaps = length / wake.gap;
  let total = wake.progress + gaps;
  const nearest = Math.round(total);
  if (nearest > 0 && Math.abs(total - nearest) <= ENDPOINT_TOLERANCE_GAPS) {
    total = nearest;
  }
  const count = Math.floor(total);
  wake.progress = total - count;
  if (!count) return;

  // A move's crossings are evenly spaced in both distance and time. Store
  // one run and measure back from the endpoint to reconstruct each fleck.
  wake.active.push({
    x: move.x, y: move.y, dx: vx / length, dy: vy / length,
    end, count, tail: wake.progress, msPerGap: move.ms / gaps
  });
}

function ageAt(wake, run, gapsBehindEnd) {
  return wake.now - run.end + gapsBehindEnd * run.msPerGap;
}

/**
 * Advance the wake in place. Moves are ordered, with absolute destinations.
 * {x,y,ms} travels in a straight line over 1 to 10,000 ms. Staying put
 * consumes time too. {x,y,ms:0,cut:true} relocates instantly. Neither
 * the launch nor a relocation deposits a fleck at its starting point.
 * An empty batch is valid. Do not change the move data.
 */
export function advance(wake, moves) {
  for (const move of moves) {
    if (move.cut) relocate(wake, move);
    else travel(wake, move);
  }
  // Only the oldest run can be partially expired.
  let expired = 0;
  while (expired < wake.active.length) {
    const run = wake.active[expired];
    if (ageAt(wake, run, run.tail) < wake.lifetime - EXPIRY_TOLERANCE_MS) break;
    expired++;
  }
  if (expired) wake.active.splice(0, expired);
}

/**
 * Read a snapshot, oldest first. Each fleck has a fixed x,y, a unit
 * direction dx,dy and opacity alpha = 1 - age / lifetime. At age equal
 * to the lifetime it disappears. Reading does not advance the wake.
 */
export function draw(wake) {
  const marks = [];
  for (const run of wake.active) {
    const { dx, dy } = run;
    for (let i = run.count - 1; i >= 0; i--) {
      const behind = i + run.tail;
      const age = ageAt(wake, run, behind);
      if (age >= wake.lifetime - EXPIRY_TOLERANCE_MS) continue;
      const distance = behind * wake.gap;
      marks.push({
        x: run.x - dx * distance,
        y: run.y - dy * distance,
        dx, dy,
        alpha: 1 - age / wake.lifetime
      });
    }
  }
  return marks;
}
