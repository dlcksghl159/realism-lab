// Read browser keyboard deliveries independently of the game's handlers.
// The optional recording mode creates new fixtures and will not replace them.
import { chromium } from "playwright"
import { readFile, writeFile } from "node:fs/promises"
import assert from "node:assert/strict"

const args = process.argv.slice(2)
const record = args[0] === "--record"
const batch = record ? args[1] : args[0] || "course"
assert(["course","transfer"].includes(batch) && args.length <= (record ? 2 : 1))

const ordinary = ["free", "tap", "four", "five", "long", "release", "ready",
  "repeat", "again", "neutral-free", "neutral", "reverse-free", "reverse", "half-free", "half"]
const rules = ["block", "coast", "fresh", "hold", "queue"]
const regularKeys = [
  ["free","fresh"], ["long","block"], ["reverse","coast"], ["repeat","fresh"],
  ["again","fresh"], ["long","hold"], ["release","queue"]
]
const transfer = ["long", "between", "repeat", "release", "tap-timer", "tap-keep", "between-timer", "between-keep"]
const reservedKeys = [
  ["long","fresh"], ["between","fresh"], ["long","level"], ["between","level"],
  ["between","hold"], ["tap-timer","fresh"], ["tap-keep","fresh"], ["between-keep","hold"]
]
const options = (name,rule) => {
  const [base, flag = "all"] = name.split(/-(?=keep|timer)/)
  return [base,rule,flag !== "all",flag === "timer"]
}
function requested(name, t) {
  if (t === 1) return "R+"
  if (name === "free") return ""
  if (name === "between" && t === 32) return "B-B+"
  if (name === "tap" && t === 11) return "B-"
  if (t === 10) return "B+"
  if (name === "reverse" && t === 14) return "R-L+"
  if (name === "reverse" && t === 18) return "L-R+"
  if (name === "repeat" && (t === 15 || t === 32)) return "B*"
  if (name === "again") return ({15:"B-",37:"B+",39:"B-"})[t] || ""
  return name !== "tap" && t === (name === "release" ? 32 : 34) ? "B-" : ""
}
const head = ["input","rule","steering_gap","path_loss","wrong","resume_ms","peak_x",
  "white40","red40","pass","activation","owner","still_held","first_flag","flag_frames"]
function summary(name, rule, frames) {
  const due = frames[40]
  const end = frames.at(-1)
  const wrong = frames.filter(f => f.move !== f.axis*8)
  const first = wrong.find(f => f.axis)
  const match = first && frames.find(f => f.t > first.t && f.axis && f.axis*8 === f.move)
  const resume = !first ? 0 : match ? (match.t-first.t)*50 : -1
  const flag = frames.filter(f => f.signal)
  const pathLoss = frames.slice(1,41).reduce((a,f) => a + Math.abs(f.axis*8) - Math.abs(f.move), 0)
  return [name,rule,due.debt,pathLoss,wrong.length,resume,
    Math.max(...frames.map(f => Math.abs(f.white-f.x))), due.white,due.x,+due.passed,
    end.accepted,end.owner,end.used ? +end.atHand : "-",flag[0]?.t || 0,flag.length]
}
function observe() {
  const state = JSON.parse(window.render_game_to_text())
  const canvas = document.querySelector("canvas")
  const ctx = canvas.getContext("2d")
  function span(y, r, g, b) {
    const data = ctx.getImageData(0, y*2, canvas.width, 1).data
    const ink = []
    for (let i = 0; i < data.length; i+=4) {
      if (data[i]===r && data[i+1]===g && data[i+2]===b) ink.push(i/4)
    }
    return ink
  }
  function center(ink) {
    if (ink.length < 10 || ink.at(-1) - ink[0] >= 16) throw new Error("Missing or ambiguous bow")
    return Math.round((ink[0] + ink.at(-1) + 1) / 4)
  }
  const red = center(span(346,255,222,40))
  const white = center(span(244,162,255,243))
  const flag = span(299,255,100,88)
  return {
    row:state.row, received:window.delivered.splice(0).join(""), red, white, flag: flag.length >= 8
  }
}
async function storeFile(name, lines) {
  const body = lines.map(row => row.join("\t")).join("\n") + "\n"
  const file = new URL(name + ".tsv", import.meta.url)
  if (record) await writeFile(file, body, {flag:"wx"})
  else assert.equal((await readFile(file,"utf8")).replaceAll("\r\n","\n"),body,name)
}
const browser = await chromium.launch({headless:true})
try {
  const page = await browser.newPage({offline:true, reducedMotion:"no-preference"})
  const errors = []
  page.on("pageerror", e => errors.push(e.message))
  page.on("console", m => {if(m.type()==="error") errors.push(m.text())})
  const url = new URL("index.html?manual=1", import.meta.url)
  await page.addInitScript(() => {
    window.delivered = []
    for (const event of ["keydown","keyup"]) addEventListener(event, e => {
      const key = {ArrowLeft:"L",ArrowRight:"R",Space:"B"}[e.code]
      if (!key) return
      if (!e.isTrusted) throw new Error("Expected browser delivery")
      window.delivered.push(key + (event==="keyup" ? "-" : e.repeat ? "*" : "+"))
    },true)
  })
  await page.goto(url.href)
  const records = [head]
  const regular = batch === "course"
  for (const name of regular ? ordinary : transfer) {
    for (const rule of regular ? rules : ["fresh","level","hold"]) {
      const values = await page.evaluate(a => window.studyRun(...a), options(name,rule))
      records.push(summary(name,rule,values))
    }
  }
  const traces = [["input","rule","t","events","press","release","held","denied","consumed","axis",
    "move","bonus","red","white","draw_step","pixel_red","pixel_white","pixel_flag"]]
  const codes = {R:"ArrowRight",L:"ArrowLeft",B:"Space"}
  for (const [name,rule] of regular ? regularKeys : reservedKeys) {
    const [base,,gap,timer] = options(name,rule)
    await page.selectOption("#schedule", timer ? "timer" : gap ? "keep" : "all")
    await page.locator('input[value="' + rule + '"]').check()
    await page.locator("#reset").click()
    await page.evaluate(() => {window.delivered = []})
    const model = await page.evaluate(a => window.studyRun(...a), options(name,rule))
    for (let t=1; t<=56; t++) {
      const keys = requested(base,t)
      for (const [key,edge] of keys.match(/../g) || []) {
        if (edge === "-") await page.keyboard.up(codes[key])
        else await page.keyboard.down(codes[key])
      }
      await page.evaluate(() => window.advanceTime(50))
      const obs = await page.evaluate(observe)
      const f = obs.row
      const label = [name,rule,t].join(" ")
      assert.equal(obs.received,keys,label)
      assert.equal(f.events,obs.received,label)
      assert.deepEqual(f,model[t],label)
      assert.equal(obs.red,model[f.drawn].x,label)
      assert.equal(obs.white,model[f.drawn].white,label)
      assert.equal(obs.flag,model[f.drawn].signal,label)
      traces.push([name,rule,t,obs.received || "-",f.press,f.release,f.held,f.denied,f.consumed,
        f.axis,f.move,f.bonus,f.x,f.white,f.drawn,obs.red,obs.white,+obs.flag])
    }
    await page.keyboard.up("ArrowRight")
  }
  assert.deepEqual(errors,[])
  await storeFile(batch,records)
  await storeFile(batch+"-keys",traces)
  console.log(browser.version(),batch,records.length-1,"comparisons,",traces.length-1,"key and pixel samples")
} finally {
  await browser.close()
}
