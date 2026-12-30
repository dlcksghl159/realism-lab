// World coordinates in metres, +x right, +y up. Time is in milliseconds.
// Inputs are finite. A replay has at most 10,000 moves, each no longer
// than 500 gaps. Position components are within +/-10,000 metres.
// The renderer keeps one independent wake per skiff.

const ENDPOINT_GAPS = 1e-10;
const EXPIRY_EPSILON_MS = 1e-6;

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
    progress: 0, // fraction of a gap since the last fleck
    now: 0,
    timeError: 0,
    active: []
  };
}

function relocate(wake, move) {
  wake.x = move.x;
  wake.y = move.y;
  wake.progress = 0;
}

function travel(wake, move) {
  const vx = move.x - wake.x;
  const vy = move.y - wake.y;
  const length = Math.hypot(vx, vy);
  // Compensate for rounding when many short moves follow a long replay.
  const elapsed = move.ms - wake.timeError;
  const endTime = wake.now + elapsed;
  wake.timeError = (endTime - wake.now) - elapsed;
  wake.now = endTime;
  if (length === 0) return;

  // Count integer crossings in gap units, without repeatedly subtracting
  // a fractional spacing. A corner crossing belongs to this incoming move.
  const span = length / wake.gap;
  const total = wake.progress + span;
  const nearest = Math.round(total);
  const atEnd = nearest > 0 && Math.abs(total - nearest) <= ENDPOINT_GAPS;
  const count = atEnd ? nearest : Math.floor(total);
  if (count > 0) {
    // Keep one fixed description of the crossings per move. A long batch
    // can contain millions of flecks that expire before the next draw.
    wake.active.push({
      x: wake.x, y: wake.y, vx, vy, dx: vx / length, dy: vy / length,
      progress: wake.progress, span, count, atEnd,
      endTime, timeError: wake.timeError, ms: move.ms
    });
  }
  wake.progress = atEnd ? 0 : total - count;
  wake.x = move.x;
  wake.y = move.y;
}

function elapsedSinceEnd(wake, move) {
  // Subtract the large clock values before restoring their low bits.
  return (wake.now - move.endTime) + (move.timeError - wake.timeError);
}

function hasExpired(wake, age) {
  return age >= wake.lifetime - EXPIRY_EPSILON_MS;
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
  // Discard whole moves once even their endpoint is too old to draw.
  let expired = 0;
  while (expired < wake.active.length &&
         hasExpired(wake, elapsedSinceEnd(wake, wake.active[expired]))) {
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
  for (const move of wake.active) {
    const ageAtEnd = elapsedSinceEnd(wake, move);
    for (let i = 1; i <= move.count; i++) {
      // Uniform motion gives each crossing the same fraction of distance
      // and elapsed time. Only the last crossing can land on the endpoint.
      const t = move.atEnd && i === move.count ? 1 : (i - move.progress) / move.span;
      const age = ageAtEnd + (1 - t) * move.ms;
      if (hasExpired(wake, age)) continue;
      marks.push({
        x: move.x + t * move.vx,
        y: move.y + t * move.vy,
        dx: move.dx,
        dy: move.dy,
        alpha: 1 - age / wake.lifetime
      });
    }
  }
  return marks;
}
