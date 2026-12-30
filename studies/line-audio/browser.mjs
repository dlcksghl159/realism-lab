// Optional integration tests. Reads the ledgers, opens only a local file and writes no results.
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {chromium} from "playwright"

const here = new URL("index.html",import.meta.url).href
function read(name) {
  return readFileSync(new URL(name+".tsv",import.meta.url),"utf8")
    .trim().split(/\r?\n/).slice(1).map(row => row.split("\t"))
}

function checkIntervals(rows) {
  const rate = 48000
  for (const [name,rule,...expected] of rows) {
    let take = name, custom
    if (!(take in options)) {
      take = "custom"
      const shift = Number(name.replace(/^[a-z]+/,""))/48
      if (name === "double") custom = [100,100+1/48]
      else if (name.startsWith("shoe")) custom = [360,600+shift]
      else {
        const a = (name.startsWith("click") ? 460 : 600)+shift
        custom = [a,a+360]
      }
    }
    const p = plan(rule,take,rate,custom)
    const rain = p.total-p.rain
    const late = p.events.filter(v => v.stop>v.expected)
    const first = late.length ? Math.min(...late.map(v=>v.expected)) : "-"
    if ([p.late,p.lost-rain,rain,p.hold,first].join() !== expected.join()) {
      throw new Error([name,rule].join(" "))
    }
  }
}

async function verifyAudio() {
  const evidence = []
  let worst = 0
  for (const rate of [44100,48000]) for (const rule of Object.keys(copy.rules)) {
    const pass = plan(rule,"fast",rate)
    const clips = bank(pass)
    const audio = new OfflineAudioContext(3,pass.total,rate)
    const merger = audio.createChannelMerger(3)
    merger.connect(audio.destination)
    const ports = [0,1,2].map(i => {
      const gain = audio.createGain()
      gain.connect(merger,0,i)
      return gain
    })
    const lane = v => v.visit?.line === "A" ? 0 : v.visit?.line === "B" ? 1 : 2
    schedule(audio,pass,0,v=>ports[lane(v)])
    const output = await audio.startRendering()
    const stems = ports.map((_,i) => output.getChannelData(i))
    const reference = ports.map(()=>new Float64Array(pass.total))
    for(const v of pass.events) {
      const x = reference[lane(v)]
      for(let i=v.at; i<v.stop;i++){
        const gain = v.tail ? Math.min(1,(v.stop-i)/v.tail) : 1
        x[i] += gain * clips[v.name][i-v.at]
      }
    }
    let err = 0, where, peak = 0
    for(let i=0; i<pass.total;i++) {
      for(let j=0;j<3;j++) {
        const d = Math.abs(stems[j][i]-reference[j][i])
        if(d>err){ err=d; where=[j,i,stems[j][i],reference[j][i]] }
      }
      peak=Math.max(peak,Math.abs(stems[0][i]+stems[1][i]+stems[2][i]))
    }
    worst = Math.max(worst,err)
    if(err>1e-6) console.log(JSON.stringify({rate,rule,err,where}))
    function rms(x,l=0,r=x.length) { let s=0; for(let i=l;i<r;i++) s+=x[i]*x[i]; return Math.sqrt(s/(r-l)) }
    const [a,b,r]=stems
    const [_,ba,ca]=pass.times
    evidence.push([rate,rule,ba,ca,rms(a),rms(b),rms(r,0,pass.rain),rms(a,ba),rms(b,ca),peak])
  }
  return {evidence,worst}
}
async function verifyCustom() {
 let err=0, count=0, where
 for (const rate of [44100,48000]) for (const a of [1,459,460,461,599,600,601,1299,1300]) for (const b of [1,239,240,241,459,460,660]) for (const rule of ["strict","release"]) {
    count++
    const p = plan(rule,"custom",rate,[a,a+b])
    const data = bank(p)
    const ctx = new OfflineAudioContext(1,p.total,rate)
    schedule(ctx,p,0,()=>ctx.destination)
    const result = (await ctx.startRendering()).getChannelData(0)
    const ref = new Float64Array(result.length)
    for (const v of p.events) {
      for (let i=v.at;i<v.stop;i++) {
        const g = v.tail ? Math.min(1,(v.stop-i)/v.tail) : 1
        ref[i]+=g*data[v.name][i-v.at]
      }
    }
    for (let i=0;i<result.length;i++) {
      const error = Math.abs(result[i]-ref[i])
      if (error>err) {err=error;where=[rate,a,b,rule,i,result[i],ref[i]]}
    }
 }
 return {count,err,where}
}

async function liveHandoff() {
  // One production pattern and two deliberately faulty variants. Store complete
  // capabilities separately from the slot used to look one up.
  function director(fault) {
    let current
    const slots = new Map()
    function close(ticket) {
      if (slots.get(ticket.slot) !== ticket) return
      slots.delete(ticket.slot)
      ticket.node.stop()
    }
    function enter(line) {
      current = {line}
      for (const ticket of [...slots.values()]) close(ticket)
      return current
    }
    function play(owner,slot,start) {
      if (owner !== current && fault !== "load") return
      if (slots.has(slot)) throw new Error("Slot in use")
      const ticket = {node:start(),slot}
      slots.set(slot,ticket)
      return () => {
        const target = fault === "cleanup" ? slots.get(slot) : ticket
        if (target) close(target)
      }
    }
    return {enter,play}
  }
  const results = []
  for (const rate of [44100,48000]) {
    const f = ms => Math.round(ms*rate/1000)
    const data = bank(plan("strict","fast",rate))
    for (const fault of ["none","cleanup","load"]) {
      const ctx = new OfflineAudioContext(3,f(2120),rate)
      const bus = ctx.createChannelMerger(3)
      bus.connect(ctx.destination)
      const start = (name,channel,ds = 0) => () => {
        const source = ctx.createBufferSource()
        source.buffer = ctx.createBuffer(1,data[name].length,rate)
        source.buffer.copyToChannel(data[name],0)
        source.connect(bus,0,channel)
        source.start(ctx.currentTime + ds/1000)
        return source
      }
      start("rain",2)()
      const {enter,play} = director(fault)
      const first = enter("A")
      const delayed = play(first,0,start("bell",0))
      play(first,1,start("click",0,460))
      const pauses = [360,460,600,720].map(ms => ctx.suspend(ms/1000))
      const rendering = ctx.startRendering()
      const at = []
      const now = () => at.push(Math.round(ctx.currentTime*rate))
      await pauses[0]
      now()
      const second = enter("B")
      play(second,0,start("boot",1))
      play(second,1,start("shoe",1,240))
      await ctx.resume()
      await pauses[1]
      now()
      delayed()
      await ctx.resume()
      await pauses[2]
      now()
      play(first,2,start("latch",0))
      await ctx.resume()
      await pauses[3]
      now()
      enter("C")
      await ctx.resume()
      const audio = await rendering
      const [a,b,rain] = [0,1,2].map(i=>audio.getChannelData(i))
      const [bStart,cleanup,load,cStart] = at
      let error = 0,late = 0,lost = 0
      for (let i=0; i<rain.length; i++) {
        const bell = i < bStart ? data.bell[i] : 0
        const boot = i >= bStart && i < cStart ? data.boot[i-bStart] : 0
        const shoe = i >= bStart+f(240) && i < cStart ? data.shoe[i-bStart-f(240)] : 0
        const extra = fault === "load" && i >= load && i < cStart ? data.latch[i-load] : 0
        const missing = fault === "cleanup" && i >= cleanup ? boot : 0
        if (Math.abs(a[i]-bell) > 1e-7) late++
        if (Math.abs(b[i]-boot-shoe) > 1e-7) lost++
        error = Math.max(error,Math.abs(a[i]-bell-extra),Math.abs(b[i]-(boot-missing+shoe)),Math.abs(rain[i]-data.rain[i]))
      }
      results.push({rate,fault,at,late,lost,error})
    }
    for (const order of [[360,460],[460,360]]) {
      const ctx = new OfflineAudioContext(1,rate,rate)
      const source = ctx.createBufferSource()
      source.buffer = ctx.createBuffer(1,data.bell.length,rate)
      source.buffer.copyToChannel(data.bell,0)
      source.connect(ctx.destination)
      source.start(0)
      for (const stop of order) source.stop(stop/1000)
      const audio = await ctx.startRendering()
      const last = audio.getChannelData(0).findLastIndex(x => x !== 0)
      if (last+1 !== f(order[1])) throw new Error("Unexpected stop time")
    }
  }
  return results
}

function fit() {
  const width = document.documentElement.clientWidth
  for (const e of document.querySelectorAll("body,button,select,input,summary,label,a,blockquote,p,li,span,output")) {
    const b = e.getBoundingClientRect()
    if (!b.width) continue
    if (b.left < -1 || b.right > width+1 || (e.clientWidth && e.scrollWidth>e.clientWidth+1)) {
      throw new Error("Overflow at "+width+" pixels in "+(e.id || e.tagName))
    }
  }
  for (const select of document.querySelectorAll("select")) {
    const c = document.createElement("canvas").getContext("2d")
    const style = getComputedStyle(select)
    c.font = style.font
    const needed = c.measureText(select.selectedOptions[0].label).width+parseFloat(style.paddingLeft)+24
    if (needed > select.clientWidth) throw new Error("Clipped option "+select.value)
  }
}

async function controls(page) {
  assert.equal(await page.evaluate(()=>context),undefined)
  assert.equal(await page.locator("#sound").getAttribute("aria-pressed"),"false")
  await page.focus("#play")
  await page.keyboard.press("Enter")
  await page.waitForFunction(()=>el("scene").dataset.show === "B")
  await page.waitForFunction(()=>el("scene").dataset.show === "C")
  assert.equal(await page.evaluate(()=>context),undefined)
  await page.keyboard.press("Escape")
  await page.locator("#compare").click()
  assert.equal(await page.inputValue("#method"),"strict")
  await page.locator("#sound").click()
  await page.locator("#play").click()
  await page.waitForFunction(()=>run?.nodes?.length>0)
  await page.locator("#sound").click()
  assert.equal(await page.evaluate(()=>run.muted && run.nodes.length===0),true)
  await page.waitForFunction(()=>!run)
  assert.equal(await page.textContent("#sounds"),"End of pass")
  await page.locator("#compare").click()
  assert.equal(await page.inputValue("#method"),"replace")
  await page.locator("#edit summary").click()
  await page.focus("#first")
  await page.keyboard.press("ArrowRight")
  assert.equal(await page.inputValue("#take"),"custom")
  assert.deepEqual(await page.evaluate(()=>trace.presses),[0,361*48,721*48])
  await page.locator("#log summary").click()
  for (const [width,zoom] of [[1280,100],[390,100],[320,100],[320,200],[1024,200]]) {
    await page.setViewportSize({width,height:720})
    await page.evaluate(z=>{document.documentElement.style.fontSize=z+"%"},zoom)
    for (const take of ["fast","again","recycle","slow","custom"]) {
      await page.selectOption("#take",take)
      for (const rule of (width===320 && zoom===200 ? await page.evaluate(()=>Object.keys(copy.rules)) : ["strict","replace"])) {
        await page.selectOption("#method",rule)
        await page.evaluate(fit)
      }
    }
  }
  await page.emulateMedia({reducedMotion:"reduce"})
  await page.evaluate(()=>{draw(trace.times[1])})
  assert.equal(await page.evaluate(()=>reduced.matches),true)
}

const languages = ["en","ko","ja","zh-Hant","zh-Hans","fr","de","pt-BR","es"]

async function translations(page) {
  await page.setViewportSize({width:320,height:740})
  await page.goto(here+"?lang=constructor")
  assert.equal(await page.evaluate(()=>document.documentElement.lang),"en")
  assert.deepEqual(await page.evaluate(()=>Object.keys(editions)),languages)
  const strings = await page.evaluate(()=>editions)
  for (const [i,lang] of languages.entries()) {
    const words = strings[lang], next = languages[(i+1)%languages.length]
    await page.goto(here+"?keep=1&lang="+lang+"#scene")
    await page.evaluate(()=>{document.documentElement.style.fontSize="200%"})
    assert.equal(await page.title(),words.title+" · Realism Lab")
    assert.equal(await page.evaluate(()=>document.documentElement.lang),lang)
    assert.equal(await page.inputValue("#language"),lang)
    assert.equal(await page.getByRole("combobox",{name:words.language,exact:true}).count(),1)
    assert.equal(await page.getByRole("slider",{name:words.first,exact:true,includeHidden:true}).count(),1)
    assert.equal(await page.textContent("#soundLabel"),words.off)
    assert.equal(await page.textContent("#quote"),words.quotes.A)
    assert.equal(await page.textContent("#sounds"),words.labels.bell+" · "+words.labels.rain)
    assert.equal(await page.textContent("#result"),words.warning.replace("{time}",words.ms.replace("{n}","400")))
    assert.equal(await page.evaluate(()=>context),undefined)
    await page.locator("#edit summary").click()
    await page.locator("#log summary").click()
    await page.locator("#first").focus()
    await page.keyboard.press("Home")
    assert.equal(await page.locator("#first").getAttribute("aria-valuetext"),words.single.replace("{n}","1"))
    assert.equal(await page.inputValue("#take"),"custom")
    await page.locator("#first").press("End")
    assert.equal(await page.inputValue("#first"),"1400")
    await page.locator("#compare").click()
    assert.equal(await page.inputValue("#method"),"strict")
    await page.locator("#sound").click()
    assert.equal(await page.textContent("#soundLabel"),words.sound)
    await page.locator("#play").click()
    await page.waitForFunction(()=>run?.nodes?.length>0)
    await page.selectOption("#language",next)
    const url = new URL(page.url())
    assert.equal(url.searchParams.get("lang"),next)
    assert.equal(url.searchParams.get("keep"),"1")
    assert.equal(url.hash,"#scene")
    assert.equal(await page.inputValue("#method"),"strict")
    assert.equal(await page.inputValue("#first"),"1400")
    assert.equal(await page.textContent("#play span"),strings[next].stop)
    assert.equal(await page.evaluate(()=>!!run?.nodes.length && sound),true)
    await page.locator("#sound").click()
    await page.keyboard.press("Escape")
    await page.selectOption("#language",lang)
    assert.equal(await page.textContent("#play span"),words.play)
    assert.equal(await page.textContent("#hint"),words.hint)
    await page.selectOption("#take","fast")
    for (const [rule,[label,purpose]] of Object.entries(words.rules)) {
      await page.selectOption("#method",rule)
      assert.equal(await page.textContent("#method option:checked"),label)
      assert.equal(await page.textContent("#purpose"),purpose)
      assert.doesNotMatch(await page.locator("main").innerText(),/\{[a-z]+\}|undefined|NaN/)
      await page.evaluate(fit)
    }
    for (const [take,rule] of [["again","name"],["recycle","visit"],["slow","strict"]]) {
      await page.selectOption("#take",take)
      await page.selectOption("#method",rule)
      assert.equal(await page.textContent("#take option:checked"),words.takes[take])
      assert.equal(await page.textContent("#explain"),take==="again" ? words.twice : take==="recycle" ? words.stolen : words.intact)
      await page.evaluate(fit)
    }
  }
  console.log("Language links, playback switches, mute, keyboard and 320 px at 200% passed in",languages.length,"editions.")
}

const browser = await chromium.launch({args:["--mute-audio"]})
try {
  const page = await browser.newPage({offline:true})
  page.setDefaultTimeout(5000)
  const errors = []
  page.on("pageerror",error=>errors.push(error))
  await page.goto(here)
  await page.evaluate(checkIntervals,read("timing"))
  const {evidence,worst} = await page.evaluate(verifyAudio)
  assert.ok(worst<1e-6)
  const mix = read("mix")
  assert.equal(evidence.length,mix.length)
  for (const [rate,rule,...cells] of evidence) {
    const row = mix.find(row=>+row[0]===rate && row[1]===rule)
    for (const [i,x] of cells.entries()) assert.ok(Math.abs(x-Number(row[i+2]))<1e-7)
  }
  const live = await page.evaluate(liveHandoff)
  assert.deepEqual(live.map(r=>[r.rate,r.fault,...r.at,r.late,r.lost].map(String)),read("live"))
  const liveError = Math.max(...live.map(r=>r.error))
  assert.ok(liveError<1e-6)
  console.log(browser.version(),evidence.length,"scheduled renders",worst,live.length,"paused renders",liveError)
  const custom = await page.evaluate(verifyCustom)
  assert.ok(custom.err<1e-6,JSON.stringify(custom.where))
  console.log(custom.count,"custom renders",custom.err)
  await controls(page)
  await translations(page)

  // A slow, cancelled unlock must never start sound on a later muted pass.
  await page.addInitScript(()=>{
    window.AudioContext = class {
      state = "suspended"
      resume() { return new Promise(resolve=>{window.unlock=()=>{this.state="running";resolve()}}) }
      createGain() { window.unexpected = true; throw new Error() }
    }
  })
  await page.reload()
  await page.evaluate(()=>{
    el("sound").click()
    el("play").click()
    el("sound").click()
    el("play").click()
    el("play").click()
    window.unlock()
  })
  assert.equal(await page.evaluate(()=>run.muted && !window.unexpected),true)
  const silent = await browser.newPage({offline:true})
  silent.on("pageerror",error=>errors.push(error))
  await silent.addInitScript(()=>{window.AudioContext=undefined})
  await silent.goto(here)
  assert.equal(await silent.locator("#sound").isDisabled(),true)
  await silent.setViewportSize({width:320,height:740})
  await silent.evaluate(()=>{document.documentElement.style.fontSize="200%"})
  for (const tag of languages) {
    await silent.selectOption("#language",tag)
    assert.equal(await silent.textContent("#status"),await silent.evaluate(()=>copy.blocked))
    await silent.evaluate(fit)
  }
  await silent.locator("#play").click()
  await silent.waitForFunction(()=>el("scene").dataset.show === "C",null,{timeout:5000})
  assert.deepEqual(errors,[])
  console.log("Trace, waveform, controls, mute and fallback checks passed.")
} finally {
  await browser.close()
}
