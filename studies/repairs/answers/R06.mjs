// Reed Relay. One fixed tick is 1/60 s. Height is measured in pixels above
// flat ground at the courier's feet. Positive vertical speed means rising.
const LAUNCH = 9;
const CUT = 4;
const BUFFER = 4;

function pose(height, speed) {
  if (height === 0 && speed === 0) return "perch";
  if (speed > 0) return "lift";
  if (speed < 0) return "dive";
  return "float";
}

export class Hopper {
  // Optional spawn in midair. Integers, 0 <= height <= 500 and
  // -30 <= speed <= 9. A spawn on the ground always has speed 0.
  constructor(height = 0, speed = 0) {
    this.height = height;
    this.speed = speed;
    this.buttons = { key: false, pad: false };
    this.remaining = 0;
  }

  // Each pair is [source, down]. Sources are "key" and "pad". The device
  // bridge may repeat an existing state. All changes are in delivery order.
  // Call once per tick, even when there are no changes.
  tick(changes = []) {
    const effects = [];
    // A tap can start and end in this batch. Releasing cuts the current
    // rise but leaves the pending jump available for a short hop.
    let held = this.buttons.key || this.buttons.pad;
    for (const [source, down] of changes) {
      const wasHeld = held;
      this.buttons[source] = down;
      held = this.buttons.key || this.buttons.pad;
      if (held === wasHeld) continue;
      if (held) this.remaining = BUFFER;
      else this.speed = Math.min(this.speed, CUT);
    }

    // Integrate a previous launch or a fall, then resolve floor contact.
    if (this.height > 0 || this.speed > 0) {
      this.height += this.speed;
      this.speed -= 1;
      if (this.height <= 0) {
        this.height = 0;
        this.speed = 0;
        effects.push("land");
      }
    }

    // Launch is visible this tick. It moves the feet on the next tick.
    if (this.height === 0 && this.speed === 0 && this.remaining > 0) {
      this.speed = held ? LAUNCH : CUT;
      this.remaining = 0;
      effects.push("spring");
    }
    this.remaining = Math.max(this.remaining - 1, 0);

    // Sprite pose is sampled after contact and launch. Effects are one-shot
    // particle cues, in draw order. Nothing from earlier ticks is included.
    return {
      height: this.height,
      speed: this.speed,
      pose: pose(this.height, this.speed),
      effects,
    };
  }
}
