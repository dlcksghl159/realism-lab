import { overlay } from './game.mjs'

const camera = {
  eye: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1],
  viewport: { left: 0, top: 0, width: 640, height: 360 },
  inset: { left: 12, top: 12, right: 12, bottom: 12 },
  reticle: [320, 180], near: 0.5, fovY: 90
}

const display = overlay(camera, [
  { id: 1, position: [0, 0, 10], radius: 8 },
  { id: 2, position: [4, 2, -16], radius: 8 },
  { id: 3, position: [32, -6, 8], radius: 8 }
])

console.table(display.marks)
console.log('Tag upper right', display.tagAt(620, 30))
