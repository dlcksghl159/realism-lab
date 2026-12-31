// Run with Node, Playwright and an installed browser. No host or downloads.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'

const name=process.argv[2]??'chromium'
assert(['chrome','chromium','firefox','webkit'].includes(name),'Unknown browser')
const engine={chrome:chromium,chromium,firefox,webkit}[name]
const source=await readFile(new URL('roof.mjs',import.meta.url),'utf8')
const browser=await engine.launch(name==='chrome'?{channel:'chrome'}:{})
try {
  const page=await browser.newPage({offline:true})
  const unexpected=[]
  page.on('pageerror',error=>unexpected.push(error.message))
  page.on('console',e=>{ if (e.type()==='error') unexpected.push(e.text()) })
  page.on('request',r=>unexpected.push(r.url()))
  await page.addScriptTag({type:'module',content:source+'\nwindow.makeRoof=createRoof\n'})
  await page.waitForFunction(()=>typeof window.makeRoof==='function')
  const report=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const api=window.makeRoof(canvas)
    const check=(ok,msg)=>{ if(!ok) throw Error(msg) }
    const close=(a,b)=>check(Math.abs(a-b)<1e-7,'Expected '+b+' and got '+a)
    const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
    const pixels=()=>new Uint32Array(ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer)
    function render(options={}) {
      const b=api.draw(options)
      check(canvas.width===(options.width??960)&&canvas.height===(options.height??540),'Size')
      const t=options.heightPhase??options.phase??0
      close(b.root.x,260+440*(options.u??0))
      close(b.root.y,397-146*(1-(2*t-1)**2))
      return b
    }

    // Walk both stances and the flight independently with no animation clock.
    let samples=0, lowestPitch=180, highestPitch=0
    for (let i=0;i<=1000;i++) {
      const t=i/1000
      for (const o of [{prepare:t},{u:t,phase:t},{u:1,phase:1,settle:t}]) {
        const b=render({...o,rig:true,width:320,height:180})
        check(b.head.y-22>64,'Head clearance')
        for (const f of [b.lead,b.back]) {
          close(length(b.hip,f.knee),39.5)
          close(length(f.knee,f.ankle),39.5)
          close(length(f.heel,f.toe),26)
          const pitch=(f.angle-Math.atan2(f.knee.y-f.ankle.y,f.knee.x-f.ankle.x))*180/Math.PI
          check(pitch>55&&pitch<115,'Ankle folded outside the drawing range')
          lowestPitch=Math.min(lowestPitch,pitch)
          highestPitch=Math.max(highestPitch,pitch)
          const low=Math.max(f.heel.y,f.toe.y)
          check(low<=b.root.y+1e-8,'Boot below root')
          if (b.u>0&&b.u<1) check(low<b.root.y,'Airborne foot tuck')
        }
        for (const arm of [b.near,b.far]) {
          close(length(arm.shoulder,arm.elbow),28)
          close(length(arm.elbow,arm.wrist),25)
        }
        if (b.u===0) {
          close(length(b.back.toe,{x:260,y:397}),0)
          if (b.prepare>=.46) close(length(b.lead.heel,{x:265,y:397}),0)
        }
        if (b.u===1) {
          close(length(b.lead.heel,{x:700,y:397}),0)
          if (b.settle>=.34) close(length(b.back.toe,{x:683,y:397}),0)
        }
        samples++
      }
    }

    // Scan the actual sole near each pivot, including the snow below it.
    let contacts=0
    for (const scale of [1,2]) for (const landing of [false,true]) {
      const x=landing?700:260
      render({u:.5,phase:.5,width:960*scale,height:540*scale})
      const snow=ctx.getImageData((x-48)*scale,397*scale-1,92*scale,1).data
      for (let i=0;i<=200;i++) {
        const stance=landing?{u:1,phase:1,settle:i/200}:{prepare:i/200}
        render({...stance,width:960*scale,height:540*scale})
        const {data,width}=ctx.getImageData((x-48)*scale,393*scale,92*scale,19*scale)
        let planted=false
        for (let j=0;j<data.length;j+=4) {
          const row=Math.floor(j/4/width)
          const dark=data[j]<=95&&data[j+1]<=108&&data[j+2]<=120
          check(!dark||row<4*scale,'Dark pixels below the roof on frame '+i)
          // A rotated corner can cover only part of the last pixel.
          if (row!==4*scale-1) continue
          const col=j/4%width
          const dx=(col+.5)/scale-48
          if (Math.abs(dx)<=1.5&&snow[col*4]-data[j]>65) planted=true
        }
        check(planted,'Lost the sole on frame '+i)
        contacts++
      }
    }

    // Moving the root alone translates the same joints. A different pose
    // at the same point has a different stride and a different scarf.
    const still={u:.46,phase:.18,heightPhase:.53}
    const a=render(still)
    const b=render({...still,heightPhase:.88})
    const d=render({...still,phase:.89})
    const joints=p=>[p.head,p.hip,p.back.ankle,p.lead.knee,p.near.wrist,p.far.wrist,p.bag]
    for (const [i,pt] of joints(a).entries()) {
      close(pt.y-a.root.y,joints(b)[i].y-b.root.y)
      close(pt.x,joints(b)[i].x)
    }
    close(length(a.root,d.root),0)
    check(length(a.lead.toe,d.lead.toe)>15&&Math.abs(a.wind-d.wind)>.25,'Phase ignored')

    // Only the small ring should change with the marker flag.
    for (const rig of [true,false]) {
      const p=render({...still,rig}), unmarked=pixels()
      render({...still,rig,mark:true})
      const marked=pixels()
      let changes=0
      marked.forEach((color,i)=>{
        if (color===unmarked[i]) return
        const r=Math.hypot(i%960+.5-p.root.x,Math.floor(i/960)+.5-p.root.y)
        check(r>2.5&&r<10,'Marker left its ring')
        changes++
      })
      check(changes>110,'Missing marker')
    }

    // Sample the illustration on a phone-sized backing canvas.
    let minimumAmber=Infinity
    for (let i=0;i<=32;i++) {
      const o={width:320,height:180,u:i/32,phase:i/32}
      const p=render(o)
      const {data}=ctx.getImageData(Math.floor(p.hip.x/3)-20,Math.floor(p.hip.y/3)-20,50,25)
      let amber=0
      for (let j=0;j<data.length;j+=4) {
        if (data[j]>180&&data[j+1]>82&&data[j+1]<203&&data[j+2]<85) amber++
      }
      minimumAmber=Math.min(minimumAmber,amber)
    }
    check(minimumAmber>30,'Jacket missing at 320 pixels')

    // Exact replay of every pixel after reordering, resizing and switching modes.
    const probes=[{}, {u:.91,phase:.87}, {u:1,phase:1,settle:.33},
      {...still,rig:true,mark:true}, {prepare:.46,width:320,height:180},
      {u:.5,phase:.5,width:1440,height:810}, {...still,mark:true}]
    const first=probes.map(o=>{ render(o); return pixels() })
    for (const i of [3,5,4,0,2,6,1]) {
      render(probes[i])
      const fresh=pixels()
      check(first[i].every((px,k)=>px===fresh[k]),'Replay changed on probe '+i)
    }
    api.dispose()
    api.dispose()
    let stopped=false
    try { api.draw() } catch { stopped=true }
    check(stopped,'Renderer still drawing after disposal')
    return {samples,contacts,minimumAmber,replays:probes.length,
      ankleDegrees:[lowestPitch,highestPitch].map(t=>Number(t.toFixed(2)))}
  })
  assert.deepEqual(unexpected,[])
  console.log(name,browser.version(),report)
} finally {
  await browser.close()
}
