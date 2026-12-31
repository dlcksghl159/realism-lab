// Playwright is used for verification only. All frames stay in memory.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'

const engines = {chrome:chromium,chromium,firefox,webkit}
const name = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'chrome'
assert.ok(Object.hasOwn(engines,name),'Choose chrome, chromium, firefox or webkit')
const source = await readFile(new URL('table.mjs',import.meta.url),'utf8')
assert.ok(Buffer.byteLength(source) < 60000)
assert.doesNotMatch(source,/^\s*import\b|\b(?:requestAnimationFrame|setInterval|setTimeout|AudioContext|fetch)\s*\(/m)
const browser = await engines[name].launch(name==='chrome' ? {channel:'chrome'} : {})
try {
  const page = await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors = []
  page.on('pageerror',error => errors.push(error.message))
  page.on('request',request => errors.push(request.url()))
  await page.route('**/*',route => route.abort())
  await page.setContent('<!doctype html><style>*{margin:0}canvas{display:block}</style><canvas></canvas>')
  await page.addScriptTag({type:'module',content:source+'\nwindow.table = createTable(document.querySelector("canvas"))'})
  await page.waitForFunction(() => !!window.table)
  const result = await page.evaluate(verify,process.argv.includes('--time'))

  // Check the composited browser image, independently of canvas readback.
  async function picture(time,marked,outcome) {
    await page.evaluate(o => window.table.draw(o),{
      time,lanes:[{outcome,marked},{outcome:'return',offset:.16}]
    })
    return page.screenshot({type:'png'})
  }
  for (const [t,marked,same] of [[.35,true,true],[.8,true,true],[1.25,true,false],[1.25,false,true]]) {
    const a = await picture(t,marked,'pass')
    const b = await picture(t,marked,'return')
    assert.equal(a.equals(b),same,'Screenshot at '+t)
  }
  assert.ok(await page.evaluate(() => {
    window.table.dispose()
    try { window.table.draw() } catch { return true }
    return false
  }))
  assert.deepEqual(errors,[])
  console.log(name,{...result,screenshotPairs:4})
} finally {
  await browser.close()
}

function verify(timeDraws) {
  const table = window.table, canvas = document.querySelector('canvas')
  const ctx = canvas.getContext('2d',{willReadFrequently:true})
  const {draw,sample} = table
  const read = () => ctx.getImageData(0,0,canvas.width,canvas.height).data
  function picture(o) { draw(o); return read() }
  function check(ok,msg) { if (!ok) throw new Error(msg) }
  function close(a,b) { check(Math.abs(a-b)<1e-9,a+' differs from '+b) }
  function same(a,b,lo=0,hi=a.length) {
    if (a.length!==b.length) return false
    const x = new Uint32Array(a.buffer), y = new Uint32Array(b.buffer)
    for (let i=lo/4; i<hi/4; i++) if (x[i]!==y[i]) return false
    return true
  }
  function rejects(o) {
    try { sample(o) } catch (e) { if (e instanceof RangeError) return }
    throw new Error('Expected a range error')
  }
  for (const o of [{time:NaN},{duration:0},{lanes:[]},{lanes:[{},{},{}]},
    {lanes:[{offset:.26}]},{lanes:[{outcome:'hit'}]},{lanes:[{marked:1}]},
    {treatment:'toon'},{texture:0},{ground:2},{reflection:1.1},{width:0}]) rejects(o)
  close(sample({time:-.2}).time,0)
  close(sample({time:6}).time,1.6)

  let paths = 0
  for (const duration of [1.6,2]) for (const offset of [-.25,-.1,0,.1,.25]) {
    for (const outcome of ['pass','return']) {
      const options = {duration,lanes:[{offset,outcome}],width:701,height:407}
      const row = sample(options).lanes[0]
      close(row.y,270)
      close(row.contact,duration/2+offset-.125)
      close(row.overlap,duration/2+offset)
      close(row.separation,duration/2+offset+.125)
      for (const time of [0,row.contact-.001,row.contact,row.contact+.001,row.overlap,
        row.overlap+.0001,row.separation-.02,row.separation,row.separation+.001,duration]) {
        const p = sample({...options,time}), lane = p.lanes[0]
        const distance = 320*(time-duration/2-offset)
        close(lane.a.x,480+(outcome==='return' ? -Math.abs(distance) : distance))
        close(lane.a.x+lane.b.x,960)
        close(lane.a.y,lane.b.y)
        close(lane.a.u,lane.a.x*701/960)
        close(lane.a.v,407/2)
        close(lane.radius,40)
        close(lane.gap,2*Math.abs(distance)-80)
        if (time===row.contact || time===row.separation) close(lane.gap,0)
        check(lane.left>=80-1e-9 && lane.right<=880+1e-9,'Endpoint clipping')
        paths++
      }
    }
  }

  // Every unmarked pass and return must agree byte for byte over the
  // submitted schedule, including the frame at the end of each clip.
  let equalFrames = 0, matchedPixels = 0
  for (const treatment of ['flat','glaze']) for (const duration of [1.6,2]) {
    const large = duration===1.6
    const o = {treatment,duration,width:large?960:320,height:large?540:180}
    const offsets = large ? [-.1,.1] : [0]
    const options = (outcome,time) => ({...o,time,lanes:offsets.map(offset => ({offset,outcome}))})
    for (let i=0; i<=duration*60; i++) {
      const a = picture(options('pass',i/60)), b = picture(options('return',i/60))
      if (!same(a,b)) throw Error('Unmarked difference at '+i)
      matchedPixels += o.width*o.height
      equalFrames++
    }
  }

  // With the ground and reflected spill removed, test the actual flat edge
  // against circle geometry. A 0.02 opacity margin covers byte rounding in glaze.
  let masks = 0
  for (const width of [320,960]) {
    const height = width*9/16
    const o = {width,height,ground:false,texture:false,reflection:0,lanes:[{}, {offset:.077}]}
    for (const time of [0,.333,.675,.737,.793,.8,.816,.925,1.6]) {
      const flat = picture({...o,time,treatment:'flat'})
      const glaze = picture({...o,time,treatment:'glaze'})
      const p = sample({...o,time})
      for (let j=0; j<height; j++) {
        const row = p.lanes[j<height/2?0:1]
        for (let i=0; i<width; i++) {
          const dx = Math.min(Math.abs(i+.5-row.a.u),Math.abs(i+.5-row.b.u))
          const distance = Math.hypot(j+.5-row.a.v,dx)
          const alpha = Math.max(0,Math.min(1,40*width/960+.5-distance))
          const k = 4*(j*width+i)
          if (flat[k+3]!==255 || glaze[k+3]!==255) throw Error('Alpha hole')
          for (let n=0; n<3; n++) {
            const bg = [19,40,54][n], body = [207,226,204][n]
            if (Math.abs(flat[k+n] - Math.round(bg+(body-bg)*alpha))>1) throw Error('Flat coverage')
            if (!alpha && glaze[k+n]!==bg) throw Error('Glaze leaked beyond radius')
          }
          if (alpha>=.02 && glaze[k]===19 && glaze[k+1]===40 && glaze[k+2]===54) throw Error('Glaze hole')
          masks++
        }
      }
    }
  }

  // Distinguish the silhouettes of the two marks using grayscale alone.
  // Read the blossom between the center bead and petals, and the ring both
  // inside its hole and through its band. Use the same locations for both.
  const gray = (data,k) => (54*data[k]+183*data[k+1]+19*data[k+2])/256
  function band(data,p,point,lo,hi) {
    const r = 40*p.scale, u = point.u, v = point.v
    let sum = 0, count = 0
    for (let y=Math.floor(v-r); y<Math.ceil(v+r); y++) {
      for (let x=Math.floor(u-r); x<Math.ceil(u+r); x++) {
        const rho = Math.hypot(x+.5-u,y+.5-v)/r
        if (rho>=lo && rho<=hi) {
          sum += gray(data,4*(y*p.width+x))
          count++
        }
      }
    }
    return sum/count
  }
  let coreDifference = 255, ringDifference = 255, grayscaleViews = 0
  for (const width of [320,480,960]) for (const treatment of ['glaze','flat']) {
    for (const time of [0,1.6]) for (const outcome of ['pass','return']) {
      const p = draw({width,height:width*9/16,treatment,time,lanes:[{marked:true,outcome}]})
      const {a,b} = p.lanes[0], data = read()
      const flower = band(data,p,a,.105,.19)
      const hole = band(data,p,b,.105,.19)
      const ring = band(data,p,b,.315,.399)
      coreDifference = Math.min(coreDifference,hole-flower)
      ringDifference = Math.min(ringDifference,hole-ring)
      grayscaleViews++
    }
  }
  check(coreDifference>=90 && ringDifference>=90,'Grayscale markers')

  // At 60 Hz, first byte-different frame for the marked central event.
  const first = {}
  for (const treatment of ['glaze','flat']) {
    const o = {width:480,height:270,treatment}
    for (let i=0; i<=96; i++) {
      const x = picture({...o,time:i/60,lanes:[{marked:true,outcome:'pass'}]})
      const y = picture({...o,time:i/60,lanes:[{marked:true,outcome:'return'}]})
      const equal = same(x,y)
      if (!equal && first[treatment]===undefined) first[treatment] = i
      check(equal===(i<=48),'Marked identity at '+i)
    }
  }

  const o = {time:1.11,lanes:[{marked:true,offset:.09},{marked:true,offset:-.09}]}
  const base = picture(o)
  const upper = picture({...o,lanes:[{marked:true,outcome:'return'},o.lanes[1]]})
  const lower = picture({...o,lanes:[o.lanes[0],{outcome:'return'}]})
  check(!same(base,upper) && same(base,upper,base.length/2),'Lower lane changed')
  check(!same(base,lower) && same(base,lower,0,base.length/2),'Upper lane changed')
  for (const switchOff of [{texture:false},{ground:false},{reflection:false},{reflection:.2}]) {
    check(!same(base,picture({...o,...switchOff})),'Ineffective switch')
  }
  draw({width:321,height:181,treatment:'flat',lanes:[{}]})
  check(same(base,picture(o)),'Restoring the same pose after resizing')
  check(same(base,picture({...o,reflection:1,texture:true,ground:true})),'Glaze defaults')
  const flat = picture({...o,treatment:'flat'})
  check(same(flat,picture({...o,treatment:'flat',ground:false,texture:false,reflection:0})),'Flat defaults')


  // Slide the left piece one buffer pixel over 24 substeps. Subtract the
  // same patch at coincidence to remove the static grain. A bright rim
  // sampled too coarsely changes the first moment even on a straight path.
  let centerSpan = 0, variation = 0
  for (const width of [320,480,960]) for (const treatment of ['flat','glaze']) {
    for (const marked of [false,true]) {
      const p = {width,height:width*9/16,treatment,ground:false,lanes:[{marked}]}
      const start = sample(p).lanes[0].a, scale = width/960, r = Math.ceil(72*scale)+2
      const left = Math.floor(start.u)-r, top = Math.floor(start.v)-r
      const patch = () => ctx.getImageData(left,top,2*r,2*r).data
      draw({...p,time:.8})
      const clear = patch(), centers = [], levels = []
      for (let i=0; i<=24; i++) {
        const point = draw({...p,time:i/(24*320*scale)}).lanes[0].a
        const data = patch()
        let sum = 0, moment = 0
        for (let k=0; k<data.length; k+=4) {
          const delta = gray(data,k)-gray(clear,k)
          sum += delta
          moment += delta*(left+(k/4)%(2*r)+.5)
        }
        centers.push(moment/sum-point.u)
        levels.push(sum)
      }
      centerSpan = Math.max(centerSpan,Math.max(...centers)-Math.min(...centers))
      variation = Math.max(variation,100*(Math.max(...levels)/Math.min(...levels)-1))
    }
  }
  check(centerSpan<.06 && variation<.6,'Subpixel probe')

  const ms = []
  if (timeDraws) for (const treatment of ['flat','glaze']) {
    const times = []
    for (let i=0; i<130; i++) {
      const start = performance.now()
      draw({...o,duration:2,treatment,time:Math.max(0,i-10)/60})
      if (i>=10) times.push(performance.now()-start)
    }
    times.sort((a,b) => a-b)
    ms.push([treatment,+times[60].toFixed(2),+times[113].toFixed(2)])
  }
  return {paths,equalFrames,matchedPixels,masks,grayscaleViews,
    grayMinimum:[coreDifference,ringDifference].map(n => Math.floor(n)),first,centerSpan:+centerSpan.toFixed(4),variation:+variation.toFixed(3),ms}
}
