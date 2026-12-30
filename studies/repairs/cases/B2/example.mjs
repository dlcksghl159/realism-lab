import { chase } from './game.mjs';

const entry = { forward: [0, 0, 1], up: [0, 1, 0] };
const keys = [45, 85, 90, 95, 120].map(degrees => {
  const t = degrees * Math.PI / 180;
  return {
    center: [0, 8 * (1 - Math.cos(t)), 8 * Math.sin(t)],
    tangent: [0, Math.sin(t), Math.cos(t)],
    bank: 0
  };
});

for (const pose of chase(entry, keys)) {
  console.log('right', pose.right, 'eye', pose.eye);
}
// The car stays on a circle in the yz plane. With no bank, the camera's
// right axis should keep pointing along +x throughout this part of the loop.
