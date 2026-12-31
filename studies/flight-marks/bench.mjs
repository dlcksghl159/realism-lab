import {deflateRawSync} from "node:zlib"
import {createStage, ink, paint, styles} from "./stage.mjs"
import {epsilon, observe, predict} from "./clocks.mjs"

export const first = {
  gaps: [2.5, 4], speeds: [10, 18], turns: [Infinity, 0.020, 0.065],
  schedules: [30, 60, 120, "uneven"],
}

export function ages(rate, span) {
  if (rate === "uneven") return [0, 0.050, 0.067, 0.083, 0.117].filter(a => a <= span / 1000)
  return Array.from({length: Math.floor(span * rate / 1000) + 1}, (_, i) => i / rate)
}

export function* stages() {
  for (const view of ["Flat", "Depth"])
    for (const width of [640, 320])
      for (const direction of [1, -1])
        for (const shift of [0, 0.25, 0.5, 0.75])
          yield {view, width, direction, shift}
}

export function* scenarios(spec) {
  for (const b of spec.turns)
    for (const s of spec.gaps)
      for (const v of spec.speeds) yield {s, v, b}
}

function picture(frame, bare, style) {
  const {width, pixels} = frame
  let lost = 0, rows = 0, bands = 0, previous = -2, nFelt = 0
  for (let i = 0; i < pixels.length; ++i) {
    if (bare.pixels[i] < ink) {
      ++nFelt
      if (pixels[i] >= ink) ++lost
    } else if (pixels[i] === ink) {
      const row = Math.floor(i / width)
      if (row > previous + 1) ++bands
      if (row !== previous) ++rows
      previous = row
    }
  }
  // Each strip occupies one contiguous block of rows at these two scales.
  const count = style === "Bare" ? 0 : style === "Two" ? 2 : style === "Solid" ? 1 : 5
  if (bands > count) throw Error("Unexpected split stroke")
  return {lost, nFelt, rows, missing: count - bands}
}

function scored(clock, truth) {
  const error = clock.ms === null ? null : clock.ms - truth
  const hit = w => error !== null && Math.abs(error) <= w + epsilon
  const interval = "early" in clock
  const covered = interval && clock.early - epsilon <= truth && truth <= clock.late + epsilon
  const narrow = w => interval && clock.late - clock.early <= 2 * w + epsilon
  return {...clock, error, hit, narrow, covered}
}

// The optional visitor is only used by the independent verification pass.
export function run(spec, visitor = {}) {
  const trials = [], pictures = [], unique = new Set()
  const schedules = spec.schedules.flatMap(rate => [120, 40].map(span => ({rate, span, times: ages(rate, span)})))
  const allAges = [...new Set(schedules.flatMap(s => s.times))].sort((a, b) => a - b)
  for (const camera of stages()) {
    const stage = createStage(camera)
    const prior = new Map()
    for (const shot of scenarios(spec)) {
      const truth = 1000 * shot.s / shot.v
      const history = Number.isFinite(shot.b) ? String(Math.round(shot.b * 1000)) : "straight"
      const attrs = {...camera, ...shot, history, truth}
      const samples = {}
      let bare
      for (const style of styles) {
        const seen = new Map()
        for (const age of allAges) {
          const frame = paint(stage, shot, style, age, age === 0)
          const reading = observe(frame, age)
          seen.set(age, reading)
          visitor.frame?.(frame, shot, age, style, reading, camera)
          if (age !== 0) continue
          if (style === "Bare") bare = frame
          // Lossless compression keeps equality exact while avoiding repeated backdrops in memory.
          const key = deflateRawSync(frame.pixels, {level: 1}).toString("latin1")
          unique.add(key)
          const slow = shot.v === spec.speeds[0], twin = prior.get(style)
          const equal = slow ? null : twin.key === key
          if (slow) prior.set(style, {key, truth})
          else if (twin.truth - truth <= 50) throw Error("Twin windows overlap")
          pictures.push({...attrs, style, key, equal, advance: reading.advance, ...picture(frame, bare, style)})
        }
        samples[style] = seen
      }
      for (const {rate, span, times} of schedules) {
        const trial = {...attrs, rate, span, poses: times.length, readings: {}}
        for (const style of styles) {
          const obs = times.map(a => samples[style].get(a))
          const result = predict(obs)
          visitor.prediction?.(obs, result, trial, style)
          if (history === "straight" && style === "Bare" && !scored(result.Rim, truth).covered)
            throw Error("Straight throw outside the bare rim interval")
          const item = {reason: result.reason, kept: result.kept}
          for (const method of ["Fit", "Rim", "Ink"]) item[method] = scored(result[method], truth)
          trial.readings[style] = item
        }
        trials.push(trial)
      }
    }
  }
  return {trials, pictures, distinct: unique.size}
}
