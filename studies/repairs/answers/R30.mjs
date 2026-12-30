// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;
const TIE_MS = 0.000001;

function relativePose(tip, flower) {
  const r = flower.r + TIP;
  // Account for rounding the world positions before subtracting them.
  const error = 4 * Number.EPSILON * Math.max(r, Math.abs(tip.x),
    Math.abs(tip.y), Math.abs(flower.x), Math.abs(flower.y));
  return { x: tip.x - flower.x, y: tip.y - flower.y, r, error };
}

function gap({ x, y, r }, error) {
  const value = x*x + y*y - r*r;
  return Math.abs(value) <= 2 * error * r ? 0 : value;
}

// Work in the flower's frame. Both the relative centre and the sum of
// the radii are linear, so the squared gap is quadratic in phase t:
// start*(1-t)^2 + 2*middle*t*(1-t) + end*t^2.
function entry(a, b) {
  const error = Math.max(a?.error ?? 0, b.error);
  const end = gap(b, error);
  if (!a) return end <= 0 ? 1 : null;

  const start = gap(a, error);
  if (start <= 0) return 0;
  const middle = a.x*b.x + a.y*b.y - a.r*b.r;
  if (middle >= 0 && end >= 0) return end === 0 ? 1 : null;

  let disc = middle*middle - start*end;
  if (end > 0) {
    // On a long grazing pass the two terms above nearly cancel.
    // Expand the same discriminant using the cross product instead.
    const u = a.r*b.x - b.r*a.x;
    const v = a.r*b.y - b.r*a.y;
    const cross = a.x*b.y - a.y*b.x;
    disc = u*u + v*v - cross*cross;
    // A double root is at the minimum. Use it directly for tangencies
    // within the rounding error of the cross products.
    const bound = a.error * (Math.abs(b.x) + Math.abs(b.y) + b.r)
                + b.error * (Math.abs(a.x) + Math.abs(a.y) + a.r);
    if (Math.abs(disc) <= bound * (Math.abs(u) + Math.abs(v) + Math.abs(cross))) {
      return (start - middle) / (start + end - 2*middle);
    }
    if (disc < 0) return null;
  }

  // Solve for (1-t)/t, choosing the larger root for first contact.
  // Rationalize when middle is positive to avoid subtracting close values.
  const root = Math.sqrt(disc);
  if (middle <= 0) return start / (start + (root - middle));
  return (root + middle) / (root + middle - end);
}

function mix(start, end, t) {
  return start + t * (end - start);
}

export class Brush {
  constructor() {
    this.time = 0;
    this.previousTip = null;
    this.previousPoses = new Map();
    this.lit = new Set();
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
      this.previousPoses.clear();
      this.lit.clear();
      return [];
    }
    if (this.lit.size === CHARGES) return [];

    const from = this.previousTip ?? tip;
    const hits = [];
    for (const flower of flowers) {
      const { id } = flower;
      if (this.lit.has(id)) continue;
      const pose = relativePose(tip, flower);
      const t = entry(this.previousPoses.get(id), pose);
      this.previousPoses.set(id, pose);
      if (t !== null) hits.push({ id, t });
    }

    // Each tie window starts at the first remaining hit. Nearby hits
    // cannot extend the window by chaining through one another.
    hits.sort((a, b) => a.t - b.t);
    const sparks = [];
    let first = 0;
    while (first < hits.length && this.lit.size < CHARGES) {
      let end = first + 1;
      const cutoff = hits[first].t + TIE_MS / dt + 2 * Number.EPSILON;
      while (end < hits.length && hits[end].t <= cutoff) end++;
      const group = hits.slice(first, end).sort((a, b) => a.id - b.id);
      for (const { id, t } of group) {
        if (this.lit.size === CHARGES) break;
        this.lit.add(id);
        sparks.push({
          id,
          ms: start + t * dt,
          x: mix(from.x, tip.x, t),
          y: mix(from.y, tip.y, t),
        });
      }
      first = end;
    }
    this.previousTip = { ...tip };
    return sparks;
  }
}
