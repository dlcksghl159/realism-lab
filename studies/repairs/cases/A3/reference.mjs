// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;
const TIE_MS = 1e-6;

// At fraction u, separation in the flower's frame is (x,y) + u*(dx,dy).
// The combined radius is radius + u*dr. Solve for first contact.
function entry(a, b, from, to) {
  const x = a.x - from.x;
  const y = a.y - from.y;
  const radius = from.r + TIP;
  const c = x*x + y*y - radius*radius;
  if (c <= 0) return 0;

  const dx = b.x - to.x - x;
  const dy = b.y - to.y - y;
  const dr = to.r - from.r;
  const quadratic = dx*dx + dy*dy - dr*dr;
  const halfLinear = x*dx + y*dy - radius*dr;
  if (quadratic >= 0 && halfLinear >= 0) return null;

  // Expanded discriminant avoids subtracting large fourth powers on
  // long, almost head-on sweeps. Allow a grazing hit within roundoff.
  const rx = radius*dx - dr*x;
  const ry = radius*dy - dr*y;
  const cross = x*dy - y*dx;
  const radial2 = rx*rx + ry*ry;
  const disc = radial2 - cross*cross;
  const tolerance = 32 * Number.EPSILON *
    (radial2 + Math.abs(cross) * (Math.abs(x*dy) + Math.abs(y*dx)));
  if (disc < -tolerance) return null;

  // Stable form of the entering root. The first form includes the linear case.
  const root = disc > tolerance ? Math.sqrt(disc) : 0;
  const t = halfLinear < 0
    ? c / (root - halfLinear)
    : (-halfLinear - root) / quadratic;
  return t <= 1 + 1e-12 ? Math.min(1, t) : null;
}

function mix(start, end, t) {
  return start + t * (end - start);
}

// Compare elapsed milliseconds within this frame. Anchor each group at
// its earliest contact so a chain of near ties cannot extend the window.
function* ordered(hits, dt) {
  hits.sort((a, b) => a.t - b.t);
  const window = TIE_MS + 64 * Number.EPSILON * dt;
  let first = 0;
  while (first < hits.length) {
    let end = first + 1;
    while (end < hits.length && (hits[end].t - hits[first].t) * dt <= window) end++;
    yield* hits.slice(first, end).sort((a, b) => a.id - b.id);
    first = end;
  }
}

export class Brush {
  constructor() {
    this.time = 0;
    this.previousTip = null;
    this.lit = new Set();
    this.previousFlowers = new Map();
  }

  // dt is elapsed milliseconds in [1,200]. tip is {x,y} or null (up).
  // flowers is a list of {id,x,y,r}. The same unique positive integer IDs
  // occur every frame, possibly in a different order. Coordinates in
  // [-4096,4096] and radii in [1,100] can be fractional.
  // Return this frame's ordered spark events as {id,ms,x,y}. ms is the
  // time since construction. x,y locate the tip centre when the spark fires.
  sample(dt, tip, flowers) {
    const start = this.time;
    this.time += dt;
    if (tip === null) {
      this.previousTip = null;
      this.lit.clear();
      return [];
    }

    const from = this.previousTip ?? tip;
    const hits = [];
    for (const flower of flowers) {
      if (this.lit.has(flower.id)) continue;
      const old = this.previousTip ? this.previousFlowers.get(flower.id) : flower;
      const t = entry(from, tip, old, flower);
      if (t === null) continue;
      hits.push({ id: flower.id, t: this.previousTip ? t : 1 });
    }

    const sparks = [];
    for (const { id, t } of ordered(hits, dt)) {
      if (this.lit.size === CHARGES) break;
      this.lit.add(id);
      sparks.push({
        id,
        ms: start + t * dt,
        x: mix(from.x, tip.x, t),
        y: mix(from.y, tip.y, t),
      });
    }
    this.previousTip = { ...tip };
    this.previousFlowers = new Map(flowers.map(f => [f.id, { ...f }]));
    return sparks;
  }
}
