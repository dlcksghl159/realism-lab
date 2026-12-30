// Read-only UI check. No text field, keyboard commands or connection to an input method.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { chromium } from "playwright"

const url = file => new URL(file, import.meta.url)
const records = new Map()
for (const batch of ["flat", "turn"]) {
  const data = (await readFile(url(batch + ".tsv"), "utf8")).trim().split(/\r?\n/)
  const fields = data.shift().split("\t")
  for (const line of data) {
    const cells = line.split("\t")
    const row = Object.fromEntries(fields.map((field, i) => [field, cells[i]]))
    records.set(batch + "/" + row.trial, row)
  }
}

const editions = ["en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr"]
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 850 } })
  const problems = []
  page.on("pageerror", e => problems.push(e.message))
  page.on("request", req => {
    if (!req.url().startsWith(url("index.html").href)) problems.push(req.url())
  })
  const choose = (name, at) => page.locator("#" + name + " input").nth(at).check()
  const settle = () => page.evaluate(() =>
    new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  await page.goto(url("index.html?lang=ko").href)
  assert.equal(await page.locator("html").getAttribute("lang"), "ko")
  assert.equal(await page.locator("h1").textContent(), "구름 고개")
  const words = JSON.parse(await page.locator("#words").textContent())
  assert.deepEqual(Object.keys(words), editions)
  let layouts = 0
  for (const lang of editions) {
    await page.selectOption("#language", lang)
    assert.equal(await page.locator("html").getAttribute("lang"), lang)
    assert.equal(await page.title(), words[lang].title)
    assert.equal(await page.locator("#note").textContent(), words[lang].hints[2])
    for (const [width, font] of [[1280, 100], [320, 100], [640, 200]]) {
      await page.setViewportSize({ width, height: 840 })
      await page.evaluate(n => { document.documentElement.style.fontSize = n + "%" }, font)
      for (const mode of [2, 1]) {
        await choose("views", mode)
        await settle()
        const overflow = await page.evaluate(() => {
          const probes = ["html", "header", "select", "#metric", ".slot label", ".slot span", "footer"]
          return Array.from(document.querySelectorAll(probes.join(",")))
            .filter(item => item.clientWidth + 1 < item.scrollWidth)
            .map(item => [item.id || item.tagName, item.clientWidth, item.scrollWidth])
        })
        assert.deepEqual(overflow, [], [lang, width, font, mode] + " overflow " + JSON.stringify(overflow))
        layouts++
      }
    }
  }

  const phases = ["start", "move", "inside", "scroll"]
  const variants = ["below", "above", "absent", "cut"]
  const methods = ["cached", "end", "interpolate", "project"]
  let comparisons = 0
  await page.selectOption("#language", "en")
  await page.evaluate(() => { document.documentElement.style.fontSize = "" })
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 840 })
    for (const view of [0, 1, 2]) {
      await choose("views", view)
      const edge = view === 2
      await settle()
      for (const [j, phase] of (edge ? variants : phases).entries()) {
        if (!edge) await choose("steps", j)
        const prefix = edge ? "flat/edge" : view ? "turn/move" : "flat/move"
        const key = prefix + "-1-" + phase
        const row = records.get(key)
        for (const rule of edge ? [j] : [0, 1, 2, 3]) {
          await choose("rules", rule)
          const result = await page.evaluate(() => {
            const rect = id => document.getElementById(id).getBoundingClientRect()
            const root = rect("play")
            const scale = root.width / 696
            const marker = rect("cursor")
            const panel = rect("list")
            const pin = document.getElementById("anchor").getPointAtLength(0)
            const x = root.left + pin.x * scale
            const y = root.top + (pin.y + 20) * scale
            const above = panel.bottom <= marker.top
            const foot = panel.height && !above ? panel.top - 9 * scale : marker.bottom
            return {
              endpoints: [(marker.left - root.left) / scale + 96, (marker.top - root.top) / scale + 52,
                          (marker.right - root.left) / scale + 96, (marker.bottom - root.top) / scale + 52],
              visible: marker.left < rect("mask").right,
              strip: panel.height === 0 ? "absent" : panel.bottom > root.bottom ? "clipped" : "fits",
              clipped: Math.max(0, (panel.bottom - root.bottom) / scale),
              error: Number(document.getElementById("metric").dataset.error),
              value: document.getElementById("value").textContent,
              measuredError: Math.max(Math.abs(x - marker.left), Math.abs(y - marker.top),
                                      Math.abs(foot - marker.bottom)) / scale,
              listOffset: panel.height ? ((panel.left + panel.right) / 2 - x) / scale : 0,
              topGap: panel.height && above ? (y - panel.bottom) / scale : null
            }
          })
          const method = edge ? "project" : methods[rule]
          assert(Math.abs(result.error - Number(row[method])) < 0.000001, key + " " + method)
          assert.equal(result.value, Number(row[method]).toFixed(2))
          for (const [k, field] of ["x_top", "y_top", "x_foot", "y_foot"].entries()) {
            assert(Math.abs(result.endpoints[k] - Number(row[field])) < .05,
              key + " " + field + " " + result.endpoints[k] + " vs " + row[field])
          }
          assert.equal(result.visible, row.visible === "1", key)
          assert(Math.abs(result.measuredError - result.error) < .05, key + " drawn guide")
          assert(Math.abs(result.listOffset) < .05, key + " centered mock list")
          if (result.topGap !== null) assert(Math.abs(result.topGap - 9) < .05, key + " gap")
          if (edge) {
            assert.equal(result.strip, row.strip)
            assert(Math.abs(result.clipped - (Number(row.clipped_px) || 0)) < .05)
          }
          comparisons++
        }
      }
    }
  }
  assert.deepEqual(problems, [])
  console.log("Offline Chromium", browser.version(), layouts, "language and size checks,", comparisons, "scenes")
} finally {
  await browser.close()
}
