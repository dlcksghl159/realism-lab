import {createStage, paint, palette, styles} from "./stage.mjs"
import {straight, rebound} from "./twins.mjs"

const paper = "#f6f4eb", dark = "#142f3b", gray = "#48616a", teal = "#007770"
const berry = "#a92f5f", quiet = "#dce3de"
const line = (x, y, X, Y, c = quiet, w = 2, dash = "") =>
  `<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}"${dash ? ' stroke-dasharray="' + dash + '"' : ""}/>`
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
const dot = (x, y, radius, color) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${color}"/>`
const label = (x, y, s, size = 19, color = dark, weight = 400, anchor = "start") =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`
function page(width, height, title, description, content) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="heading description">`,
    `<title id="heading">${title}</title><desc id="description">${description}</desc>`,
    '<g font-family="Arial, Helvetica, sans-serif">',
    rect(0, 0, width, height, paper), ...content, "</g>", "</svg>", "",
  ].join("\n")
}

// Group identical neighbouring pixels, then merge vertically aligned runs.
// The view at 2× or 3× uses the same hard pixel boundaries as the measured image.
function crop(frame, ox, oy, w, h, x, y, k) {
  const paths = palette.map(() => [])
  let open = new Map()
  const close = r => paths[r.id].push(`M${r.x} ${r.y}h${r.width}v${r.height}h-${r.width}z`)
  for (let j = 0; j < h; ++j) {
    const next = new Map()
    const row = frame.pixels.subarray((oy + j) * frame.width + ox, (oy + j) * frame.width + ox + w)
    for (let i = 0; i < w;) {
      const id = row[i], start = i++
      while (i < w && row[i] === id) ++i
      if (id === 14) continue
      const key = [id, start, i].join("-")
      const run = open.get(key) ?? {id, x: start, y: j, width: i - start, height: 0}
      ++run.height
      next.set(key, run)
      open.delete(key)
    }
    for (const r of open.values()) close(r)
    open = next
  }
  for (const r of open.values()) close(r)
  return [
    `<g transform="translate(${x} ${y}) scale(${k})" shape-rendering="crispEdges">`,
    rect(0, 0, w, h, palette[14]),
    ...paths.map((p, i) => p.length ? `<path fill="${palette[i]}" d="${p.join("")}"/>` : "").filter(Boolean),
    "</g>",
  ].join("\n")
}

const scene = view => createStage({view, width: 640, direction: 1, shift: 0})
function glimpse(trials) {
  const title = "What the trail adds in 40 milliseconds"
  const elems = [
    label(40, 60, title, 43, dark, 700),
    label(42, 99, "Straight throws only. Each bar counts simulated catches out of 256, with a 25 ms allowance either way.", 21, gray),
  ]
  for (const [i, view] of ["Flat", "Depth"].entries()) {
    const x = 40 + 568 * i
    const frame = paint(scene(view), {s: 2.5, v: 18, b: Infinity}, "Five")
    elems.push(
      label(x, 150, i ? "3D   /   Approaching on a ramp" : "2D   /   Moving across the screen", 23, dark, 700),
      crop(frame, 314, 113, 272, 135, x, 166, 2),
    )
    for (const [j, span] of [40, 120].entries()) {
      const group = trials.filter(t => t.view === view && t.span === span && t.history === "straight")
      const y = 480 + 176 * j
      elems.push(label(x, y, `${span} ms visible`, 22, dark, 700))
      const readings = [["Bare", "Fit", "Fit", gray], ["Bare", "Rim", "Rim", teal], ["Five", "Ink", "Rim + five lines", berry]]
      for (const [row, [style, method, name, color]] of readings.entries()) {
        const n = group.filter(t => t.readings[style][method].hit(25)).length
        const top = y + 19 + 37 * row
        elems.push(label(x, top + 17, name, 20, color, 700),
          rect(x + 163, top, 320, 19, quiet), rect(x + 163, top, 320 * n / group.length, 19, color),
          label(x + 544, top + 17, n, 22, color, 700, "end"))
      }
    }
  }
  elems.push(
    line(40, 793, 1152, 793),
    label(40, 830, "One schedule leaves a single pose in 40 ms. Without the trail both methods then abstain, which counts as a miss.", 19, gray),
    label(40, 859, "When both answer, the lines cost six catches against Fit in 2D and gain 46 in 3D.", 19, dark, 700),
  )
  return page(1192, 890, title,
    "At 40 ms the counts for Fit, Rim and Rim with five lines are 192, 174 and 248 in 2D and 132, 144 and 238 in perspective. With 120 ms of history, Rim matches the marks in both views.", elems)
}

function commonPose(example) {
  const title = "One picture, two catch times"
  const e = [
    label(42, 59, title, 43, dark, 700),
    label(44, 98, "Both throws covered the same span in the last 100 ms. Only one kept moving toward the glove.", 21, gray),
    label(42, 152, "The last frame of either throw", 23, dark, 700),
    crop(paint(scene("Flat"), straight, "Five"), 326, 113, 260, 135, 42, 172, 2),
    label(612, 152, "Gap to the gate in ball radii", 23, dark, 700),
  ]
  const x = age => 1104 - 4.24 * age, y = g => 367 - (g - 2.5) * 171
  for (const g of [2.5, 3, 3.5]) {
    e.push(label(654, y(g) + 7, g.toFixed(1), 19, gray, 400, "end"), line(x(100), y(g), x(0), y(g)))
  }
  for (const [age, name] of [[100, "−100 ms"], [65, "−65 ms"], [0, "Now"]]) {
    e.push(line(x(age), y(3.5), x(age), y(2.5), quiet, 2, "5 5"),
      label(x(age), 400, name, 19, gray, 400, "middle"))
  }
  const early = 2.5 + rebound.v * (0.065 - 0.75 * 0.035)
  e.push(line(x(100), y(3.5), x(0), y(2.5), teal, 5),
    line(x(100), y(early), x(65), y(3.5), berry, 5), line(x(65), y(3.5), x(0), y(2.5), berry, 5),
    dot(x(100), y(3.5), 6, teal), dot(x(100), y(early), 6, berry), dot(x(65), y(3.5), 7, berry),
    dot(x(0), y(2.5), 7, dark),
    label(847, 186, "Rebound", 19, berry, 700), label(773, 298, "Straight", 19, teal, 700),
    line(817, 276, 817, 252, teal, 1.5),
    label(42, 486, "The catch windows never overlap", 27, dark, 700),
    label(42, 518, "A dot marks contact. The band allows 25 ms on either side.", 19, gray))
  const timeX = t => 240 + (t - 100) * 4.3
  for (const t of [100, 150, 200, 250, 300]) {
    e.push(line(timeX(t), 554, timeX(t), 677, quiet), label(timeX(t), 708, t + " ms", 18, gray, 400, "middle"))
  }
  for (const [name, t, yy, color, light] of [["Straight", 250, 578, teal, "#b7ded2"], ["Rebound", 162.5, 648, berry, "#ecc6d3"]]) {
    e.push(label(43, yy + 8, name, 22, color, 700), line(240, yy, 1100, yy, quiet),
      rect(timeX(t - 25), yy - 19, 215, 38, light), dot(timeX(t), yy, 8, color),
      label(timeX(t) + 16, yy + 7, t + " ms", 19, color, 700))
  }
  const f = n => n.toFixed(1)
  e.push(line(42, 738, 1140, 738),
    label(42, 776, "Using only this frame, the clock predicts " + f(example.straight.still.ms) + " ms for both.", 21, dark, 700),
    label(42, 811, "Adding a frame 50 ms earlier puts the rebound at " + f(example.rebound.both.ms) + " ms, inside its window.", 21, gray))
  return page(1184, 846, title,
    "An extra construction uses a straight throw and a turn 65 milliseconds ago. Their final pixels match, yet the two catches fall 87.5 milliseconds apart.", e)
}

function sheet() {
  const title = "What stays on the ball after it turns?"
  const e = [label(38, 54, title, 39, dark, 700),
    label(39, 91, "Same ball, same incoming speed. The lower row shows a reversal 20 ms ago.", 20, gray)]
  const stage = scene("Flat")
  for (const [i, style] of styles.entries()) {
    const x = 38 + 190 * i
    e.push(label(x, 145, style, 21, dark, 700))
    for (const [j, b] of [Infinity, 0.02].entries()) {
      const frame = paint(stage, {s: 2.5, v: 18, b}, style)
      e.push(crop(frame, 325, 145, 118, 71, x, 162 + 122 * j, 1.5))
    }
  }
  e.push(label(38, 431, "On the return, old strokes can stick out in front. Reset removes the overhang and shortens the trail.", 20, gray))
  return page(1204, 462, title,
    "Bare, two lines, five lines, a cut rear, solid fill and reset. The full history sticks out ahead of the felt on the turn. Reset clears the mark.", e)
}

export function figures(trials, example) {
  return {"glimpse.svg": glimpse(trials), "twins.svg": commonPose(example), "marks.svg": sheet()}
}
