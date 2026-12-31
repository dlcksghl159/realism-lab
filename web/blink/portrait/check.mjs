// Compare the inlined player against fresh renders, including the opaque
// canvas readback. The browser runs from a file URI with HTTP(S) blocked.
import { strict as assert } from 'node:assert'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium,firefox,webkit } from 'playwright'
import { shot,EYE,LOCK } from '../../../studies/blink/shot.mjs'
import { light,byte,rgb } from '../../../studies/blink/ink.mjs'
import { render,diff } from '../../../studies/blink/bench.mjs'

const modes=['ordinary','D1','G1','D2','G2','target','alarm']
const options=process.argv.slice(2), all=options.includes('--all')
const names=options.filter(a=>a!=='--all')
if(!names.length) names.push('chromium')
const engines=names.map(s=>[chromium,firefox,webkit].find(b=>b.name()===s))
assert.ok(engines.every(Boolean),'Choose chromium, firefox or webkit')
const source=await build({entryPoints:[fileURLToPath(new URL('index.mjs',import.meta.url))],
  bundle:true,minify:true,write:false,format:'iife',globalName:'portraitModule'})
const script=source.outputFiles[0].text
console.log(Buffer.byteLength(script),'bytes in the standalone player')
assert.ok(Buffer.byteLength(script)<600000)
assert.ok(!script.includes('</script'))

// This follows the study's plate renderer directly, including the 64 rays
// per portrait pixel inside the eye. Then use the seven locked crop modes.
function expected(q) {
  const {art,pose,sign,size:w}=q
  const s=shot(art,pose,sign), f=render(s,w)
  const sum=new Float64Array(w*3), body=new Uint32Array(w*w)
  const n=f.width*f.height,eyes=new Uint32Array(14*n)
  for(const [i,key] of modes.entries()) for(const a of [0,1]) {
    eyes.set(f.data[key][a],n*(2*i+a))
  }
  for(let y=0;y<w;y++) {
    sum.fill(0)
    for(let j=0;j<8;j++) {
      s.scan((y+(j+.5)/8)*288/w)
      for(let u=0;u<w*8;u++) {
        const p=s.hit((u+.5)*288/(w*8)),i=3*Math.floor(u/8)
        const k=p.mask&EYE?p.mask&LOCK?s.reveal:1:0
        for(let c=0;c<3;c++) {
          const shift=16-8*c,b=light[p.b>>shift&255],e=light[p.r>>shift&255]
          sum[i+c]+=b+(e-b)*k
        }
      }
    }
    for(let x=0;x<w;x++) {
      const k=3*x,c=rgb(byte(sum[k]/64),byte(sum[k+1]/64),byte(sum[k+2]/64))
      body[y*w+x]=c
      const tx=x-f.left,ty=y-f.top
      if(tx>=0&&tx<f.width&&ty>=0&&ty<f.height)
        assert.ok(diff(c,f.data.target[1][ty*f.width+tx])<=1)
    }
  }
  const data=a=>Buffer.from(a.buffer).toString('base64')
  return {q,body:data(body),eyes:data(eyes),flags:data(f.flags),top:f.top,left:f.left,
    width:f.width,height:f.height,modes}
}

async function check({q,body,eyes,flags,top,left,width,height,modes}) {
  const api=globalThis.instance,w=q.size
  const time=performance.now()
  const ready=api.ready(q)
  if(w===96&&!ready) throw Error('The small atlas was not ready')
  const before=api.focus(q)
  await Promise.all([api.prepare(q),api.prepare({...q,mode:'alarm',aim:'L'})])
  const delay=performance.now()-time
  if(!api.ready(q)) throw Error('Lost a prepared pose')
  const bytes=base=>Uint8Array.from(atob(base),c=>c.charCodeAt(0))
  const b=new Uint32Array(bytes(body).buffer),e=new Uint32Array(bytes(eyes).buffer)
  const p=api.focus(q),mask=bytes(flags),index=(p.y-top)*width+p.x-left
  if(!(mask[index]&1)) throw Error('Lens missed the overlap')
  const canvas=document.querySelector('canvas')
  canvas.width=canvas.height=w
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  for(let i=0;i<14;i++) {
    const options={...q,mode:modes[i>>1],aim:i&1?'R':'L'}
    const img=api.frame(options)
    if(img.width!==w||img.height!==w) throw Error('Wrong dimensions')
    ctx.putImageData(img,0,0)
    const actual=ctx.getImageData(0,0,w,w).data
    for(let y=0;y<w;y++) for(let x=0;x<w;x++) {
      const u=x-left,v=y-top,o=y*w+x,j=4*o
      const want=u>=0&&v>=0&&u<width&&v<height?e[(i*height+v)*width+u]:b[o]
      const got=actual[j]*65536+actual[j+1]*256+actual[j+2]
      if(got!==want||actual[j+3]!==255) throw Error(JSON.stringify({options,x,y,want,got}))
    }
    for(const [x,y] of [[p.x,p.y],[w-1,0],[left,top],[0,w-1],[left+width,top+height-1]]) {
      const c=api.sample(options,x,y)
      if(c.some((v,k)=>v!==actual[(y*w+x)*4+k])) throw Error('Lens color disagreement')
    }
  }
  return {ready,delay,shift:Math.hypot(p.x-before.x,p.y-before.y)}
}

async function test(engine,frames) {
  // Some development machines keep just Firefox and WebKit in .local/pw.
  const local=engine.executablePath().replaceAll('\\','/').match(/\/((?:webkit|firefox)-\d+\/.*)$/)
  const alt=local&&fileURLToPath(new URL('../../../.local/pw/'+local[1],import.meta.url))
  const useAlt=alt&&!existsSync(engine.executablePath())&&existsSync(alt)
  const browser=await engine.launch(useAlt?{executablePath:alt}:{})
  try {
    const p=await browser.newPage(),errors=[],loads=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
    await p.goto(new URL('check.html',import.meta.url).href)
    await p.addScriptTag({content:script})
    const timings=await p.evaluate(async()=>{
      const t=performance.now()
      const app=globalThis.instance=await portraitModule.createPortrait()
      const open=performance.now()-t
      const q={pose:4,art:'round',sign:-1}
      const first=app.frame(q)
      first.data.fill(0)
      if(app.frame(q).data[3]!==255||app.sample(q,-1,0)!==null) throw Error('Frame alias or invalid sample')
      const start=performance.now()
      for(let j=0;j<260;j++) app.frame({pose:j%13,sign:j&1?1:-1})
      return [open,(performance.now()-start)/260]
    })
    let shift=0
    for(const f of frames){
      const result=await p.evaluate(check,f)
      if(!result.ready) loads.push(result.delay)
      shift=Math.max(shift,result.shift)
    }
    assert.ok(loads.length>0)
    assert.equal(shift,0,'Lens moved during preparation')
    await p.evaluate(async()=>{
      const api=globalThis.instance,ctrl=new AbortController()
      const q={size:288,art:'round',pose:1}
      const canceled=api.prepare(q,{signal:ctrl.signal})
      ctrl.abort()
      if((await Promise.allSettled([canceled]))[0].reason?.name!=='AbortError') throw Error('Failed cancellation')
      const warming=api.prepare({...q,pose:3,art:'paint'})
      api.release()
      if((await Promise.allSettled([warming]))[0].reason?.name!=='AbortError') throw Error('Pending frame survived release')
    })
    assert.deepEqual(errors,[])
    console.log(engine.name(),browser.version(),frames.length*14,'frames matched,',
      Math.round(timings[0]),'ms to open,',timings[1].toFixed(3),'ms per 96 px frame,',
      Math.round(Math.min(...loads))+'–'+Math.round(Math.max(...loads)),'ms for uncached 288 px poses,',
      'maximum lens shift on readiness',shift.toFixed(2),'px')
  } finally {await browser.close()}
}

const checks=[]
for(const size of [96,288]) for(const art of ['paint','round']) for(const sign of [1,-1]) {
  for(let pose=0;pose<=12;pose++) {
    if(!all&&size===288&&!['paint/1/0','paint/-1/2','paint/-1/5','round/1/8','round/-1/10'].includes([art,sign,pose].join('/'))) continue
    checks.push(expected({art,sign,pose,size}))
  }
}
console.log('Repainted',checks.length,'pose sets directly from studies/blink')
for(const engine of engines) await test(engine,checks)
