// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;
const TIE_MS = 1e-6;

// Snapshot the relative centre and combined radius before the caller
// can move either object. Both interpolate linearly in the same time.
function relativePose(tip, flower) {
  const x = tip.x - flower.x;
  const y = tip.y - flower.y;
  const r = flower.r + TIP;
  const scale = Math.max(r, Math.abs(tip.x), Math.abs(tip.y),
    Math.abs(flower.x), Math.abs(flower.y));
  return { x, y, r, scale };
}

// Allow for rounding when a long interval is split at a contact pose.
function separation(x, y, r, scale) {
  const gap = x*x + y*y - r*r;
  return Math.abs(gap) <= 8 * Number.EPSILON * r * scale ? 0 : gap;
}

function discriminant(before, after, start, middle, end, scale) {
  const { x: x0, y: y0, r: r0 } = before;
  const { x: x1, y: y1, r: r1 } = after;
  // Inside at the end, the two terms have the same sign.
  if (end < 0) return middle*middle - start*end;

  // On short grazes the gaps are small. Using them directly keeps the
  // roundoff allowance from growing relative to the length of the swipe.
  if (start <= r0*r0 && end <= r1*r1) {
    const disc = middle*middle - start*end;
    const error = 8 * Number.EPSILON * scale *
      (r0 * (end - middle) + r1 * (start - middle));
    return Math.abs(disc) <= error ? 0 : disc;
  }

  // Expand middle^2 - start*end to avoid subtracting two fourth
  // powers of the travel distance on a long swipe past a small disc.
  const u = x0*r1 - x1*r0;
  const v = y0*r1 - y1*r0;
  const cross = x0*y1 - x1*y0;
  const disc = u*u + v*v - cross*cross;
  // Bound roundoff in each difference of products at the pose scale.
  const error = 4 * Number.EPSILON * scale * (
    (Math.abs(u) + Math.abs(v)) * (r0 + r1) +
    Math.abs(cross) * (Math.abs(x0) + Math.abs(x1) + Math.abs(y0) + Math.abs(y1))
  );
  return Math.abs(disc) <= error ? 0 : disc;
}

// First contact as a fraction of this sample. A new touch has no sweep.
function entry(before, after) {
  const { x: x1, y: y1, r: r1 } = after;
  const scale = Math.max(before?.scale ?? 0, after.scale);
  const end = separation(x1, y1, r1, scale);
  if (!before) return end <= 0 ? 1 : null;

  const { x: x0, y: y0, r: r0 } = before;
  const start = separation(x0, y0, r0, scale);
  if (start <= 0) return 0;

  // Squared distance minus squared radius is
  // start*(1-t)^2 + 2*middle*t*(1-t) + end*t^2.
  const middle = x0*x1 + y0*y1 - r0*r1;
  if (end === 0) return middle < 0 ? start / (start - 2*middle) : 1;
  if (end > 0 && middle >= 0) return null;
  const disc = discriminant(before, after, start, middle, end, scale);
  if (disc < 0) return null;
  const root = Math.sqrt(disc);

  // Choose the equivalent first root that avoids cancellation. This
  // also handles a linear gap or a stationary tip without special cases.
  if (middle > 0) return (middle + root) / (middle + root - end);
  return start / (start - middle + root);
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
      if (this.lit.has(flower.id)) continue;
      const pose = relativePose(tip, flower);
      const t = entry(this.previousPoses.get(flower.id), pose);
      this.previousPoses.set(flower.id, pose);
      if (t !== null) hits.push({ id: flower.id, t });
    }
    this.previousTip = { ...tip };

    hits.sort((a, b) => a.t - b.t);
    const sparks = [];
    for (let i = 0; i < hits.length;) {
      // Anchor the whole group to its earliest hit, even after sorting by ID.
      let j = i + 1;
      const cutoff = hits[i].t + TIE_MS / dt + 8 * Number.EPSILON;
      while (j < hits.length && hits[j].t <= cutoff) j++;
      const group = hits.slice(i, j).sort((a, b) => a.id - b.id);
      for (const { id, t } of group) {
        this.lit.add(id);
        sparks.push({
          id,
          ms: start + t * dt,
          x: mix(from.x, tip.x, t),
          y: mix(from.y, tip.y, t),
        });
        if (this.lit.size === CHARGES) return sparks;
      }
      i = j;
    }
    return sparks;
  }
}
