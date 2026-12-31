import {styles} from "./stage.mjs"

const count = (rows, f) => rows.filter(f).length
const mean = a => a.reduce((x, y) => x + y, 0) / a.length
const sd = a => {
  const m = mean(a)
  return Math.sqrt(mean(a.map(x => (x - m) ** 2)))
}
const fmt = n => Number.isFinite(n) ? (Math.abs(n) < 0.0005 ? "0.000" : n.toFixed(3)) : "-"
const wins = (rows, width = 25) => count(rows, c => c.hit(width))
const truth = c => c.error !== null
const windows = [15, 25, 40]

function groups(rows, fields) {
  const map = new Map()
  for (const row of rows) {
    const cells = fields.map(name => row[name])
    const key = cells.join("/")
    if (!map.has(key)) map.set(key, [cells, []])
    map.get(key)[1].push(row)
  }
  return map.values()
}

function tsv(header, rows) {
  const out = [header.join("\t")]
  for (const row of rows) {
    if (row.length !== header.length || row.some(v => v == null)) throw Error("Invalid row")
    out.push(row.join("\t"))
  }
  return out.join("\n") + "\n"
}

const fields = ["view", "history", "span"]
const marks = styles.filter(style => style !== "Bare")
const methods = ["Fit", "Rim", "Ink"]

function totals(trials) {
  const rows = []
  for (const [cells, group] of groups(trials, fields)) {
    for (const style of styles) for (const method of methods) {
      const data = group.map(t => t.readings[style][method])
      const errors = data.filter(truth).map(c => c.error)
      const interval = method === "Fit" ? Array(7).fill("-") : [
        count(data, c => c.covered),
        ...windows.flatMap(w => [count(data, c => c.narrow(w)), count(data, c => c.narrow(w) && !c.hit(w))]),
      ]
      rows.push([...cells, style, method, data.length, data.length - errors.length,
        ...windows.map(w => wins(data, w)), fmt(mean(errors)), fmt(mean(errors.map(Math.abs))), fmt(sd(errors)), ...interval])
    }
  }
  return tsv([...fields, "style", "clock", "n", "abstain", "hit15", "hit25", "hit40",
    "bias_ms", "mae_ms", "sd_ms", "contains", "narrow15", "wrong15", "narrow25", "wrong25", "narrow40", "wrong40"], rows)
}

function pairs(trials) {
  const rows = []
  for (const [cells, group] of groups(trials, fields)) {
    for (const style of marks) {
      for (const [base, method] of [["Bare", "Fit"], ["Bare", "Rim"], ["Five", "Ink"]]) {
        if (base === style) continue
        const data = group.map(t => [t.readings[style].Ink, t.readings[base][method]])
        const both = data.filter(([a, b]) => truth(a) && truth(b))
        const deltas = windows.map(w => fmt(100 * mean(data.map(([a, b]) => a.hit(w) - b.hit(w)))))
        rows.push([...cells, style, base, method, data.length,
          count(data, ([a, b]) => a.hit(25) && !b.hit(25)), count(data, ([a, b]) => !a.hit(25) && b.hit(25)),
          ...deltas, both.length, fmt(100 * mean(both.map(([a, b]) => a.hit(25) - b.hit(25)))),
          fmt(mean(both.map(([a, b]) => a.error - b.error))),
          fmt(mean(both.map(([a, b]) => Math.abs(a.error) - Math.abs(b.error))))])
      }
    }
  }
  return tsv([...fields, "ink_style", "base_style", "base_clock", "n", "gain25", "loss25",
    "delta15_pp", "delta25_pp", "delta40_pp", "both", "both25_pp", "bias_diff_ms", "mae_diff_ms"], rows)
}

function rates(trials) {
  const rows = [], axes = [...fields, "width", "rate", "poses"]
  for (const [cells, group] of groups(trials, axes)) {
    const outcomes = [["Bare", "Fit"], ["Bare", "Rim"], ...marks.map(style => [style, "Ink"])]
    rows.push([...cells, group.length, ...outcomes.map(([s, m]) => count(group, t => t.readings[s][m].hit(25))),
      ...outcomes.map(([s, m]) => count(group, t => !truth(t.readings[s][m])))])
  }
  const clocks = ["BareFit", "BareRim", ...marks]
  return tsv([...axes, "n", ...clocks, ...clocks.map(c => c + "_abstain")], rows)
}

function reasons(trials) {
  const rows = []
  for (const [cells, group] of groups(trials, fields)) {
    for (const style of marks) {
      const observations = group.map(g => g.readings[style])
      const used = observations.filter(o => o.reason === "used")
      rows.push([...cells, style, group.length, ...["none", "short", "ahead", "conflict", "used"].map(reason =>
        count(observations, o => o.reason === reason)), count(used, o => !o.Ink.covered),
        count(used, o => o.Ink.narrow(25) && !o.Ink.hit(25))])
    }
  }
  return tsv([...fields, "style", "n", "none", "short", "ahead", "conflict", "used", "used_outside", "used_wrong25"], rows)
}

function edges(pictures) {
  const rows = [], axes = ["view", "history", "width", "style"]
  for (const [cells, group] of groups(pictures, axes)) {
    const values = f => group.map(f)
    rows.push([...cells, group.length, new Set(values(i => i.key)).size,
      count(group, i => i.equal !== null), count(group, i => i.equal),
      fmt(mean(values(i => i.lost))), fmt(100 * mean(values(i => i.lost / i.nFelt))),
      Math.max(...values(i => i.lost)), count(group, i => i.advance > 0), Math.max(...values(i => i.advance)),
      Math.min(...values(i => i.rows)), Math.max(...values(i => i.rows)),
      count(group, i => i.missing > 0), values(i => i.missing).reduce((s, n) => s + n, 0)])
  }
  return tsv([...axes, "poses", "distinct", "pairs", "same", "mean_lost_px", "mean_lost_pct", "max_lost_px",
    "ahead", "max_ahead_px", "min_rows", "max_rows", "any_missing", "missing_strokes"], rows)
}

export function tables({trials, pictures}) {
  return {"totals.tsv": totals(trials), "pairs.tsv": pairs(trials), "rates.tsv": rates(trials),
    "reasons.tsv": reasons(trials), "edges.tsv": edges(pictures)}
}
