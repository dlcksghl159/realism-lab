// MIT · Realism Lab contributors. Browser replay is local and read only.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { chromium } from "playwright"

const url = new URL("./index.html", import.meta.url).href
const tables = {
  keys: ["profile lookup visit direction start moved pier_in pier_out prompt delivered c_delta k_delta fired held total pre_same after_c_same sea_end_same"],
  focus: ["layer device policy pointer at_press on_down after_click marker next accepted count events"],
  history: ["input carry pre_same sample shots after_release"]
}
function row(table, ...fields) {
  assert.ok(fields.every(value => value !== undefined && value !== null && String(value).length > 0))
  tables[table].push(fields.join("\t"))
}
const errors = []
const browser = await chromium.launch({headless:true,args:["--disable-gpu","--disable-lcd-text"]})
async function createPage(hasTouch) {
  const page = await browser.newPage({viewport:{width:1280,height:970},hasTouch})
  page.setDefaultTimeout(5000)
  page.on("pageerror",e => errors.push(e.message))
  page.on("console",m => { if (m.type() === "error") errors.push(m.text()) })
  page.on("request",req => { if (req.url() !== url) errors.push(req.url()) })
  await page.route("**/*",route => route.request().url() === url ? route.continue() : route.abort())
  await page.addInitScript(() => {
    // Replace the browser's hardware samples. Do not replace the game's handlers.
    const pad = {index:2, mapping:"standard", connected:true, buttons:Array.from({length:17},()=>({pressed:false}))}
    Object.defineProperty(navigator,"getGamepads",{configurable:true, value:()=>[null,null,pad]})
    window.probe = {sample(buttons) {
      pad.buttons.forEach((b,i) => { b.pressed = buttons.includes(i) })
      window.advanceTime(0)
    }, arrivals:[], edges:[], pad}
    for (const type of ["pointerdown","mousedown","blur","mouseup","click"]) {
      document.addEventListener(type,e => {
        if (e.target?.id || e.target instanceof Element) window.probe.edges.push(type)
      },true)
    }
    document.addEventListener("keydown",e => {
      window.probe.arrivals.push(e.key.toUpperCase() + (e.repeat ? "*" : ""))
    },true)
  })
  return page
}
let page=await createPage(false)
const id = name => page.locator("#" + name)
const press = key => page.keyboard.press(key)
const click = name => id(name).click()
const read = () => page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const active = () => page.evaluate(()=>document.activeElement.id || "-")
const sample = (...buttons) => page.evaluate(buttons=>window.probe.sample(buttons),buttons)
async function snap(name) {
  await page.evaluate(()=>window.scrollTo(0,0))
  // Exclude the case bevel and the page backdrop in its rounded corners.
  const inset = name === "game" ? 12 : 0
  const box = await id(name).boundingBox()
  const image = await page.screenshot({clip:{
    x:Math.round(box.x)+inset,y:Math.round(box.y)+inset,
    width:Math.round(box.width)-2*inset,height:Math.round(box.height)-2*inset
  }})
  const labels = await id(name).evaluate(node => [node.innerText,document.activeElement.id])
  return {image,labels}
}
async function same(a,b) {
  if (a.image.equals(b.image)) return 1
  // A counterexample in the unchanged K control varied by one level on a
  // rounded button edge. Inspect all RGBA samples, including the text.
  return page.evaluate(async pictures => {
    const [a,b] = await Promise.all(pictures.map(async src => {
      const img = new Image()
      img.src = src
      await img.decode()
      const c = document.createElement("canvas")
      c.width = img.width
      c.height = img.height
      const g = c.getContext("2d")
      g.drawImage(img,0,0)
      return g.getImageData(0,0,c.width,c.height)
    }))
    if (a.width !== b.width || a.height !== b.height) return 0
    for (let i=0; i<a.data.length; i++) if (Math.abs(a.data[i]-b.data[i])>1) return 0
    return 1
  }, [a,b].map(x=>"data:image/png;base64," + x.image.toString("base64")))
}
async function pad(button) {
  await sample(button)
  await sample()
}
async function start() {
  await page.goto(url)
  await sample()
  assert.equal((await read()).pad,2)
}
async function setup(policy="keep",lookup="saved") {
  await start()
  await page.locator("#lab summary").click()
  await id("gap").selectOption(policy)
  if (lookup === "factory") await id("factory").check()
  await click("resume")
  await page.mouse.move(1,1)
  assert.equal(await active(),"play")
}
async function keyRoute(profile,lookup) {
  await setup("keep",lookup)
  await press("s")
  await press("e")
  if (profile === "K") await press("s")
  await press("e")
  assert.equal(await active(),"calibrate")
  await press("w")
  await press("a")
  const visits = []
  for (const direction of ["d","a"]) {
    const pierIn = (await read()).pier
    await press("e")
    const initial = await read()
    assert.equal(initial.layer,"cabinet")
    const prompt = await page.locator("#launch kbd").textContent()
    await page.evaluate(()=>{ window.probe.arrivals.length=0 })
    await page.keyboard.down(direction)
    const pre = await snap("game")
    const moved = await read()
    await press("c")
    const postC = await snap("game")
    const afterC = await read()
    await press("k")
    const sea = await snap("bay")
    const afterK = await read()
    await page.keyboard.up(direction)
    const delivered = await page.evaluate(()=>window.probe.arrivals.join(""))
    const last = afterK.records.find(e=>e.action==="launch")
    await press("q")
    assert.equal(await active(),"play")
    assert.equal((await read()).pier,pierIn)
    await press(direction)
    const pierOut=(await read()).pier
    assert.deepEqual([initial.binding, prompt, initial.shots, afterK.shots], [profile,profile,visits.length,visits.length+1])
    assert.equal(last.input,lookup === "factory" ? "K" : profile)
    assert.deepEqual(last.held,[direction.toUpperCase()])
    assert.deepEqual([moved.boat,pierIn,pierOut],visits.length ? [3,3,2] : [4,2,3])
    visits.push({pre,postC,sea, fields:[
      profile,lookup,initial.visits,direction.toUpperCase(),initial.boat,moved.boat,pierIn,pierOut,prompt,
      delivered,afterC.shots-initial.shots,afterK.shots-afterC.shots,last.input,last.held.join(""),afterK.shots
    ]})
  }
  return visits
}
async function compareKeys() {
  for(const profile of ["K","C"]) {
    const a = await keyRoute(profile,"saved")
    const b = await keyRoute(profile,"factory")
    for (const [i,x] of a.entries()) {
      const y = b[i]
      assert.deepEqual(x.pre.labels,y.pre.labels)
      const match = [await same(x.pre,y.pre),await same(x.postC,y.postC),await same(x.sea,y.sea)]
      assert.deepEqual(match,[1,Number(profile === "K"),1])
      for(const record of [x,y]) row("keys",...record.fields,...match)
    }
  }
}
async function chooseMiddle(layer,device) {
  const down = () => device === "pad" ? pad(13) : press("ArrowDown")
  const confirm = () => device === "pad" ? pad(0) : press("Enter")
  if (layer === "radio") { await down(); await down(); await confirm() }
  await down()
  const before = await read()
  assert.equal(before.layer,layer)
  assert.equal(before.focus,before.options[1])
  return {before,down,confirm}
}
async function probeFocus(layer,device,policy,pointer) {
  await setup(policy)
  const {before,down,confirm} = await chooseMiddle(layer,device)
  let pressAt = await active(), heldAt = pressAt
  await page.evaluate(()=>{ window.probe.edges.length = 0 })
  if (pointer === "hover") {
    await id(before.options[0]).hover()
  } else if (pointer !== "none") {
    const sea = await id("bay").boundingBox()
    const mid = await id(before.focus).boundingBox()
    const point = pointer === "gap" ? [mid.x+10,mid.y+mid.height+6] : [sea.x+sea.width*.44,sea.y+sea.height*.68]
    if (pointer === "touch") {
      await page.touchscreen.tap(...point)
      heldAt = "na"
    } else {
      await page.mouse.move(...point)
      pressAt = await active()
      await page.mouse.down()
      heldAt = await active()
      await page.mouse.up()
    }
  }
  const clicked = await active()
  const edges = await page.evaluate(()=>window.probe.edges.join(",") || "-")
  const marker = await page.locator("#choices .current").getAttribute("id")
  const initialLength = (await read()).records.length
  await down()
  const next = await active()
  await confirm()
  const end = await read()
  const acts = end.records.slice(0,end.records.length-initialLength).filter(x=>x.action !== "navigate")
  const accepted = acts[0]?.action || "-"
  const changed = !["hover","none"].includes(pointer) && policy!=="keep"
  const expected = changed ? policy === "first" ? before.options[1] : "-" : before.options[2]
  assert.deepEqual([next,accepted,acts.length],[expected,expected,Number(expected!=="-")], JSON.stringify({layer,device,policy,pointer,edges,clicked,marker,acts}))
  if (expected === "-") {
    await press("Tab")
    assert.notEqual(await active(),"-")
    const afterTab = (await read()).choice
    await click("resume")
    assert.equal(await active(),afterTab)
  }
  row("focus",layer,device,policy,pointer,pressAt,heldAt,clicked,marker,next,accepted,acts.length,edges)
}
async function focusMatrix() {
  for(const layer of ["harbor","radio"]) for(const device of ["keyboard","pad"]) {
    for(const policy of ["keep","drop","first"]) {
      for(const pointer of ["none","hover","sea","gap"]) await probeFocus(layer,device,policy,pointer)
    }
  }
}
async function crossBoundary(input,carry) {
  await setup()
  if (input === "W") {
    await click("calibrate")
    await id("letter").fill("w")
    await press("Enter")
    await page.mouse.move(1,1)
    await page.keyboard.down("w")
    if (!carry) await page.keyboard.up("w")
    await press("e")
  } else {
    await sample(0)
    if (!carry) await sample()
  }
  const first = await read()
  assert.deepEqual([first.layer,first.focus,first.shots],["cabinet","launch",0])
  const pre=await snap("game")
  if (input === "W") await page.keyboard.down("w")
  else await sample(0)
  const sampleType=input === "W" ? await page.evaluate(()=>window.probe.arrivals.at(-1)) : "pressed"
  const shots=(await read()).shots
  if (input === "W") { await page.keyboard.up("w"); await press("w") }
  else { await sample(); await pad(0) }
  const after=(await read()).shots
  assert.deepEqual([shots,after],carry ? [0,1] : [1,2])
  return {pre,sampleType,shots,after}
}
async function histories() {
  for(const input of ["W","pad"]) {
    const released = await crossBoundary(input,false)
    const held = await crossBoundary(input,true)
    assert.deepEqual(released.pre.labels,held.pre.labels)
    const match = await same(released.pre,held.pre)
    assert.equal(match,1)
    for(const [mode,r] of [["released",released],["held",held]]) row("history",input,mode,match,r.sampleType,r.shots,r.after)
  }
}

// Controls that should remain outside the two behavior switches.
async function boundaries() {
  await start()
  // The complete left-hand route from the unopened page.
  for (const key of ["Tab","s","s","e","e","w","e"]) await press(key)
  assert.deepEqual([(await read()).layer,(await read()).binding],["cabinet","C"])
  for (const key of ["d","c","k","q","e","a","c","k"]) await press(key)
  assert.deepEqual([(await read()).visits,(await read()).shots],[2,2])
  await start()
  const route = ["left","right","play","calibrate","call"]
  for (const button of route) { await press("Tab"); assert.equal(await active(),button) }
  await press("Tab")
  assert.equal(await page.evaluate(()=>document.activeElement.parentElement.id),"help")
  await pad(0)
  await press("c")
  assert.equal((await read()).layer,"harbor")
  await press("Shift+Tab")
  assert.equal(await active(),"call")
  await press("ArrowUp")
  await click("call")
  assert.equal((await read()).layer,"radio")
  await click("radioEnd")
  assert.equal(await active(),"call")
  await click("calibrate")
  for (const key of ["a","d","q","e","9",""]) {
    await id("letter").fill(key)
    await press("Enter")
    assert.deepEqual([(await read()).binding,await active(),await id("letter").getAttribute("aria-invalid")],["K","letter","true"])
  }
  await id("letter").fill("g")
  // Negative control. Extending the suppression to the whole cabinet
  // prevents the editor from giving up focus on a background press.
  await page.evaluate(()=>document.getElementById("game").addEventListener("mousedown",
    e=>e.preventDefault(),{once:true}))
  await click("bay")
  assert.equal(await active(),"letter")
  await click("bay")
  assert.equal(await active(),"-","A real text field must be free to blur")
  await click("save")
  assert.equal((await read()).binding,"G")
  await click("calibrate")
  await press("Escape")
  assert.equal((await read()).binding,"G")
  await click("play")
  await page.keyboard.down("d")
  await page.keyboard.down("g")
  await page.keyboard.down("g")
  await page.keyboard.up("g")
  await page.keyboard.up("d")
  assert.deepEqual([(await read()).shots,(await read()).lit],[1,[4]])
  await click("left")
  await click("left")
  await click("launch")
  for(let i=0;i<4;i++) await click("right")
  await click("launch")
  assert.deepEqual([(await read()).lit,await active()],[[4,2,5],"newRound"])
  await press("g")
  assert.equal((await read()).shots,3)
  await click("newRound")
  assert.deepEqual([(await read()).shots,(await read()).aim,await active()],[0,4,"launch"])
  await click("leave")
  await click("calibrate")
  await click("restore")
  assert.equal((await read()).binding,"K")
  await setup("drop","factory")
  await click("clear")
  const cleared=await read()
  assert.deepEqual([cleared.gap,await id("factory").isChecked(),cleared.focus],["keep",false,"play"])
  await page.keyboard.down("Enter")
  await page.keyboard.down("Enter")
  await page.keyboard.up("Enter")
  assert.equal((await read()).shots,0)
  await press("Space")
  assert.equal((await read()).shots,1)
  await page.keyboard.down("Space")
  await press("Escape")
  await page.keyboard.up("Space")
  assert.deepEqual([(await read()).layer,(await read()).shots],["harbor",1])
}
async function padChecks() {
  await start()
  await pad(13)
  assert.equal(await active(),"calibrate")
  await pad(0)
  await pad(0)
  await pad(12)
  await pad(0)
  await sample(15,0)
  await sample(15,0)
  assert.deepEqual([(await read()).lit,(await read()).binding],[[4],"C"])
  assert.deepEqual((await read()).records[0].held,["D-pad right"])
  await page.evaluate(()=>window.dispatchEvent(new Event("blur")))
  await sample(0)
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")))
  await sample(0)
  assert.equal((await read()).shots,1)
  await sample()
  await press("q")
  await press("e")
  await page.evaluate(()=>{window.probe.pad.connected=false})
  await sample(0)
  await page.evaluate(()=>{window.probe.pad.connected=true})
  await sample(0)
  assert.equal((await read()).shots,1)
  await sample()
  await pad(0)
  assert.equal((await read()).shots,2)
  await page.evaluate(()=>{ window.probe.pad.mapping="" })
  await sample(0)
  assert.equal((await read()).pad,null)
  await page.evaluate(()=>{ Object.defineProperty(navigator,"getGamepads",{value(){ throw new Error("unavailable") }}) })
  await sample(0)
  await press("c")
  assert.equal((await read()).shots,3)
}
async function layout() {
  let controls=0
  for (const width of [320,375]) {
    await page.setViewportSize({width,height:720})
    await setup("first","factory")
    await page.evaluate(()=>{document.documentElement.style.fontSize="200%"})
    await page.locator("#help summary").click()
    async function measure() {
      const result = await page.evaluate(()=>{
        const seen = [...document.querySelectorAll("button,input,select,summary,label,kbd")].filter(node=>node.getClientRects().length)
        const broken = seen.filter(node => {
          const r=node.getBoundingClientRect()
          const control=node.matches("button,input,select,summary")
          return r.x<0 || r.right>innerWidth+.5 || node.scrollWidth>node.clientWidth+1 ||
            node.scrollHeight>node.clientHeight+1 || (control && (r.width<40 || r.height<40))
        }).map(node=>node.outerHTML.slice(0,100))
        return {count:seen.length,broken,wide:document.documentElement.scrollWidth>innerWidth}
      })
      assert.deepEqual(result.broken,[],width+"px "+(await read()).layer)
      assert.equal(result.wide,false)
      controls+=result.count
    }
    await measure()
    await click("call")
    await click("radioKeys")
    await measure()
    await click("radioEnd")
    await click("calibrate")
    await id("letter").fill("a")
    await click("save")
    await measure()
    await click("preset")
    await click("play")
    await click("right")
    await click("launch")
    await measure()
    await click("left")
    await click("left")
    await click("launch")
    for(let i=0;i<3;i++) await click("right")
    await click("launch")
    await measure()
    await click("newRound")
    await click("leave")
    await click("resume")
    for(let i=0;i<3;i++) {
      await press("ArrowDown")
      const r = await page.evaluate(()=>document.activeElement.getBoundingClientRect().toJSON())
      assert.ok(r.y>=5 && r.bottom<716, JSON.stringify(r))
    }
  }
  await page.setViewportSize({width:1280,height:970})
  return controls
}
async function heldOutTouch() {
  for(const layer of ["harbor","radio"]) for(const device of ["keyboard","pad"]) {
    for(const policy of ["keep","drop","first"]) await probeFocus(layer,device,policy,"touch")
  }
  await start()
  for(const button of ["calibrate","preset","play","right","launch"]) await id(button).tap()
  assert.deepEqual([(await read()).binding,(await read()).shots,(await read()).lit],["C",1,[4]])
}
try {
  await compareKeys()
  await focusMatrix()
  await boundaries()
  await histories()
  await padChecks()
  await page.close()
  page=await createPage(true)
  await heldOutTouch()
  const count=await layout()
  assert.deepEqual(errors,[])
  for (const [name,lines] of Object.entries(tables)) {
    lines[0] = lines[0].replaceAll(" ","\t")
    const text=lines.join("\n").trimEnd()
    if (process.argv.includes("--print")) console.log("@@"+name+"\n"+text)
    else assert.equal(text,readFileSync(new URL("./"+name+".tsv",import.meta.url),"utf8").replaceAll("\r","").trim())
  }
  console.log("Chromium",browser.version(),"·",count,"visible control and label checks · no page errors or external requests")
} finally { await browser.close() }
