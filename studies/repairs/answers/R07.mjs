// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;
const TIE_MS = 0.000001;

// Put the binary input values on one exact integer grid. This keeps a
// long sweep's discriminant from rounding a tangent into a miss or vice versa.
function commonGrid(values) {
  let maxShift = 0;
  const parts = values.map(value => {
    let shift = 0;
    // Multiplication by a power of two preserves every significant bit.
    while (Number.isFinite(value) && !Number.isInteger(value)) {
      value *= 2 ** 64;
      shift += 64;
    }
    maxShift = Math.max(maxShift, shift);
    return [BigInt(value), shift];
  });
  return parts.map(([n, shift]) => n << BigInt(maxShift - shift));
}

// First contact of tip a..b and flower f..g as a fraction of the interval.
function entry(a, b, f, g) {
  const reach = TIP + Math.max(f.r, g.r);
  const ax = a.x - f.x, ay = a.y - f.y;
  const bx = b.x - g.x, by = b.y - g.y;
  if (Math.min(ax, bx) > reach || Math.max(ax, bx) < -reach ||
      Math.min(ay, by) > reach || Math.max(ay, by) < -reach) return null;

  const [x0, y0, x1, y1, fx, fy, fr, gx, gy, gr, tip] = commonGrid([
    a.x, a.y, b.x, b.y, f.x, f.y, f.r, g.x, g.y, g.r, TIP,
  ]);
  const px = x0 - fx, py = y0 - fy, r = fr + tip;
  const qx = x1 - gx, qy = y1 - gy, s = gr + tip;

  // Squared separation minus squared combined radius is
  // c(1-t)^2 + 2k t(1-t) + e t^2. Its signs include both endpoints.
  const c = px*px + py*py - r*r;
  if (c <= 0n) return 0;
  const k = px*qx + py*qy - r*s;
  const e = qx*qx + qy*qy - s*s;
  if (k >= 0n && e >= 0n) return e === 0n ? 1 : null;
  const disc = k*k - c*e;
  if (disc < 0n) return null;

  // For u = t/(1-t), solve e u^2 + 2k u + c = 0 using the root form
  // that adds magnitudes. Limit coefficients to 500 bits so the scaled
  // discriminant fits in a Number even on unusually fine grids.
  const mask = c | (k < 0n ? -k : k) | (e < 0n ? -e : e);
  const shift = mask < (1n << 500n) ? 0n : BigInt(mask.toString(2).length - 500);
  const root = Math.sqrt(Number(disc >> (2n * shift)));
  if (k < 0n) {
    const start = Number(c >> shift);
    return start === 0 ? 0 : start / (start + root + Number(-k >> shift));
  }
  const end = Number(-e >> shift);
  const numerator = root + Number(k >> shift);
  return end === 0 ? 1 : numerator / (numerator + end);
}

function mix(start, end, t) {
  return start + t * (end - start);
}

export class Brush {
  constructor() {
    this.time = 0;
    this.previousTip = null;
    this.previousFlowers = new Map();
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
      this.previousFlowers.clear();
      this.lit.clear();
      return [];
    }

    const from = this.previousTip ?? tip;
    const hits = [];
    for (const flower of flowers) {
      const { id, x, y, r } = flower;
      const before = this.previousFlowers.get(id) ?? flower;
      this.previousFlowers.set(id, { x, y, r });
      if (this.lit.size === CHARGES || this.lit.has(id)) continue;
      const t = entry(from, tip, before, flower);
      if (t === null) continue;
      hits.push({ id, t: this.previousTip ? t : 1 });
    }

    hits.sort((a, b) => a.t - b.t);
    const sparks = [];
    for (let i = 0; i < hits.length && this.lit.size < CHARGES;) {
      // Anchor the window at its earliest hit so near-ties cannot chain.
      let end = i + 1;
      while (end < hits.length && (hits[end].t - hits[i].t) * dt <= TIE_MS) end++;
      const group = hits.slice(i, end).sort((a, b) => a.id - b.id);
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
      i = end;
    }
    this.previousTip = { ...tip };
    return sparks;
  }
}
