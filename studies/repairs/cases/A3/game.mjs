// Lantern Orchard. Screen pixels, x right and y down. Each new stroke
// has two charges. A flower can light only once during a stroke.
const TIP = 2;
const CHARGES = 2;

// First entry of segment a..b into a flower, as a fraction of a frame.
function entry(a, b, flower) {
  const x = a.x - flower.x;
  const y = a.y - flower.y;
  const radius = flower.r + TIP;
  const separation = x*x + y*y - radius*radius;
  if (separation <= 0) return 0;

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length2 = dx*dx + dy*dy;
  const toward = -(x*dx + y*dy);
  if (length2 === 0 || toward <= 0) return null;
  const disc = toward*toward - length2*separation;
  if (disc < 0) return null;
  const t = separation / (toward + Math.sqrt(disc));
  return t <= 1 ? t : null;
}

function mix(start, end, t) {
  return start + t * (end - start);
}

export class Brush {
  constructor() {
    this.time = 0;
    this.previousTip = null;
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
      this.lit.clear();
      return [];
    }

    const from = this.previousTip ?? tip;
    const hits = [];
    for (const flower of flowers) {
      if (this.lit.has(flower.id)) continue;
      const t = entry(from, tip, flower);
      if (t === null) continue;
      hits.push({ id: flower.id, t: this.previousTip ? t : 1 });
    }

    hits.sort((a, b) => a.t - b.t || a.id - b.id);
    const sparks = [];
    for (const { id, t } of hits) {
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
    return sparks;
  }
}
