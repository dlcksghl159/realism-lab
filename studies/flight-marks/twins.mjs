// A separate construction after the first pass. No samples from this file enter the tables.
import {strict as assert} from "node:assert"
import {stages} from "./bench.mjs"
import {styles, createStage, paint} from "./stage.mjs"
import {observe, predict} from "./clocks.mjs"

export const straight = {s: 2.5, v: 10, b: Infinity}
export const rebound = {s: 2.5, v: 200 / 13, b: 0.065}

export function twins() {
  let pairs = 0, earlierDifferent = 0
  for (const camera of stages()) {
    const stage = createStage(camera)
    for (const style of styles) {
      const a = paint(stage, straight, style)
      const b = paint(stage, rebound, style)
      assert.equal(Buffer.compare(a.pixels, b.pixels), 0)
      ++pairs
      const earlyA = paint(stage, straight, style, 0.050)
      const earlyB = paint(stage, rebound, style, 0.050)
      if (Buffer.compare(earlyA.pixels, earlyB.pixels)) ++earlierDifferent
    }
  }
  const stage = createStage({view: "Flat", width: 640, direction: 1, shift: 0})
  const read = shot => {
    const now = observe(paint(stage, shot, "Five"), 0)
    const earlier = observe(paint(stage, shot, "Five", 0.05), 0.05)
    return {still: predict([now]).Ink, both: predict([now, earlier]).Ink}
  }
  return {pairs, earlierDifferent, straight: read(straight), rebound: read(rebound)}
}
