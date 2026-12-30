// Optional transfer. No listener runs in an existing browser or outside these throwaway pages.
import assert from "node:assert/strict"
import { readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const { chromium } = require("playwright")
const sample = new URL("field.html", import.meta.url).href
const fixture = new URL("chromium.json", import.meta.url)
const record = process.argv[2] === "--record"
assert(process.argv.length === 2 || (record && process.argv.length === 3))
const words = { ja:["や", "やま"], ko:["사", "산"], zh:["sh", "shan"] }
const keys = ["release", "latched", "review", "buttons", "attempts", "down", "up", "repeat"]
const scripts = [
  ["empty", "DU"], ["plain", "DU"], ["insert", "FDU"], ["cancel", "12XDU"],
  ["repeat", "12DFDU"], ["late-edit", "D12FU"], ["blur", "DBU"], ["orphan", "U"],
  ["new-key", "12DFUDU"], ["button", "12FDUTP"], ["early-up", "12DUF"],
  ["modified", "12MFU"], ["plain-repeat", "DDU"],
  ...Object.keys(words).flatMap(lang => [
    [lang + "-down", "12DFU", lang], [lang + "-end", "12FDU", lang]
  ])
]
const forms = [["plain", "DU"], ["down", "12DFU"], ["end", "12FDU"], ["held", "12DDFU"]]
const markup = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; form-action \'none\'">' +
  '<form><input id="draft" autocomplete="off"><button type="submit">Try</button></form>'

// This observer is independent of the page's own bounded event list.
function observe({ mode, base, preview, final }) {
  const field = document.querySelector("#draft")
  const button = document.querySelector("form button") || document.getElementById("send")
  const events = window.observed = []
  let editing = false
  for (const [name, tag] of [["focus","focus"], ["blur","blur"], ["compositionstart","start"],
      ["compositionupdate","update"], ["compositionend","end"]]) {
    field.addEventListener(name, () => {
      if (tag === "start") editing = true
      if (tag === "end") editing = false
      events.push(tag)
    })
  }
  for (const [name, tag] of [["input","input"], ["beforeinput","before"]]) {
    field.addEventListener(name, e => events.push(tag + (e.isComposing ? "+" : "-")))
  }
  for (const type of ["keydown","keyup"]) field.addEventListener(type, e => {
    if (e.code !== "Enter") return
    const tag = type === "keyup" ? "up" : e.repeat ? "again" : e.shiftKey ? "modified" : "down"
    events.push(tag + (e.isComposing ? "+" : "-"))
    if (mode === "block-idle" && type === "keydown" && !editing && !e.isComposing) {
      e.preventDefault()
      events.push("blocked")
    }
  })
  button.addEventListener("click", () => events.push(mode === "field" ? "button" : "click"))
  if (field.form) field.form.addEventListener("submit", e => {
    e.preventDefault()
    const phase = field.value === base ? "prefix" : field.value === preview ? "preview" :
      field.value === final ? "final" : "other"
    events.push("submit." + phase)
  })
  field.value = base
  field.focus()
  field.setSelectionRange(base.length, base.length)
}

async function capture(context, mode, [id, steps, lang = "ja"]) {
  const page = await context.newPage()
  page.setDefaultTimeout(4000)
  let errors = 0
  page.on("pageerror", () => { errors++ })
  if (mode === "field") await page.goto(sample)
  else await page.setContent(markup)
  const base = id === "empty" ? "" : "North "
  const final = base + "山"
  const [first, second] = words[lang]
  await page.evaluate(observe, { mode, base, preview:base + second, final })
  const client = await context.newCDPSession(page)
  const compose = text => client.send("Input.imeSetComposition",
    { text, selectionStart:text.length, selectionEnd:text.length })
  const kb = page.keyboard
  const direct = mode.startsWith("cdp-")
  const enter = down => {
    if (!direct) return down ? kb.down("Enter") : kb.up("Enter")
    const type = !down ? "keyUp" : mode === "cdp-raw" ? "rawKeyDown" : "keyDown"
    return client.send("Input.dispatchKeyEvent", { type, key:"Enter", code:"Enter",
      windowsVirtualKeyCode:13, ...(down && mode === "cdp-text" ? {text:"\r"} : {}) })
  }
  const field = page.locator("#draft")
  let expected = base
  const mismatches = []
  for (const [index, action] of Array.from(steps).entries()) {
    switch (action) {
      case "1": await compose(first); expected = base + first; break
      case "2": await compose(second); expected = base + second; break
      case "F": await client.send("Input.insertText", {text:"山"}); expected = final; break
      case "X": await compose(""); expected = base; break
      case "D": await enter(true); break
      case "M": await kb.down("Shift"); await kb.down("Enter"); break
      case "U": await enter(false); if (steps.includes("M")) await kb.up("Shift"); break
      case "B": await page.locator("#send").focus(); await field.focus(); break
      case "T": await kb.press("Tab"); break
      case "P": await kb.press("Space"); break
      default: throw Error("Unknown scripted action")
    }
    // No value leaves the page, even on failure.
    if (!await field.evaluate((el, value) => el.value === value, expected)) mismatches.push(index + 1)
  }
  const events = await page.evaluate(() => window.observed.join(" "))
  const row = { mode, id, steps, mismatches, events }
  if (mode === "field") {
    const ui = await page.evaluate(keys => {
      const el = id => document.getElementById(id)
      return {
        trace:Array.from(el("events").children, node => node.dataset.event).join(" "),
        counts:Object.fromEntries(keys.map(id => [id, Number(el(id).textContent)])),
        focus:el("focus").textContent, mode:el("mode").textContent, review:el("hint").hasAttribute("data-review")
      }
    }, keys)
    assert.equal(ui.trace, events, id + " live counter and independent observer disagreed")
    delete ui.trace
    row.ui = ui
  }
  assert.equal(errors, 0)
  await page.close()
  return row
}

async function inspect(context) {
  const page = await context.newPage()
  await page.goto(sample)
  for (const width of [320, 390, 570, 600, 790, 801, 1280]) {
    await page.setViewportSize({width, height:800})
    for (const lang of Object.keys(words)) {
      await page.locator('[data-lang="' + lang + '"]').click()
      assert(await page.locator("#" + lang).isVisible())
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
  }
  await page.locator("#draft").focus()
  await page.keyboard.insertText("山")
  await page.keyboard.press("Enter")
  assert.equal(await page.locator("#attempts").textContent(), "1")
  await page.locator("#reset").click()
  assert(await page.evaluate(() => {
    const el = id => document.getElementById(id)
    return document.activeElement === el("draft") && !el("draft").value &&
      el("events").childElementCount === 1 && el("attempts").textContent === "0"
  }))
  await page.close()
}

const browser = await chromium.launch({headless:true})
try {
  const context = await browser.newContext({offline:true, serviceWorkers:"block", reducedMotion:"reduce"})
  let unexpected = 0
  await context.route("**/*", route => {
    if (route.request().url() === sample) return route.continue()
    unexpected++
    return route.abort()
  })
  const meta = {playwright:require("playwright/package.json").version, chromium:browser.version(), platform:process.platform}
  const rows = []
  for (const script of scripts) rows.push(await capture(context, "field", script))
  for (const mode of ["default", "block-idle"]) for (const script of forms) {
    rows.push(await capture(context, mode, script))
  }
  for (const mode of ["cdp-raw", "cdp-bare", "cdp-text"]) for (const script of forms.slice(0, 3)) {
    rows.push(await capture(context, mode, script))
  }
  await inspect(context)
  assert.equal(unexpected, 0)
  console.log(meta, scripts.length + " field runs,", rows.length - scripts.length + " form runs")
  if (record) {
    const lines = rows.map(row => "  " + JSON.stringify(row)).join(",\n")
    await writeFile(fixture, '{"meta":' + JSON.stringify(meta) + ',\n"runs":[\n' + lines + '\n]}\n')
    console.log("Updated chromium.json. Review differences and run the offline check.")
  } else {
    const previous = JSON.parse(await readFile(fixture, "utf8"))
    assert.equal(rows.length, previous.runs.length)
    rows.forEach((row, i) => assert.deepEqual(row, previous.runs[i], row.mode + " " + row.id))
    console.log("Matched the saved event orders and outcomes. Version metadata excluded.")
  }
} finally {
  await browser.close()
}
