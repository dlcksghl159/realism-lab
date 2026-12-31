// Development check. The shipped renderer has no import from this file.
import assert from "node:assert/strict"
import { dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { buildSync } from "esbuild"
import { chromium } from "playwright"
import { surface } from "./sea.mjs"

const flags=process.argv.slice(2)
const software=flags.includes("--software")
const sectionOnly=flags.includes("--section-only")
const sparkle=flags.includes("--sparkle")
const restore=flags.includes("--restore")

function numerical() {
  const near=(a,b,epsilon)=>assert.ok(Math.abs(a-b)<epsilon,[a,b,epsilon].join(" "))
  const dt=1e-5
  let n=0
  for (const short of [-1,1]) for (const blur of [0,2,12])
    for (const x of [-67,-12.5,0,8,19.15,69])
      for (const time of [0,.17,3.97,6,11.8,12]) {
        // Independent travelling coordinates for the two cosines.
        function band(length,direction) {
          const c=direction*Math.sqrt(9.81*length/(2*Math.PI))
          return Math.cos(2*Math.PI*(x-c*time)/length)*
                 Math.exp(-2*(Math.PI*blur/length)**2)
        }
        const get=(x,t)=>surface(x,{short,blur,time:t})
        const s=get(x,time)
        near(s.height,band(128,1)+.5*band(16,short),1e-12)
        near(s.height,get(x+128,time).height,1e-12)
        near(s.slope,(get(x+dt,time).height-get(x-dt,time).height)/(2*dt),1e-8)
        for(const u of [0,7,9]) {
          const rise=get(x+u*dt,time+dt).height-get(x-u*dt,time-dt).height
          near(s.rate+u*s.slope,rise/(2*dt),1e-8)
        }
        n++
      }
  return n
}

function test({fallback,software,sparkle}) {
  function check(ok,name) {
    if(!ok)throw Error(name)
  }
  const canvas=document.createElement("canvas")
  const sea=window.startSea(canvas,{fallback,software})
  check(sea.kind===(fallback?"section":"webgl2"),"Unexpected renderer "+sea.kind)
  const gl=fallback?null:canvas.getContext("webgl2")
  const c=gl?null:canvas.getContext("2d")
  function read(x,y,w,h) {
    if(c)return c.getImageData(x,y,w,h).data
    const data=new Uint8Array(4*w*h)
    gl.readPixels(x,canvas.height-y-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    check(gl.getError()===gl.NO_ERROR,"WebGL readback")
    return data
  }
  function take(o) {
    const shot=sea.draw(o), {width:w,height:h}=shot
    check(w===canvas.width&&h===canvas.height,"Size")
    check(shot.kind===sea.kind,"Renderer")
    check(shot.cameraX===(o.cameraX??shot.speed*(shot.time-6)),"Position")
    const z=shot.project(shot.cameraX,7.2,100)
    check(Math.abs(z.y-shot.horizon)<1e-8&&z.x===w/2,"Horizon")
    for(const post of shot.posts) {
      const [x,y]=post.world
      check(y===window.sampleSea(x,o).height,"Post waterline")
    }
    const pixels=read(0,0,w,h)
    const rgb=(x,y)=>{
      const row=Math.round(y)
      const i=((gl?h-1-row:row)*w+Math.round(x))*4
      return pixels.subarray(i,i+3)
    }
    return {shot,pixels,rgb}
  }
  function lamps(image) {
    const {shot,rgb}=image
    for(const p of [shot.light,...shot.posts.map(post=>post.lamp)]){
      if(!p.visible)continue
      let lit=false
      for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
        const [r,g,b]=rgb(p.x+x,p.y+y)
        if(r>228&&g>213&&b>90)lit=true
      }
      check(lit,"Lamp shifted")
    }
  }
  // The nearest gauge stands out in front of the post centre.
  function contact({shot,rgb}) {
    const x=fallback?-12.5:-12.5+1.078*Math.sin(.35)
    const z=fallback?32:32-1.078*Math.cos(.35)
    const p=shot.project(x,shot.sample(x).height,z)
    check(Math.abs(p.x-shot.spar.gauge.x)<1e-7&&
          Math.abs(p.y-shot.spar.gauge.y)<1e-7,"Face point")
    function warmth(dy) {
      let sum=0
      for(let dx=-2;dx<=2;dx++){
        const [r,,b]=rgb(p.x+dx,p.y+dy)
        sum+=r-b
      }
      return sum/5
    }
    const above=Math.max(...[-9,-6,-3].map(warmth))
    const below=Math.min(...[3,6,9].map(warmth))
    check(above>8&&below<4&&above-below>18,"Gauge contact")
  }
  const base=take({time:6}), pixels=base.pixels
  lamps(base)
  contact(base)
  // A newly resized Canvas 2D can quantise a gradient one unit differently.
  let replayMax=0
  function same(image,record=true) {
    let max=0
    for(let i=0;i<pixels.length;i++)
      max=Math.max(max,Math.abs(pixels[i]-image.pixels[i]))
    if(record)replayMax=Math.max(replayMax,max)
    return max<=(fallback?1:0)
  }
  check(same(take({time:6,speed:9})),"Speed affected a matched view")
  check(same(take({time:6,speed:7,cameraX:0})),"Explicit camera override")
  const smooth=take({time:6,speed:9,detail:false})
  contact(smooth)
  check(!same(smooth,false),"Detail switch")
  check(base.shot.spar.y===smooth.shot.spar.y,"Cosmetic displacement")
  for(const time of [0,12]) {
    const end=take({time})
    lamps(end)
    contact(end)
    const pass=take({width:480,height:270,speed:9,time,short:-1,blur:2})
    lamps(pass)
    check(pass.shot.posts[time===0?1:2].visible,"Outer post")
  }
  const reversed=take({time:6,short:-1})
  check(!same(reversed,false),"Travel direction")
  contact(reversed)
  const blurred=take({time:6,blur:12})
  check(!same(blurred,false),"Blur width")
  contact(blurred)
  take({width:319,height:181,time:4.7,cameraX:-18.4,speed:7})
  check(same(take({time:6})),"Replay after seek and resize")

  // Two screen crops. These optional values depend on driver and GPU.
  function shimmer(speed,detail,crop,x,y,w,h) {
    let previous,count=0,large=0,peak=0
    for(let i=-5;i<=6;i++){
      sea.draw({time:6+i/60,speed,detail})
      const now=read(x,y,w,h)
      if(previous)for(let j=1;j<now.length;j+=4) {
        const delta=Math.abs(now[j]-previous[j])
        large+=delta>=64
        peak=Math.max(peak,delta)
        count++
      }
      previous=now
    }
    return [crop,speed,detail,large,count,peak]
  }
  const samples=[]
  if(sparkle&&gl)for(const u of [0,9])for(const d of [true,false]){
    samples.push(shimmer(u,d,"sun",420,220,237,300))
    samples.push(shimmer(u,d,"post",165,366,215,174))
  }
  sea.dispose()
  sea.dispose()
  let rejected=false
  try{ sea.draw() }catch{ rejected=true }
  check(rejected,"Disposed renderer")
  return {kind:sea.kind,replayMax,samples}
}

async function contextCheck(software) {
  const canvas=document.createElement("canvas")
  const sea=window.startSea(canvas,{software})
  const gl=canvas.getContext("webgl2")
  const extension=gl.getExtension("WEBGL_lose_context")
  if(!extension) {
    sea.dispose()
    return {restored:"extension unavailable"}
  }
  const pose={time:8.5,width:640,height:360,speed:7,short:-1,blur:2}
  function capture() {
    const data=new Uint8Array(640*360*4)
    gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  function event(name) {
    return new Promise((resolve,reject)=>{
      const id=setTimeout(()=>reject(Error("Timeout "+name)),5000)
      canvas.addEventListener(name,()=>{
        clearTimeout(id)
        resolve()
      },{once:true})
    })
  }
  sea.draw(pose)
  const before=capture()
  sea.draw({...pose,time:4})
  const lost=event("webglcontextlost")
  extension.loseContext()
  await lost
  sea.draw(pose)
  const resumed=event("webglcontextrestored")
  // Let the browser process the cancelled loss event before restoring.
  await new Promise(resolve=>setTimeout(resolve,100))
  extension.restoreContext()
  await resumed
  const after=capture()
  sea.dispose()
  let restoreMax=0
  for(let i=0;i<after.length;i++)
    restoreMax=Math.max(restoreMax,Math.abs(before[i]-after[i]))
  if(restoreMax>1||gl.getError()!==gl.NO_ERROR)throw Error("Restore "+restoreMax)
  return {restoreMax}
}

const tests=numerical()
const root=dirname(fileURLToPath(import.meta.url))
const app=buildSync({
  stdin:{contents:'import {createSea,surface} from "./sea.mjs";window.startSea=createSea;window.sampleSea=surface',
         resolveDir:root},
  target:"es2022",format:"iife",bundle:true,minify:true,write:false
}).outputFiles[0]
assert.ok(app.contents.length<140*1024)
console.log({tests,bytes:app.contents.length})
const browser=await chromium.launch(software?
  {args:["--use-gl=angle","--use-angle=swiftshader"]}:sectionOnly?{}:{channel:"chrome"})
try {
  const errors=[]
  const page=await browser.newPage({offline:true})
  page.on("pageerror",e=>errors.push(e.message))
  page.on("request",r=>errors.push(r.url()))
  page.on("console",message=>{
    if(message.type()==="error")errors.push(message.text())
  })
  await page.addScriptTag({content:app.text})
  for(const fallback of sectionOnly?[true]:[false,true])
    console.log(await page.evaluate(test,{fallback,software,sparkle}))
  if(restore&&!sectionOnly)console.log(await page.evaluate(contextCheck,software))
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
