// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;
const TIE_MS = 0.000001;

// Linear motion and growth keep a separating axis valid between endpoints.
function separated(a, b, r0, r1) {
  return (a > r0 && b > r1) || (a < -r0 && b < -r1);
}

// Express the input doubles in common binary units. Exact integer products
// distinguish a tangent from a near miss even on a long sweep.
function fixed(...values) {
  const shifts = [];
  let common = 0n;
  const integers = values.map(value => {
    let shift = 0n;
    while (Number.isFinite(value) && !Number.isInteger(value)) {
      value *= 2 ** 64;
      shift += 64n;
    }
    shifts.push(shift);
    if (shift > common) common = shift;
    return BigInt(value);
  });
  return integers.map((n, i) => n << (common - shifts[i]));
}

// First contact as a fraction of the frame, in the flower's moving frame.
function entry(a, b, f, g) {
  if (separated(a.x - f.x, b.x - g.x, f.r + TIP, g.r + TIP) ||
      separated(a.y - f.y, b.y - g.y, f.r + TIP, g.r + TIP)) return null;

  const [ax, ay, bx, by, fx, fy, fr, gx, gy, gr, tip] =
    fixed(a.x, a.y, b.x, b.y, f.x, f.y, f.r, g.x, g.y, g.r, TIP);
  const x0 = ax - fx;
  const y0 = ay - fy;
  const r0 = fr + tip;
  const start = x0*x0 + y0*y0 - r0*r0;
  if (start <= 0n) return 0;

  const x1 = bx - gx;
  const y1 = by - gy;
  const r1 = gr + tip;
  const end = x1*x1 + y1*y1 - r1*r1;
  const mixed = x0*x1 + y0*y1 - r0*r1;

  // Squared separation minus squared radius is
  // start*(1-t)^2 + 2*mixed*t*(1-t) + end*t^2.
  if (end >= 0n && mixed >= 0n) return end === 0n ? 1 : null;
  const disc = mixed*mixed - start*end;
  if (disc < 0n) return null;

  // For mixed <= 0, (1-t)/t = (-mixed + sqrt(disc))/start.
  // Otherwise use its reciprocal t/(1-t) = (mixed + sqrt(disc))/-end.
  // Divide before conversion to keep 64 fractional bits in the ratios.
  const denominator = mixed <= 0n ? start : -end;
  const magnitude = mixed <= 0n ? -mixed : mixed;
  const linear = Number((magnitude << 64n) / denominator);
  const root = Math.sqrt(Number((disc << 128n) / (denominator*denominator)));
  const fraction = 1 / (1 + (linear + root) * 2 ** -64);
  return mixed <= 0n ? fraction : 1 - fraction;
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
      if (this.lit.size === CHARGES) break;
      if (this.lit.has(flower.id)) continue;
      const previous = this.previousFlowers.get(flower.id);
      this.previousFlowers.set(flower.id, { ...flower });
      const t = entry(from, tip, previous ?? flower, flower);
      if (t === null) continue;
      hits.push({ id: flower.id, t: this.previousTip ? t : 1 });
    }

    hits.sort((a, b) => a.t - b.t);
    const sparks = [];
    for (let i = 0; i < hits.length && this.lit.size < CHARGES;) {
      // Anchor at the first hit. Allow a few rounding errors at the inclusive cutoff.
      const cutoff = hits[i].t + TIE_MS / dt + 4 * Number.EPSILON;
      let end = i + 1;
      while (end < hits.length && hits[end].t <= cutoff) end++;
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
