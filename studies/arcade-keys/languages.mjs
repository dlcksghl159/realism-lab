// MIT · Realism Lab contributors. Run a local round and change languages in place.
import assert from "node:assert/strict"
import { chromium } from "playwright"

const root = new URL("./index.html",import.meta.url)
const tags = ["en","ko","ja","zh-Hant","zh-Hans","fr","de","pt-BR","es"]
const widths = [320,375]
const errors = []
let screens=0, controls=0
const browser = await chromium.launch({headless:true})
try {
  const p = await browser.newPage({viewport:{width:320,height:750},hasTouch:true})
  p.setDefaultTimeout(5000)
  p.on("pageerror",e=>errors.push(e.message))
  p.on("console",m=>{if(m.type()==="error")errors.push(m.text())})
  await p.route("**/*",r=>{
    if (r.request().url().split("?")[0]===root.href) return r.continue()
    errors.push(r.request().url())
    return r.abort()
  })
  await p.addInitScript(()=>{
    const pad={index:0,mapping:"standard",connected:true,buttons:Array.from({length:17},()=>({pressed:false}))}
    Object.defineProperty(navigator,"getGamepads",{value:()=>[pad]})
    window.setSample=button=>{
      pad.buttons.forEach((b,i)=>{b.pressed=i===button})
      window.advanceTime(0)
    }
  })
  const pad = i => p.evaluate(i=>{window.setSample(i);window.setSample(-1)},i)
  const state = () => p.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const id = name => p.locator("#"+name)
  const tap = name => id(name).tap()
  const key = k => p.keyboard.press(k)
  const words = () => p.evaluate(()=>JSON.parse(document.getElementById("words").textContent)[document.documentElement.lang])
  const message = (text,args) => text.replace(/\{(\w+)\}/g,(_,field)=>args[field])
  const checkNotice = async expected => assert.equal((await state()).result,expected)
  const focus = async name => assert.equal(await p.evaluate(()=>document.activeElement.id),name)
  async function switchTo(code) {
    const old=await state()
    await id("locale").selectOption(code)
    const current=await state()
    assert.equal(current.locale,code)
    assert.equal(await p.title(),(await words()).title)
    const gameplay=s=>[s.layer,s.choice,s.binding,s.pier,s.boat,s.aim,s.shots,s.lit,s.flare,s.visits,s.activeKey,s.gap,
      s.records.map(r=>[r.action,r.lane,r.shots,r.layer,r.layerAfter])]
    assert.deepEqual(gameplay(current),gameplay(old))
    await tap("localeReturn")
  }
  async function audit(tag,phase) {
    const result=await p.evaluate(()=>{
      const active=document.documentElement.lang
      const el=id=>document.getElementById(id)
      const dict=JSON.parse(el("words").textContent)[active]
      const broken=[]
      if(document.title!==dict.title || el("locale").value!==active ||
          el("locale").getAttribute("aria-label")!==dict.language ||
          el("localeReturn").getAttribute("aria-label")!==dict.resume) broken.push("page language")
      if(!el("bay").getAttribute("aria-label") || el("padState").innerText!==dict.padReady) broken.push("labels")
      for(const item of document.querySelectorAll("[data-msg]")) {
        if(item.textContent !== dict[item.dataset.msg]) broken.push(item.dataset.msg)
      }
      for(const item of el("choices").children) {
        if(item.firstElementChild.textContent!==dict[item.id]) broken.push(item.id)
      }
      if(document.documentElement.scrollWidth>innerWidth) broken.push("page width")
      if(/undefined|\[object Object\]|\{\w+\}/.test(document.body.innerText)) broken.push("unresolved text")
      const visible=[...document.querySelectorAll("button,input,label,summary,select,kbd")].filter(n=>n.getClientRects().length)
      const g=document.createElement("canvas").getContext("2d")
      for(const item of visible) {
        const box=item.getBoundingClientRect()
        const control=item.matches("button,input,summary,select")
        if(box.x<0 || box.right>innerWidth+0.5 || item.scrollWidth>item.clientWidth+1 ||
           item.scrollHeight>item.clientHeight+1 || control && (box.width<40 || box.height<40))
          broken.push([item.outerHTML.slice(0,100),box.x,box.width,item.scrollWidth])
        if(item.matches("select")) {
          const style=getComputedStyle(item)
          g.font=style.font
          const w=g.measureText(item.selectedOptions[0].textContent).width
          const available=item.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-17
          if (w>available+.5) broken.push(["selected text",item.value,w,available])
        }
      }
      return {active,broken,count:visible.length,width:innerWidth,root:getComputedStyle(document.documentElement).fontSize}
    })
    assert.equal(result.active,tag)
    assert.equal(result.root,"32px")
    assert.deepEqual(result.broken,[],tag+" · "+phase+" · "+result.width)
    screens++
    controls+=result.count
  }

  for (const [index,tag] of tags.entries()) {
    const next=tags[(index+1)%tags.length]
    for(const width of widths) {
      await p.setViewportSize({width,height:750})
      await p.goto(root.href+"?lang="+tag)
      await p.evaluate(()=>{document.documentElement.style.fontSize="200%";window.setSample(-1)})
      const t=await words()
      await key("Tab")
      await focus("left")
      for(const k of ["s","s","e","e","w","e"]) await key(k)
      await focus("launch")
      await p.keyboard.down("d")
      await key("c")
      await p.keyboard.up("d")
      await checkNotice(message(t.hit,{shot:1,lane:4,aim:2}))
      await switchTo(next)
      const alt=await words()
      await checkNotice(message(alt.hit,{shot:1,lane:4,aim:2}))
      const expected=message(alt.traceHeld,{from:alt.cabinetPlate,source:"C",held:"D",
        result:message(alt.traceLaunch,{shot:1,lane:4})})
      assert.equal(await p.locator("#trace li").first().textContent(),expected)
      await focus("launch")
      await switchTo(tag)
      await key("k")
      await checkNotice(message(t.old,{key:"K"}))
      for(const k of ["q","e","a","c"]) await key(k)
      assert.deepEqual([(await state()).visits,(await state()).shots,(await state()).lit],[2,2,[4]])
      await checkNotice(message(t.miss,{shot:2,lane:3,aim:2}))
      await p.locator("#help summary").tap()
      await p.locator("#lab summary").tap()
      await audit(tag,"cabinet")
      await tap("resume")
      for(const k of ["a","c","d","d","d","c"]) await key(k)
      await focus("newRound")
      await checkNotice(message(t.complete,{shot:4}))
      assert.equal(await id("bay").getAttribute("aria-label"),message(t.pictureWin,{lane:5}))
      await audit(tag,"win")
      await tap("newRound")
      await key("Escape")
      await key("ArrowDown")
      await id("bay").click()
      await focus("calibrate")
      await key("ArrowDown")
      await key("Enter")
      await focus("radioAim")
      await pad(13)
      await tap("bay")
      await focus("radioKeys")
      await audit(tag,"dialogue")
      await pad(13)
      await pad(0)
      await checkNotice(t.goodbye)
      await focus("call")
      await tap("calibrate")
      await id("letter").fill("d")
      await key("Enter")
      await checkNotice(message(t.conflict,{key:"D",action:t.actorMove}))
      await audit(tag,"key conflict")
      await switchTo(next)
      await focus("letter")
      assert.equal(await id("letter").inputValue(),"d")
      assert.equal(await id("letter").getAttribute("aria-invalid"),"true")
      await checkNotice(message(alt.conflict,{key:"D",action:alt.actorMove}))
      assert.ok((await id("trace").textContent()).includes(alt.actorMove))
      await switchTo(tag)
      await id("letter").fill("g")
      await tap("save")
      await checkNotice(message(t.saved,{key:"G"}))
      await id("factory").check()
      for(const policy of ["keep","drop","first"]) {
        await id("gap").selectOption(policy)
        await audit(tag,policy)
      }
      await switchTo(next)
      assert.equal((await state()).activeKey,"K")
      assert.ok((await id("labFlag").textContent()).includes(alt.first))
      await switchTo(tag)
      await tap("clear")
      assert.deepEqual([(await state()).activeKey,(await state()).gap],["G","keep"])
      await tap("play")
      await key("g")
      assert.equal((await state()).shots,1)
    }
  }
  await p.goto(root.href+"?lang=unknown")
  assert.equal((await state()).locale,"en")
  assert.deepEqual(errors,[])
  console.log("Beacon Run OK.",tags.length,"languages,",screens,"screens,",controls,"control and label checks at",widths.join("/"),"CSS px with 200% root text.")
} finally { await browser.close() }
