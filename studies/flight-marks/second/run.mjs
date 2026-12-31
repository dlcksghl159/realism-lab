// Reserved run only. Reuse the published renderer, readers and counts unchanged.
import assert from "node:assert/strict"
import {readFileSync, writeFileSync} from "node:fs"
import {ages, run} from "../bench.mjs"
import {tables} from "../tables.mjs"
import {verifier} from "../verify.mjs"
import {styles} from "../stage.mjs"

const option = process.argv[2] ?? "--check"
if (!["--write", "--check", "--rows"].includes(option) || process.argv.length > 3)
  throw Error("Use --check, --write or --rows")

const reserved = {gaps: [3.25], speeds: [12, 16], turns: [Infinity, 0.045], schedules: [24]}
assert.deepEqual(ages(24, 40), [0])
assert.deepEqual(ages(24, 120), [0, 1/24, 2/24])

const verify = verifier()
const data = run(reserved, verify.visitor)
const checks = verify.summary()
assert.equal(data.trials.length, 256)
assert.equal(data.pictures.length, 768)
assert.deepEqual(checks, {frames: 2304, triples: 1536})

function margins(wave, text) {
  const result = []
  const [header, ...rows] = text.trimEnd().split(/\r?\n/).map(r => r.split("\t"))
  for (const row of rows) {
    const q = Object.fromEntries(header.map((field, i) => [field, row[i]]))
    if (q.ink_style !== "Five" || q.base_style !== "Bare") continue
    if (q.history !== "straight" && q.base_clock !== "Rim") continue
    const budget = q.history === "straight" && q.span === "40" ? 5 : -2
    const delta = Number(q.gain25) - Number(q.loss25)
    const pass = 100 * delta >= budget * Number(q.n)
    result.push([wave, q.view, q.history, q.span, q.base_clock, q.n, delta, q.delta25_pp, budget, Number(pass)])
  }
  return result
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
  const outputs = tables(data)
  const previous = readFileSync(new URL("../pairs.tsv", import.meta.url), "utf8")
  const decisions = [...margins("first", previous), ...margins("second", outputs["pairs.tsv"])]
  assert.equal(decisions.length, 28)
  const title = ["wave", "view", "history", "span", "base_clock", "n", "net25", "delta25_pp", "budget_pp", "pass"]
  outputs["decision.tsv"] = [title, ...decisions].map(r => r.join("\t")).join("\n") + "\n"
  for (const [file, body] of Object.entries(outputs)) {
    const target = new URL(file, import.meta.url)
    if (option === "--write") writeFileSync(target, body)
    else if (readFileSync(target, "utf8").replaceAll("\r\n", "\n") !== body) throw Error("Changed " + file)
  }
  console.log(checks, {throws: data.trials.length, finalFrames: data.pictures.length, distinct: data.distinct})
  for (const [name, test] of [["Straight", d => d[2] === "straight"], ["Rebounds", d => d[2] !== "straight"]]) {
    const group = decisions.filter(test)
    console.log(name, group.filter(r => r.at(-1)).length, "of", group.length, "within budget")
  }
  console.log(option, Object.keys(outputs).join(" "))
}
