// Compare in memory by default. --record replaces only the small numeric records.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { run, views } from './replay.mjs'

const here = new URL('./',import.meta.url), root = new URL('../../../',here)
const read = url => readFileSync(url,'utf8').replaceAll('\r\n','\n')
const digest = text => createHash('sha256').update(text).digest('hex')
const mode = process.argv[2] || '--check'
assert.ok(['--check','--record'].includes(mode) && process.argv.length<=3)
const {motion,art} = run()
const bundle = await build({
  absWorkingDir:fileURLToPath(root),
  stdin:{contents:`
    export { createRoom as overhead } from './web/spool/flat/room.mjs'
    export { createRoom as oblique } from './web/spool/volume/room.mjs'
    export { REVISION as revision } from 'three'
  `,resolveDir:fileURLToPath(root)},
  bundle:true,write:false,format:'iife',globalName:'rooms',minify:true,metafile:true
})

// Run inside one offline page. Keep the reference and adjacent pictures
// needed for each comparison. Only counts and verification data leave the page.
function observe({view,ref,routes}) {
  const width = 288, height = 216
  const canvas = document.querySelector('canvas')
  canvas.width = width
  canvas.height = height
  const room = rooms[view](canvas), flat = view==='overhead'
  const ctx = canvas.getContext(flat?'2d':'webgl2')
  const raw = new Uint8Array(width*height*4)
  let draws = 0, primary = 0
  const seats = new Set(), result = [], controls = []
  function picture(sample,shadows=true) {
    const {pose,pointer} = sample
    const {x,z,h} = pose
    room.draw({x,z,h,width,height,yaw:0,marked:true,cast:shadows,contact:shadows})
    draws++
    const at = flat ? {u:width/2+1.8*x,v:height/2+1.8*(z+6)} : room.project(x,h+26,z+6)
    if (Math.hypot(at.u-pointer.u,at.v-pointer.v)>1e-6) throw Error('Grip projection mismatch')
    if (h===0) {
      if (!flat && !room.pick(pointer.u,pointer.v)) throw Error('Missed seated mesh')
      seats.add(Math.round(x))
    }
    let image
    if (flat) image = ctx.getImageData(0,0,width,height).data
    else {
      ctx.readPixels(0,0,width,height,ctx.RGBA,ctx.UNSIGNED_BYTE,raw)
      if (ctx.getError()!==ctx.NO_ERROR) throw Error('WebGL read failed')
      image = new Uint8Array(raw.length)
      for (let y=0; y<height; y++) {
        const i = (height-1-y)*width*4
        image.set(raw.subarray(i,i+4*width),y*width*4)
      }
    }
    for (let k=3; k<image.length; k+=4) if (image[k]!==255) throw Error('Expected opaque board')
    return {image,pointer}
  }

  function changes(a,b) {
    const n = Array(12).fill(0)
    const d2 = (x,y,p) => (x-p.u)**2+(y-p.v)**2
    for (let k=0; k<a.image.length; k+=4) {
      const diff = Math.max(Math.abs(a.image[k]-b.image[k]),Math.abs(a.image[k+1]-b.image[k+1]),
        Math.abs(a.image[k+2]-b.image[k+2]))
      if (diff===0) continue
      const i = k/4, x = i%width+.5, y = Math.floor(i/width)+.5
      const center = d2(x,y,a.pointer)>576 && d2(x,y,b.pointer)>576
      const left = d2(x+6,y,a.pointer)>576 && d2(x+6,y,b.pointer)>576
      for (let t=0; t<4; t++) if (diff>=[1,4,12,32][t]) {
        n[t]++
        if (center) n[4+t]++
        if (left) n[8+t]++
      }
    }
    return n
  }

  function control(label,a,b,same=false) {
    const n = changes(a,b)
    if (same && n[0]) throw Error('Repeated pose changed in '+label)
    controls.push([view,label,...n])
  }
  const seat = picture(ref[42]), edge = picture(ref[37])
  picture(ref[-42])
  picture(ref[48])
  {
    const lit = [seat,picture(ref.h3),picture(ref.h12)]
    const bare = [ref[42],ref.h3,ref.h12].map(f=>picture(f,false))
    const levels = [0,3,12]
    for (const [i,j] of [[0,1],[1,2],[0,2]]) {
      const key = levels[i]+'-'+levels[j]
      control('lit'+key,lit[i],lit[j])
      control('bare'+key,bare[i],bare[j])
    }
    for (const i of [0,1,2]) control('shadows'+levels[i],lit[i],bare[i])
  }
  control('repeat42',seat,picture(ref[42]),true)
  control('repeat37',edge,picture(ref[37]),true)
  const clips = {pause:[10,21],away:[21,32],slow:[17,25],correct:[10,24],fast:[5,6]}
  for (const [method,paths] of Object.entries(routes)) {
    let fork
    for (const [path,[lo,hi]] of Object.entries(clips)) {
      let prev
      if (path==='away') {
        prev = picture(paths.away[20])
        control('prefix'+method,fork,prev,true)
      }
      for (let t=lo; t<=hi; t++) {
        const shot = picture(paths[path][t])
        primary++
        if (path==='pause' && t===20) fork = shot
        if (prev) result.push([view,method,path,'step',t,...changes(prev,shot)])
        if ((path==='pause'||path==='correct') && t>=12 && t<=20) {
          const now = path==='pause' ? seat : edge
          result.push([view,method,path,'place',t,...changes(shot,now)])
        }
        prev = shot
      }
    }
  }
  room.dispose()
  return {result,controls,info:{view,draws,primary,seats:[...seats].sort((a,b)=>a-b)},three:rooms.revision}
}

const columns = ['all','center','left'].flatMap(s=>[1,4,12,32].map(t=>s+t))
const counts = [['view','method','path','kind','tick',...columns]]
const controls = [['view','control',...columns]]
const browser = await chromium.launch({args:['--use-angle=swiftshader','--disable-accelerated-2d-canvas',
  '--disable-background-networking','--disable-component-update']})
const meta = {chromium:browser.version(),views:[],sources:{},files:{}}
try {
  const page = await browser.newPage({viewport:{width:320,height:568},deviceScaleFactor:1,offline:true})
  const issues = []
  page.on('pageerror',err => issues.push(err.message))
  page.on('request',req => issues.push(req.url()))
  page.on('console',msg => { if (msg.type()==='error') issues.push(msg.text()) })
  await page.setContent('<style>body{margin:0}canvas{display:block;margin:auto}</style>')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for (const view of views) {
    await page.evaluate(() => { document.body.innerHTML = '<canvas></canvas>' })
    const {result,controls:extra,info,three} = await page.evaluate(observe,{view,...art[view]})
    assert.equal(info.primary,200)
    assert.equal(info.draws,215)
    for (const q of [-42,37,40,42,48]) assert.ok(info.seats.includes(q))
    meta.views.push(info)
    meta.three = three
    counts.push(...result)
    controls.push(...extra)
    console.log(view,info.primary,'replay frames and',info.draws-info.primary,'checks')
  }
  assert.deepEqual(issues,[])
} finally {
  await browser.close()
}

const sources = Object.keys(bundle.metafile.inputs).filter(s => s.startsWith('web/spool/'))
for (const f of ['before.md','capture.mjs','replay.mjs']) sources.push('studies/spool/settle/'+f)
sources.push('studies/spool/pin/bench.mjs','studies/spool/pin/pin.mjs')
for (const name of sources.sort()) meta.sources[name] = digest(read(new URL(name,root)))
const tsv = rows => rows.map(row=>row.join('\t')).join('\n')+'\n'
const files = {'motion.tsv':motion,'pixels.tsv':tsv(counts),'controls.tsv':tsv(controls)}
for (const [name,body] of Object.entries(files)) meta.files[name] = digest(body)
files['capture.json'] = JSON.stringify(meta,null,2)+'\n'
for (const [name,body] of Object.entries(files)) {
  const url = new URL(name,here)
  if (mode==='--record') writeFileSync(url,body)
  else assert.equal(digest(read(url)),digest(body),'Changed capture in '+name)
  console.log(mode==='--record' ? 'Wrote' : 'Matched',name)
}
