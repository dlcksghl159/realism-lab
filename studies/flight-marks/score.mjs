// Node 22. No dependencies, clock, network, or imported participant records.
import assert from "node:assert/strict"
import {readFileSync, writeFileSync} from "node:fs"
import {first, run} from "./bench.mjs"
import {tables} from "./tables.mjs"
import {figures} from "./figures.mjs"
import {twins} from "./twins.mjs"
import {verifier} from "./verify.mjs"
import {styles} from "./stage.mjs"

const option = process.argv[2] ?? "--check"
if (!["--write", "--check", "--rows"].includes(option) || process.argv.length > 3)
  throw Error("Use --check, --write or --rows")

const verify = verifier()
const data = run(first, verify.visitor)
const checks = verify.summary()
assert.equal(data.trials.length, 3072)
assert.equal(data.pictures.length, 2304)
assert.deepEqual(checks, {frames: 41472, triples: 18432})
const example = twins()
assert.equal(example.pairs, 192)
assert.equal(example.earlierDifferent, 192)
for (const t of data.trials) {
  for (const alt of ["Two", "Solid"]) {
    for (const method of ["Fit", "Rim", "Ink"]) {
      const a = t.readings[alt][method], b = t.readings.Five[method]
      assert.deepEqual([a.ms, a.early, a.late], [b.ms, b.early, b.late])
    }
    assert.equal(t.readings[alt].reason, t.readings.Five.reason)
  }
  if (t.history === "straight") {
    for (const style of styles) assert.equal(t.readings[style].Ink.covered, true)
  }
}

function rows() {
  const line = cells => console.log(cells.join("\t"))
  line(["view", "width", "direction", "shift", "history", "gap", "speed", "rate", "span", "poses", "style",
    "kept", "reason", "contact_ms", "fit_ms", "rim_ms", "ink_ms", "rim_low_ms", "rim_high_ms", "ink_low_ms", "ink_high_ms"])
  for (const t of data.trials) for (const style of styles) {
    const r = t.readings[style]
    line([t.view, t.width, t.direction, t.shift, t.history, t.s, t.v, t.rate, t.span, t.poses, style,
      r.kept, r.reason, t.truth, r.Fit.ms ?? "-", r.Rim.ms ?? "-", r.Ink.ms ?? "-",
      r.Rim.early, r.Rim.late, r.Ink.early, r.Ink.late])
  }
}

if (option === "--rows") rows()
else {
  const outputs = {...tables(data), ...figures(data.trials, example)}
  for (const [name, body] of Object.entries(outputs)) {
    const target = new URL(name, import.meta.url)
    if (option === "--write") writeFileSync(target, body)
    else if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== body) throw Error("Changed " + name)
  }
  console.log(checks, {throws: data.trials.length, finalFrames: data.pictures.length, distinct: data.distinct})
  console.log("Extra matched pictures", example)
  console.log(option, Object.keys(outputs).join(" "))
}
