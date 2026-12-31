import assert from "node:assert/strict"
import {readFileSync, writeFileSync} from "node:fs"
import {createStage, paint, palette} from "../stage.mjs"

const option = process.argv[2] ?? "--check"
if (!["--write", "--check"].includes(option)) throw Error("Use --check or --write")
const [keys, ...rows] = readFileSync(new URL("age.tsv", import.meta.url), "utf8").trimEnd()
  .split(/\r?\n/).map(x => x.split("\t"))
const trials = rows.map(row => Object.fromEntries(keys.map((k, i) => [k, row[i]])))

function catches(ms, history, span, clock) {
  const cases = trials.filter(t => +t.ink_ms === +ms.toFixed(3) && t.history === history && +t.span === span)
  assert.equal(cases.length, 2)
  return cases.reduce((sum, t) => sum + Number(t[clock + "25"]), 0)
}

const dark = "#142f3b", gray = "#48616a", pale = "#dce3de", teal = "#007770", red = "#a92f5f"
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="1160" height="806" viewBox="0 0 1160 806" role="img" aria-labelledby="title summary">',
  '<title id="title">How old is the end of the trail?</title>',
  '<desc id="summary">Exploratory 24 Hz comparison. A fixed reader catches 2, 64 and 0 of 64 straight throws with 83, 100 and 125 milliseconds of ink. Supplying the duration gives 60, 64 and 60 catches. One more visible pose changes rebound catches from zero to 54.</desc>',
  '<g font-family="Arial, Helvetica, sans-serif">',
]
const text = (x, y, name, size, fill = dark, weight = 400) =>
  svg.push(`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}">${name}</text>`)
const box = (x, y, width, height, fill) => svg.push(
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`)
const dot = (x, y, color) => svg.push(`<circle cx="${x}" cy="${y}" r="7" fill="${color}"/>`)

function crop(frame, ox, oy) {
  const runs = palette.map(() => [])
  for (let j = 0; j < 73; ++j) {
    const start = (j + 144) * frame.width + 291
    for (let left = 0, right; left < 127; left = right) {
      const id = frame.pixels[start + left]
      right = left + 1
      while (right < 127 && frame.pixels[start + right] === id) ++right
      if (id !== 14) runs[id].push(`M${left} ${j}h${right - left}v1h${left - right}z`)
    }
  }
  svg.push(`<g transform="translate(${ox} ${oy}) scale(2)" shape-rendering="crispEdges">`)
  box(0, 0, 127, 73, palette[14])
  for (const [i, parts] of runs.entries()) if (parts.length)
    svg.push(`<path fill="${palette[i]}" d="${parts.join("")}"/>`)
  svg.push("</g>")
}

box(0, 0, 1160, 806, "#f6f4eb")
text(40, 55, "How old is the end of the trail?", 41, dark, 700)
text(41, 94, "Exploratory check at 24 Hz. The ball keeps its speed. Only the amount of history in the ink changes.", 20, gray)
text(41, 149, "Trail duration", 21, dark, 700)
text(41, 195, "Same last pose", 19, gray)
text(41, 222, "Same gate", 19, gray)
text(41, 249, "Same catch", 19, gray)
const stage = createStage({view: "Flat", width: 640, direction: 1, shift: 0})
const durations = [2000 / 24, 100, 125]
for (const [i, ms] of durations.entries()) {
  const x = 279 + i * 294
  // As in age.mjs, reparameterize the path in the paint pass only.
  const frame = paint(stage, {s: 3.25, v: 16 * (ms / 100), b: Infinity}, "Five")
  text(x, 149, ["83.3 ms", "100 ms", "125 ms"][i], 22, dark, 700)
  crop(frame, x, 166)
  for (const [j, method] of ["fixed", "known"].entries()) {
    const y = 384 + j * 50
    const n = catches(ms, "straight", 40, method), c = j === 0 ? red : teal
    box(x, y, 202, 23, pale)
    box(x, y, 202*n/64, 23, c)
    text(x + 218, y + 20, n, 24, c, 700)
  }
}
text(41, 357, "Simulated catches out of 64 straight throws with one visible pose", 22, dark, 700)
text(41, 404, "Assume 100 ms", 20, red, 700)
text(41, 454, "Use actual duration", 20, teal, 700)
box(41, 490, 1079, 2, pale)
text(41, 540, "After a turn, one earlier pose changes the answer", 28, dark, 700)
text(41, 576, "With only the felt edge, a second pose becomes available at 41.67 ms in this alignment.", 20, gray)
text(312, 622, "Earlier pose", 18, gray, 700)
text(824, 622, "Last pose", 18, gray, 700)
for (const [i, span] of [40, 42].entries()) {
  const y = 663 + i * 62
  const n = catches(100, "45", span, "rim")
  text(41, y + 7, span + " ms visible", 21, dark, 700)
  box(222, y - 2, 684, 4, pale)
  box(882 - 14*span, y - 9, 14*span, 18, "#8bd0bb")
  dot(882, y, teal)
  dot(882 - 14000/24, y, i ? teal : "#a6b4ae")
  text(932, y + 8, n + " / 64", 24, teal, 700)
}
text(41, 779, "The green band shows the visible interval. A gray dot marks a pose lost behind the shutter.", 19, gray)
svg.push("</g>", "</svg>", "")
const body = svg.join("\n")
const file = new URL("duration.svg", import.meta.url)
if (option === "--write") writeFileSync(file, body)
else assert.equal(readFileSync(file, "utf8").replaceAll("\r\n", "\n") === body, true)
console.log("Checked duration.svg")
