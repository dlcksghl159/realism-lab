/** Read actual pixels out of the same Canvas2D drawing code as the game. */
import { build } from 'esbuild'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const source = String.raw`
import {district} from './web/pixel/district.js'
import {miso} from './web/pixel/miso.js'
import {paper,ink} from './web/pixel/paint.js'
import {newRun} from './web/pixel/route.mjs'
window.test=()=>{
 const draw=district()
 const s=newRun()
 const target=miso('sit')
 const canvas=paper(24,1)
 function spans(data,w,test){
   let lo=w,hi=-1,count=0
   for(let i=0;i<data.length;i+=4){
     if(test(data[i],data[i+1],data[i+2],data[i+3])){
       const col=(i/4)%w
       lo=Math.min(lo,col);hi=Math.max(hi,col)
       count++
     }
   }
   return [lo,hi,count]
 }
 function snapshot(im){
   return im.getContext('2d').getImageData(0,0,im.width,im.height).data
 }
 const bell=(r,g,b)=>r===255&&g===207&&b===95
 const [start,end,n]=spans(snapshot(target),target.width,bell)
 const modes=['world','view','remainder','output']
 let trials=0
 for(const z of [1,2,3,4,5,6]){
   const region=paper(72*z,42*z)
   for(let step=0;step<24;step++){
    s.x=76.125+step*.125
    const cx=s.x-35.375
    const a=Math.round(s.x)
    const c=Math.round(cx)
    const expect=[(a-c)*z,Math.round(35.375)*z,a*z-Math.round(z*cx),Math.round(35.375*z)]
    for(const [j,k] of modes.entries()){
      draw(region,s,z,{mode:k,actor:'sit',viewX:cx,crop:99*z,detail:false,still:true})
      const [l,r,sum]=spans(snapshot(region),region.width,bell)
      if(l!==expect[j]+(start-27)*z||r!==expect[j]+(end+1-27)*z-1||sum!==n*z*z||!n)throw Error('Buckle mismatch '+[z,k,l,r,sum])
      trials++
    }
   }
 }
 const stripes=paper(16,1)
 const c=ink(stripes.getContext('2d'))
 for(let i=0;i<16;i++)c.dot(i,0,i%2?'#ffdd66':'#152650')
 const runs=[]
 for(const width of [20,24,32,40,50,64,77]){
   canvas.width=width
   const g=canvas.getContext('2d')
   g.imageSmoothingEnabled=false
   g.drawImage(stripes,0,0,width,1)
   const data=snapshot(canvas)
   let last=-1
   const bands=[]
   for(let x=0;x<width;x++){
      const colour=data[4*x]
      if(colour!==last)bands.push(0)
      bands[bands.length-1]++
      last=colour
   }
   runs.push([width,Math.min(...bands),Math.max(...bands),bands.length])
 }
 return {trials,runs}
}`
const src = await build({
  stdin: { contents: source, resolveDir: fileURLToPath(new URL('../../', import.meta.url)) },
  write: false,
  bundle: true,
  target: 'es2022',
})
const b = await openBrowser()
try {
  const page = await b.newPage()
  await page.addScriptTag({ content: src.outputFiles[0].text })
  const { trials, runs } = await page.evaluate(() => window.test())
  assert.equal(trials, 576)
  for (const [w, low, high, count] of runs) {
    assert.equal(count, 16)
    assert.equal(low, Math.floor(w / 16))
    assert.equal(high, Math.ceil(w / 16))
  }
  console.log(engine, trials, 'buckle placements. Lowest and highest column width at each size', runs)
} finally {
  await b.close()
}
