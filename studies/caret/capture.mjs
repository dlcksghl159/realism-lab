// Independent layout reference. Run in fresh, offline Chromium contexts.
// This file deliberately knows no projection math or model predictions.
import { chromium } from "playwright"
import { readFile, writeFile } from "node:fs/promises"
import assert from "node:assert/strict"

const [action = "verify", scope = "both", ...extra] = process.argv.slice(2)
assert(["verify", "record"].includes(action) && !extra.length)
assert(["flat", "turn", "both"].includes(scope))
assert(action !== "record" || scope !== "both", "Record one condition at a time")

const css = `
  * { margin: 0; padding: 0 }
  body { background: #25272f }
  main { position: absolute; left: 96px; top: 52px; width: 696px; height: 380px;
         background: #556a64; overflow: hidden }
  article { position: absolute; width: 412px; height: 124px;
            background: #151e2b; transform-origin: left top }
  section { width: 100%; height: 100%; overflow: hidden }
  .cut { width: 184px }
  p { display: flex; position: relative; left: 48px; top: 32px;
      color: white; text-align: center; font: 42px/58px monospace }
  span { flex: 0 0 76px; height: 58px; box-shadow: inset 0 -2px #ccc }
  i { position: relative; flex: 0 0 0px; height: 58px }
  u, s { position: absolute; left: 0; width: 0; height: 0 }
  u { top: 0 }
  s { bottom: 0 }
  b { position: absolute; left: 0; width: 3px; height: 100%; background: gold }
  aside { position: absolute; width: 164px; height: 44px; background: ivory;
          color: #151e2b; font: 22px/44px serif; text-align: center }
`
const pageText = `<!doctype html><meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <style>${css}</style>
  <main><article><section><p></p></section></article></main>`

function measure({ moving, angle, phase }) {
  const edge = ["below", "above", "absent", "cut"].includes(phase)
  const moved = moving && phase !== "start"
  const prefix = ["start", "move"].includes(phase) ? "shan" : "sh"
  const play = document.querySelector("main")
  const sign = document.querySelector("article")
  sign.style.left = moved ? "200px" : "112px"
  sign.style.top = edge ? "258px" : moved ? "104px" : "140px"
  sign.style.transform = "perspective(500px) rotateY(" + angle + "deg)"
  document.querySelector("section").className = phase === "cut" ? "cut" : ""
  const line = document.querySelector("p")
  if (["scroll", "hold"].includes(phase)) line.style.left = "10px"
  for (const letter of "shan") {
    const cell = document.createElement("span")
    cell.textContent = letter
    line.append(cell)
  }
  // A zero-width flex item at the actual insertion boundary, between drawn letters.
  const cursor = document.createElement("i")
  cursor.innerHTML = "<u></u><s></s><b></b>"
  line.insertBefore(cursor, line.children[prefix.length] ?? null)
  const point = selector => {
    const rect = cursor.querySelector(selector).getBoundingClientRect()
    return [rect.x, rect.y]
  }
  const [x, y] = point("u")
  const [xf, foot] = point("s")
  const ink = cursor.querySelector("b")
  const bounds = ink.getBoundingClientRect()
  const hit = (x, y, target) => document.elementFromPoint(x, y) === target
  const visible = hit(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, ink)
  const row = { caret: [x, y, xf, foot], visible }
  if (!edge || phase === "absent") return row
  // Native popup policy is unknown. Observe our two explicit mock placements only.
  const strip = document.createElement("aside")
  play.append(strip)
  strip.textContent = "山　杉　善"
  const view = play.getBoundingClientRect()
  strip.style.left = x - view.left - strip.offsetWidth / 2 + "px"
  strip.style.top = (phase === "below" ? foot + 9 : y - 9 - strip.offsetHeight) - view.top + "px"
  const box = strip.getBoundingClientRect()
  row.strip = [box.left, box.top, box.right, box.bottom]
  row.fits = [box.left + 1, box.right - 1].every(xx =>
    [box.top + 1, box.bottom - 1].every(yy => hit(xx, yy, strip)))
  return row
}

const browser = await chromium.launch({ headless: true })
try {
  for (const batch of scope === "both" ? ["flat", "turn"] : [scope]) {
    const rows = {}
    for (const deviceScaleFactor of [1, 2]) {
      const ctx = await browser.newContext({
        offline: true, deviceScaleFactor, viewport: { width: 912, height: 484 }
      })
      const page = await ctx.newPage()
      assert.equal(await page.evaluate(() => devicePixelRatio), deviceScaleFactor)
      for (const route of batch === "flat" ? ["fixed", "move", "edge"] : ["fixed", "move"]) {
        const phases = route === "edge" ? ["below", "above", "absent", "cut"] :
          ["start", "move", "inside", "scroll", "hold"]
        for (const phase of phases) {
          await page.setContent(pageText)
          const key = [route, deviceScaleFactor, phase].join("-")
          rows[key] = await page.evaluate(measure, {
            moving: route !== "fixed", angle: batch === "flat" ? 0 : 55, phase
          })
        }
      }
      await ctx.close()
    }
    const file = new URL(batch + ".json", import.meta.url)
    if (action === "record") {
      const record = { chromium: browser.version(), rows }
      await writeFile(file, JSON.stringify(record, null, 2) + "\n", { flag: "wx" })
    } else {
      const saved = JSON.parse(await readFile(file, "utf8"))
      assert.deepEqual(Object.keys(saved.rows), Object.keys(rows))
      for (const [key, result] of Object.entries(rows)) {
        const expected = saved.rows[key]
        assert.equal(result.visible, expected.visible, key)
        assert.equal(result.fits, expected.fits, key)
        for (const name of ["caret", "strip"]) {
          assert.equal(result[name]?.length, expected[name]?.length, key)
          result[name]?.forEach((number, i) =>
            assert(Math.abs(number - expected[name][i]) < 0.01, key + " " + name))
        }
      }
    }
    console.log(action, batch, Object.keys(rows).length, "frames, Chromium", browser.version())
  }
} finally {
  await browser.close()
}
