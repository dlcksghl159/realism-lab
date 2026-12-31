// Offline read-only Playwright verification. desk.mjs itself has no imports.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { at } from '../../../studies/thimble/mooring/fixtures.mjs'
import { anchorGap } from '../../../skills/realism-lab/scripts/mooring.mjs'

const engines = { chrome: chromium, chromium, firefox, webkit }
const engine = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'chrome'
assert.ok(Object.hasOwn(engines, engine), 'Choose chrome, chromium, firefox or webkit')
const source = await readFile(new URL('desk.mjs', import.meta.url), 'utf8')
assert.doesNotMatch(source, /^\s*import\b/m)
assert.ok(Buffer.byteLength(source) < 65000)
const file = name => readFile(new URL('../../../studies/thimble/mooring/' + name, import.meta.url))
const [header, ...rows] = String(await file('keys.tsv')).trim().split(/\r?\n/).map(s => s.split('\t'))
const frames = { Run: [], Rest: [] }
const strips = {}
for (const row of rows) {
  const [action, quarter] = row
  if (+quarter % 4 === 0 && +quarter < 96) {
    frames[action].push(Object.fromEntries(header.slice(2).map((k,i) => [k,+row[i+2]])))
  }
}
for (const name of Object.keys(frames)) {
  assert.equal(frames[name].length, 24)
  strips[name] = 'data:image/png;base64,' + (await file(name + '.png')).toString('base64')
}
const scenes = ['clean','leak','reset','pulse','needle'].flatMap(fault =>
  [0, 6, 6.5, 7, 23.75, 24, 120].map(t => at(t, { fault, table: -t/8, tilt: -12 })))
const time = process.argv.includes('--time')
const browser = await engines[engine].launch(engine === 'chrome' ? { channel: 'chrome' } : {})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => errors.push(request.url().slice(0,120)))
  await page.route('**/*', route => route.abort())
  await page.addScriptTag({type:'module', content: source + '\nwindow.setupDesk = createDesk'})
  await page.waitForFunction(() => window.setupDesk !== undefined)
  const result = await page.evaluate(verify, {frames, strips, time, scenes})
  assert.deepEqual(errors, [])
  for (const [i, origin] of result.origins.entries()) {
    const {body, gap, draw} = scenes[i]
    const measured = anchorGap(origin,body,draw.tilt)
    for (const k in gap) assert.ok(Math.abs(measured[k] - gap[k]) < 1e-9, 'Gap ' + i + ' ' + k)
  }
  delete result.origins
  console.log(engine, result)
} finally {
  await browser.close()
}

async function verify({frames, strips, time, scenes}) {
  function check(ok, why) {
    if (!ok) throw new Error(why)
  }
  function close(actual, expected, tolerance = 1e-9) {
    check(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected)
  }
  function rejects(call) {
    try { call() } catch (error) { if (error instanceof RangeError) return }
    throw new Error('Expected a range error')
  }
  function canvas(width, height) {
    const out = document.createElement('canvas')
    out.width = width
    out.height = height
    return out
  }
  function pixels(c) {
    return c.getContext('2d').getImageData(0,0,c.width,c.height).data
  }
  function equal(a,b) {
    if (a.length !== b.length) return false
    for (let i=0; i<a.length; i++) if (a[i] !== b[i]) return false
    return true
  }
  const images = {}, raw = {}
  for (const action of Object.keys(frames)) {
    const img = images[action] = new Image()
    img.src = strips[action]
    await img.decode()
    const copy = canvas(1152,48)
    // Use the same CPU readback hint. GPU unpremultiplication can differ by a byte.
    copy.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0)
    raw[action] = pixels(copy)
  }
  const w = 320, h = 180, wide = 8/15, empty = canvas(1152,48)
  const view = canvas(w,h), room = canvas(w,h)
  const desk = window.setupDesk(view,images), blank = window.setupDesk(room,{Run:empty,Rest:empty})
  const {frameOf} = desk.model
  for (const [phase, frame] of [[1,0],[5,0],[-1,0],[-1/24,23],[-.5,12],[1-2**-32/24,23]]) {
    close(frameOf(phase),frame)
  }
  for (const opts of [{action:'Jump'},{facing:0},{phase:NaN},{width:0},{zoom:-1},{background:'fine'}]) {
    rejects(() => desk.draw(opts))
  }
  rejects(() => window.setupDesk(view,{Run:empty}))
  const base = {width:w, height:h, zoom:wide, snap:true, shadows:false}

  // Independent reconstruction of each support-space point and its sensor position.
  let poses = 0, compared = 0
  function validate(o, marks) {
    const {action,frame,facing,pivot} = marks
    const {width,height,zoom,tilt=0,pan=0,panY=0,focus=47,x=0,y=0,z=0,nudgeX=0,nudgeY=0} = o
    const scale = height*zoom/128, q = scale/.375, a = tilt*Math.PI/180
    const c = Math.cos(a), s = Math.sin(a), root = frames[action][frame]
    const col = width/2/q + .375*(x - c*(pan-7) - s*(panY+focus)) - (facing>0 ? 26.625 : 21.375)
    const row = height/2/q - .375*(y + s*(pan-7) - c*(panY+focus)) - 41.625
    const left = o.snap ? Math.floor(col+nudgeX+.5) : col+nudgeX
    const top = o.snap ? Math.floor(row+nudgeY+.5) : row+nudgeY
    close(pivot.left,left)
    close(pivot.top,top)
    close(pivot.cell,q)
    close(pivot.du,q*((left-col)*c+(top-row)*s))
    close(pivot.dv,q*((top-row)*c-(left-col)*s))
    close(pivot.u,marks.origin.drawU)
    close(pivot.v,marks.origin.drawV)
    for (const key of ['origin','joint','head','tip','near','far','nearToward','farToward','nearBack','farBack']) {
      const m = marks[key], u = x+facing*root[key+'X'], v = y+root[key+'Y']
      close(m.x,u*c-v*s)
      close(m.y,u*s+v*c)
      close(m.z,z+root[key+'Z'])
      close(m.u,width/2 + scale*(m.x-pan+7))
      close(m.v,height/2 - scale*(m.y-panY-focus))
      close(m.drawU,m.u+pivot.du)
      close(m.drawV,m.v+pivot.dv)
      close(desk.project(m.x,m.y,m.z).u,m.u)
    }
    check(marks.near.z > z && marks.far.z < z, 'Boot lanes')
    poses++
  }

  // Make a plain backdrop with empty strips. Blend the independently decoded
  // drawing over that RGB result, then compare the complete output buffer.
  function compare(o, background) {
    const m = desk.draw(o)
    validate(o,m)
    const {action,frame,facing,pivot} = m
    const img = raw[action], got = pixels(view), {width,height,tilt=0} = o
    const a = tilt*Math.PI/180, c = Math.cos(a), s = Math.sin(a), q = pivot.cell
    for (let v=0; v<height; v++) for (let u=0; u<width; u++) {
      const dx = u+.5-width/2, dy = v+.5-height/2
      let x = Math.floor((width/2 + dx*c - dy*s)/q - pivot.left)
      const y = Math.floor((height/2 + dx*s + dy*c)/q - pivot.top)
      if (facing<0) x = 47-x
      const k = 4*(v*width+u), j = 4*(y*1152+frame*48+x)
      const alpha = x<0 || x>=48 || y<0 || y>=48 ? 0 : img[j+3]
      for (let n=0; n<3; n++) {
        const b = background[k+n]
        const want = alpha ? Math.round((img[j+n]*alpha + b*(255-alpha))/255) : b
        if (got[k+n] !== want) throw Error([action,frame,facing,u,v,n,got[k+n],want].join(' '))
      }
      if (got[k+3] !== 255) throw Error('Transparent output')
      compared++
    }
  }

  for (const background of ['native','cells']) {
    const params = {...base,background}
    blank.draw(params)
    const back = pixels(room)
    if (background==='cells') {
      for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
        if (y>=124 && y<138) continue
        for (let i=0; i<3; i++) {
          check(back[(y*w+x)*4+i] === back[((y&~1)*w+(x&~1))*4+i], 'Art grid')
        }
      }
    }
    for (const action of ['Run','Rest']) for (const facing of [-1,1]) {
      for (let i=0; i<24; i++) compare({...params,action,facing,phase:i/24},back)
    }
    for (const tilt of [-12,12]) for (const snap of [false,true]) {
      const p = {...params, width:463,height:261,action:'Run', phase:7/24, facing:tilt/12,
        x:-45.5,y:.38,z:1.25,pan:-38.24,panY:7,focus:45,table:-8.12,tilt,snap,nudgeX:.13,nudgeY:-.16}
      blank.draw(p)
      compare(p,pixels(room))
    }
  }

  // The ruler has a continuous projection even when the painted scenery snaps.
  let inlays = 0
  for (const tilt of [-12,0,12]) for (const background of ['native','cells']) {
    const table = -5.3125, scale = 2.25
    const a = tilt*Math.PI/180, c = Math.cos(a), s = Math.sin(a)
    blank.draw({...base,background,tilt,table,width:960,height:540})
    const field = pixels(room)
    for (let n=-3; n<=3; n++) {
      const d = blank.diamond(n)
      close(d.x,(table+n*54)*c+7.32*s)
      close(d.y,(table+n*54)*s-7.32*c)
      close(d.z,68)
      close(d.u,480+scale*(d.x+7))
      close(d.v,270+scale*(47-d.y))
      const k = (Math.floor(d.v)*960+Math.floor(d.u))*4
      check(field[k]===255 && field[k+1]===239 && field[k+2]===189,'Diamond center')
      const next = blank.diamond(n+1)
      close(Math.hypot(d.u-next.u,d.v-next.v),scale*54)
      inlays++
    }
  }

  // Whole-scene periods. Scenery repeats every 576 mm, rulings every 54.
  // One 1,728 mm camera move should reproduce the same assembled view.
  for (const background of ['native','cells']) {
    const o = {...base,background,x:8.5,pan:2.75,shadows:true}
    const m = desk.draw(o), still = pixels(view)
    const depth = desk.draw({...o,z:15})
    close(depth.origin.z-m.origin.z,15)
    check(equal(pixels(view),still),'Profile depth')
    for (const jump of [1728,-1728]) {
      desk.draw({...o,x:o.x+jump,pan:o.pan+jump})
      check(equal(pixels(view),still),'Horizontal wrap')
    }
  }

  // Pinning the hips at the opening position is initially hidden by rounding.
  const shifts = []
  for (const nudge of [0,6,7]) {
    const changed = []
    for (let i=0; i<24; i++) {
      const o = {...base,action:'Rest',phase:i/24,nudgeX:nudge/32}
      const clean = desk.draw(o), ref = pixels(view)
      const x = frames.Rest[0].jointX - frames.Rest[i].jointX
      const y = frames.Rest[0].jointY - frames.Rest[i].jointY
      const m = desk.draw({...o,x,y})
      if (!equal(ref,pixels(view))) {
        changed.push(i)
        close(m.pivot.left-clean.pivot.left,1)
        close(m.pivot.top,clean.pivot.top)
      }
      if (nudge===0) {
        const row = []
        for (let j=0; j<48; j++) if (raw.Rest[4*(41*1152+48*i+j)+3]>=128) row.push(j)
        check(row.join() === '23,24,25,26,27,28,29,30,31','Rest sole coverage')
      }
    }
    check(changed.join() === (nudge===7 ? '14,15,16' : ''),'Hip nudge')
    shifts.push(changed.length)
  }

  // Each idle exposure lasts four ticks. Compare full rendered returns,
  // every held drawing, action re-entry and the closing sample at eight seconds.
  const idle = {...base,width:160,height:90,shadows:true,background:'cells',action:'Rest'}
  const held = []
  for (let t=0; t<=480; t++) {
    if (t===282) desk.draw({...idle,action:'Run',phase:.375,table:11,tilt:10})
    const m = desk.draw({...idle,phase:t/96})
    const i = Math.floor(t/4)%24
    close(m.frame,i)
    close(m.near.x,7.37,1e-6)
    close(m.far.x,-1.13,1e-6)
    close(m.origin.x,0)
    if (!held[i]) held[i] = pixels(view)
    else check(equal(pixels(view),held[i]),'Rest sample ' + t)
  }
  check(held.every((p,i) => !held.slice(i+1).some(q => equal(p,q))),'Rest identity')
  const origins = scenes.map(s => desk.draw({...idle,...s.draw}).origin)

  // A carrier moves independently of the actor. Reflect X alone on a left run.
  let stances = 0, maxMm = 0
  for (const tilt of [12,-12]) for (const facing of [1,-1]) {
    const a = tilt*Math.PI/180
    for (let t=0; t<120; t++) {
      const table = -t/4, x = table+facing*2.25*t
      const pose = {...idle,action:'Run',phase:t/24,x,tilt,table,facing,snap:false,
        pan:x*Math.cos(a), panY:x*Math.sin(a)}
      const m = desk.draw(pose)
      validate(pose,m)
      close(m.origin.u,82.625)
      close(m.origin.v,62.625)
      const i = t%24
      if (i<=8 || i>=12 && i<=20) {
        const boot = i<=8 ? m.near : m.far
        const at = facing*(54*Math.floor(t/24) + (i<=8 ? 9 : 36))
        const goal = desk.board(at,0,boot.z)
        maxMm = Math.max(maxMm,Math.hypot(boot.x-goal.x,boot.y-goal.y))
        stances++
      }
    }
  }
  check(maxMm<.00001,'Run contact')
  const turn = (facing,i) => desk.draw({...base,facing,phase:i/24}).near
  const right = turn(1,3), same = turn(-1,3), remapped = turn(-1,5)
  close(same.x-right.x,-4.5,.00001)
  close(remapped.x,right.x,.00001)
  close(remapped.z,right.z)

  // A color diagnostic at five stops in a level run. Sample head-height
  // source cells and the immediately adjacent clear cells in the final frame.
  function luminance(data,k) {
    const decode = byte => {
      const v = byte/255
      return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4
    }
    return .2126*decode(data[k])+.7152*decode(data[k+1])+.0722*decode(data[k+2])
  }
  const colors = []
  for (const background of ['native','cells']) for (const shadows of [false,true]) {
    let bright = 0, surround = 0, count = 0, outside = 0
    const alpha = (i,j) => raw.Run[(1152*j+i)*4+3]
    for (const x of [-108,-54,0,54,108]) {
      const p = desk.draw({...base,background,x,shadows}).pivot
      const field = pixels(view)
      for (let i=1; i<47; i++) for (let j=6; j<=19; j++) {
        const k = ((p.top+j)*2*w + (p.left+i)*2)*4
        const y = (luminance(field,k)+luminance(field,k+4)+
          luminance(field,k+4*w)+luminance(field,k+4*w+4))/4
        if (alpha(i,j)>=192) {
          bright += y
          count++
        }
        if (alpha(i,j)===0 && Math.max(alpha(i-1,j),alpha(i+1,j),alpha(i,j-1),alpha(i,j+1))>=48) {
          surround += y
          outside++
        }
      }
    }
    colors.push([background,shadows,+(bright/count).toFixed(3),+(surround/outside).toFixed(3)])
  }

  const ms = []
  if (time) for (const follow of [false,true]) {
    const samples = []
    for (let i=0; i<90; i++) {
      const x = (i-45)*2.25, start = performance.now()
      desk.draw({width:960,height:540,zoom:wide,x,pan:follow?x:0,phase:i/24,background:'cells'})
      if (i>=10) samples.push(performance.now()-start)
    }
    samples.sort((a,b) => a-b)
    ms.push([follow ? 'follow' : 'fixed',samples[40],samples[75]])
  }
  desk.dispose()
  blank.dispose()
  let stopped = false
  try { desk.draw() } catch { stopped = true }
  check(stopped,'Dispose')
  return {poses,compared,inlays,shifts,idleSamples:481,stances,maxMm,colors,ms,origins}
}
