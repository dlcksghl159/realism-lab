import { placeCel } from './game.mjs';

const page = { width: 256, height: 128 };
const pose = { x: 100, y: 120, sx: 1, sy: 1, roll: 0, left: false };
const drawing = { width: 64, height: 64, pin: [32, 54], wick: [43, 21] };
const idle = { ...drawing, trim: [12, 4], tile: [0, 0, 40, 56], turned: false };
const step = { ...drawing, trim: [19, 6], tile: [64, 0, 40, 54], turned: false };

for (const cel of [idle, step]) {
  const { fan, glow } = placeCel(page, cel, pose);
  const leftEdge = Math.min(...fan.map(vertex => vertex.x));
  console.log({ trim: cel.trim, leftEdge, wickOnScreen: glow });
}
// At this scale the left edge of the visible art should move 7 pixels
// to the right between drawings. The pin and wick were both held still.
