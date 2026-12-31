// Exploratory sensitivity check. No inputs from this file enter the scheduled scores.
import assert from "node:assert/strict"
import {readFileSync, writeFileSync} from "node:fs"
import {stages, ages} from "../bench.mjs"
import {createStage, gap, historySeconds, paint} from "../stage.mjs"
import {observe, predict} from "../clocks.mjs"
import {verifier} from "../verify.mjs"

const option = process.argv[2] ?? "--check"
if (!["--write", "--check"].includes(option) || process.argv.length > 3)
  throw Error("Use --check or --write")

// The frozen renderer sweeps 100 ms. Rescale only its parameter for earlier positions.
// Every observed pose still has its real gap and time. The future continuation is unchanged.
function read(stage, shot, age, length) {
  const k = length / historySeconds
  const path = {s: shot.s, v: shot.v * k, b: shot.b / k}
  for (const t of [age, age + length, Math.min(age + length, Math.max(age, shot.b))])
    assert.ok(Math.abs(gap(path, t / k) - gap(shot, t)) < 1e-12)
  const frame = paint(stage, path, "Five", age / k)
  const reading = observe(frame, age)
  const bare = observe(paint(stage, shot, "Bare", age), age)
  assert.deepEqual(reading.rim, bare.rim)
  return reading
}

const verify = verifier()
const cases = new Map()
const hit = (ms, truth) => ms !== null && Math.abs(ms - truth) <= 25 + 1e-9
for (const camera of stages()) {
  const stage = createStage(camera)
  for (const b of [Infinity, 0.045]) for (const v of [12, 16]) {
    const shot = {s: 3.25, v, b}, truth = 3250 / v
    for (const length of [2 / 24, 0.1, 3 / 24]) {
      const poses = ages(24, 42).map(a => read(stage, shot, a, length))
      for (const span of [40, 42]) {
        const obs = poses.slice(0, ages(24, span).length)
        const exact = obs.map(o => o.stripe ? {...o, stripe: {...o.stripe, age: length}} : o)
        const fixed = predict(obs), informed = predict(exact)
        verify.visitor.prediction(obs, fixed)
        verify.visitor.prediction(exact, informed)
        const key = [camera.view, b === Infinity ? "straight" : "45", span, obs.length, (1000 * length).toFixed(3)].join("\t")
        if (!cases.has(key)) cases.set(key, [])
        cases.get(key).push({truth, fixed, informed})
      }
    }
  }
}

const rows = ["view\thistory\tspan\tposes\tink_ms\tn\tfit25\trim25\tfixed25\tknown25\tfixed_used\tknown_used\tfixed_abstain\tknown_abstain"]
for (const [key, group] of cases) {
  const count = fn => group.filter(fn).length
  assert.equal(group.length, 32)
  const cells = [
    key, group.length, count(r => hit(r.fixed.Fit.ms, r.truth)), count(r => hit(r.fixed.Rim.ms, r.truth)),
    ...["fixed", "informed"].map(s => count(r => hit(r[s].Ink.ms, r.truth))),
    ...["fixed", "informed"].map(s => count(r => r[s].reason === "used")),
    ...["fixed", "informed"].map(s => count(r => r[s].Ink.ms === null)),
  ]
  rows.push(cells.join("\t"))
}
assert.equal(rows.length, 25)
const target = new URL("age.tsv", import.meta.url)
const body = rows.join("\n") + "\n"
if (option === "--write") writeFileSync(target, body)
else if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== body) throw Error("Changed age.tsv")
console.log("Exploratory clock triples checked", verify.summary().triples)
