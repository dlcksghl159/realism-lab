// node studies/spool/paint/capture.mjs             compare in memory
// node studies/spool/paint/capture.mjs --record    replace the saved proof
// A single offline Chromium runs the two original renderers in turn.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { deflateSync, inflateSync } from 'node:zlib'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const directory = new URL('./', import.meta.url)
const root = new URL('../../../', directory)
const read = path => readFileSync(new URL(path, directory))
const spec = JSON.parse(read('poses.json'))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const mode = process.argv[2] || '--compare'
assert(['--compare','--summary','--record'].includes(mode))
const pack = await build({
  absWorkingDir: fileURLToPath(root),
  stdin: {
    contents: `
      export { createRoom as flat } from './web/spool/flat/room.mjs'
      export { createRoom as volume } from './web/spool/volume/room.mjs'
      export { tie } from './web/spool/volume/spindle.mjs'
      export { REVISION as three } from 'three'
    `,
    resolveDir: fileURLToPath(root)
  },
  bundle: true, format: 'iife', globalName: 'rooms', write: false,
  metafile: true, minify: true
})

// Execute inside the isolated page. Copy the full framebuffer immediately
// after each draw and turn WebGL's bottom row into the final row.
async function observe({ spec, camera, view }) {
  const [width, height] = view.board
  const canvas = document.querySelector('canvas')
  canvas.width = width
  canvas.height = height
  const scene = rooms[camera](canvas)
  const flat = camera === 'flat'
  const ctx = canvas.getContext(flat ? '2d' : 'webgl2')
  const scale = Math.min(width / 160, height / 100)
  const x = spec.base.x
  const encode = async bytes => {
    const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))
    const data = new Uint8Array(await new Response(compressed).arrayBuffer())
    let s = ''
    for (let i = 0; i < data.length; i += 8192) {
      s += String.fromCharCode(...data.subarray(i, i + 8192))
    }
    return btoa(s)
  }
  const frame = {}
  const scratch = new Uint8Array(width * height * 4)
  for (const [name, changes] of Object.entries(spec.poses)) {
    const pose = { width, height, ...spec.base, ...changes }
    pose.yaw *= Math.PI / 180
    scene.draw(pose)
    if (flat) frame[name] = ctx.getImageData(0, 0, width, height).data
    else {
      ctx.readPixels(0, 0, width, height, ctx.RGBA, ctx.UNSIGNED_BYTE, scratch)
      if (ctx.getError() !== ctx.NO_ERROR) throw Error('WebGL read failed on ' + name)
      const pixels = new Uint8Array(scratch.length)
      for (let j = 0; j < height; j++) {
        const start = (height - j - 1) * width * 4
        pixels.set(scratch.subarray(start,start + width * 4), j * width * 4)
      }
      frame[name] = pixels
    }
    for (let j = 3; j < frame[name].length; j += 4) {
      if (frame[name][j] !== 255) throw Error('Non-opaque input in ' + name)
    }
  }

  const eye = flat ? { u:width / 2 + x * scale, v:height / 2 } : scene.project(x,26,0)
  // Canvas clips the whole mark to the shoulder circle. Project every
  // triangle corner of the oblique tie for both angles to bound its support.
  let bound = flat ? 10.95 * scale : 0
  if (!flat) {
    const ribbon = rooms.tie()
    const p = ribbon.attributes.position
    for (const angle of [0, spec.poses.turned.yaw * Math.PI / 180]) {
      const c = Math.cos(angle), s = Math.sin(angle)
      for (let i = 0; i < p.count; i++) {
        const dx = p.getX(i) * c + p.getZ(i) * s
        const dz = p.getZ(i) * c - p.getX(i) * s
        if (Math.hypot(dx,p.getY(i)-26,dz) > 11.5) throw Error('Tie exceeds assumed envelope')
        const {u,v} = scene.project(x + dx, p.getY(i), dz)
        bound = Math.max(bound, Math.hypot(u - eye.u, v - eye.v))
      }
    }
    ribbon.dispose()
  }
  scene.dispose()
  const fields = {}
  for (const [key, [a,b]] of Object.entries(spec.pairs)) {
    const left = frame[a], right = frame[b]
    const bytes = new Uint8Array(width * height)
    for (let p = 0; p < bytes.length; p++) {
      const i = 4 * p
      bytes[p] = Math.max(Math.abs(left[i] - right[i]), Math.abs(left[i+1] - right[i+1]),
        Math.abs(left[i+2] - right[i+2]))
    }
    fields[key] = await encode(bytes)
  }
  const art = {}
  if (view.id === 'phone') {
    const [u,v,n] = view.crop
    for (const key of ['seated','split','pinned12','raised12','turned','rim0']) {
      const tile = new Uint8Array(n * n * 4)
      for (let j = 0; j < n; j++) {
        const first = ((j+v) * width + u) * 4
        tile.set(frame[key].subarray(first, first + 4 * n), 4 * n * j)
      }
      art[key] = await encode(tile)
    }
  }
  return { eye: [eye.u,eye.v], bound, fields, art, three: rooms.three,
    viewport:[innerWidth, innerHeight, devicePixelRatio] }
}

// An 8-bit grayscale PNG. Each byte holds the maximum channel change,
// including the one-level differences that the figures omit.
function png(width, height, bytes, rgb = false) {
  assert.equal(bytes.length, (width * (rgb ? 3 : 1) + 1) * height)
  const number = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b }
  const chunk = (tag, payload) => {
    const data = Buffer.concat([Buffer.from(tag), payload])
    let crc = -1
    for (const byte of data) {
      crc ^= byte
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return Buffer.concat([number(payload.length), data, number(~crc)])
  }
  const header = Buffer.concat([number(width), number(height), Buffer.from([8,rgb ? 2 : 0,0,0,0])])
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),
    chunk('IDAT',deflateSync(bytes,{level:9})),chunk('IEND',Buffer.alloc(0))])
}

const keys = Object.keys(spec.pairs)
const pageWidth = 2100
const perRow = n => Math.floor(pageWidth / n)
const block = n => n * Math.ceil(keys.length / perRow(n))
const pageHeight = spec.views.reduce((h,v) => h + block(v.crop[2]) * spec.cameras.length, 0)
const atlas = Buffer.alloc((pageWidth + 1) * pageHeight)
const lines = [['size','camera','pair','any','ge4','ge12','ge32','afterCover12','table12',
  'tableAfterCover12','shiftLeft12','tableShiftLeft12'].join('\t')]
const proof = { sources:{}, runs:[], files:{} }
const artwork = {}
let band = 0

function record(view, camera, result) {
  assert.deepEqual(result.viewport, [...view.viewport,1])
  const { crop:[u,v,n], board:[w,h] } = view
  const decode = text => inflateSync(Buffer.from(text,'base64'))
  const maps = {}
  const info = { size:view.id, camera, eye:result.eye, tieRadius:result.bound,
    firstRow:band, columns:perRow(n), fullSha256:{} }
  proof.three = result.three
  proof.runs.push(info)
  for (const [i, key] of keys.entries()) {
    const bytes = decode(result.fields[key])
    assert.equal(bytes.length, w * h)
    info.fullSha256[key] = sha(bytes)
    const tile = maps[key] = Buffer.alloc(n * n)
    const x = n * (i % perRow(n))
    const y = band + n * Math.floor(i / perRow(n))
    for (let row = 0; row < n; row++) {
      const start = (row + v) * w + u
      bytes.copy(tile, row * n, start, start + n)
      bytes.copy(atlas, (y + row) * (pageWidth + 1) + 1 + x, start, start + n)
      bytes.fill(0, start, start + n)
    }
    assert(!bytes.some(Boolean), 'Change outside tile for ' + key)
  }
  band += block(n)
  const open = new Uint8Array(n*n)
  const shifted = new Uint8Array(n*n)
  const table = new Uint8Array(n*n)
  for (let i = 0; i < n*n; i++) {
    const x = u + i % n + .5 - result.eye[0]
    const y = v + Math.floor(i / n) + .5 - result.eye[1]
    open[i] = x*x + y*y > spec.circleRadius ** 2
    shifted[i] = (x + spec.shiftLeft)**2 + y*y > spec.circleRadius ** 2
    table[i] = !(maps.body0[i] || maps.body3[i] || maps.body12[i])
    if (table[i]) {
      assert.equal(maps.pinnedCast[i], maps.litLift[i], 'Different cast on a clear receiver')
      assert.equal(maps.rimAt0[i], maps.rimLift3[i], 'Different rim against 3 mm')
      assert.equal(maps.rimAt0[i], maps.rimLift12[i], 'Different rim against 12 mm')
      assert.equal(maps.sameCues[i] + maps.sameConflict[i] + maps.bareLift[i], 0)
    }
  }

  const overlays = {}
  for (const [name, field] of Object.entries(maps)) {
    const counts = new Array(9).fill(0)
    const ink = Buffer.alloc(field.length)
    for (let i = 0; i < field.length; i++) {
      const delta = field[i]
      for (const [j, limit] of spec.thresholds.entries()) counts[j] += delta >= limit
      if (delta < 12) continue
      counts[4] += open[i]
      counts[5] += table[i]
      counts[6] += table[i] * open[i]
      counts[7] += shifted[i]
      counts[8] += table[i] * shifted[i]
      if (name === 'markedTurn' || table[i]) ink[i] = 1
    }
    lines.push([view.id,camera,name,...counts].join('\t'))
    if (['rimAt0','pinnedCast','markedTurn'].includes(name)) {
      const k = name === 'markedTurn' ? 2 : 5
      overlays[name] = { before: counts[k], after: counts[k === 2 ? 4 : 6], ink: ink.toString('base64') }
    }
  }
  if (view.id === 'phone') {
    artwork[camera] = { n, radius:spec.circleRadius, x:result.eye[0]-u, y:result.eye[1]-v,
      frames:Object.fromEntries(Object.entries(result.art).map(([k,a]) => [k,decode(a).toString('base64')])),
      overlays }
  }
}

const browser = await chromium.launch({args:['--use-angle=swiftshader','--disable-accelerated-2d-canvas',
  '--disable-background-networking','--disable-component-update']})
proof.chromium = browser.version()
const files = new Map()
const issues = []
try {
  for (const view of spec.views) {
    const [width,height] = view.viewport
    const context = await browser.newContext({offline:true, viewport:{width,height}, deviceScaleFactor:1})
    const page = await context.newPage()
    page.on('request', request => issues.push('Unexpected request ' + request.url()))
    page.on('pageerror', error => issues.push(error.message))
    page.on('console', message => { if (message.type() === 'error') issues.push(message.text()) })
    await page.setContent('<style>body{margin:0} canvas{display:block;margin:auto}</style>')
    await page.addScriptTag({content:pack.outputFiles[0].text})
    for (const camera of spec.cameras) {
      await page.evaluate(() => { document.body.innerHTML = '<canvas></canvas>' })
      const result = await page.evaluate(observe,{spec,view,camera})
      record(view,camera,result)
    }
    if (view.id === 'phone' && mode !== '--summary') {
      const { figures } = await import('./figure.mjs')
      const images = await page.evaluate(figures,artwork)
      for (const [name, image] of Object.entries(images)) {
        const rows = inflateSync(Buffer.from(image.data,'base64'))
        files.set(name,png(image.width,image.height,rows,true))
      }
    }
    await context.close()
  }
  assert.deepEqual(issues,[])
} finally {
  await browser.close()
}

files.set('delta.png',png(pageWidth,pageHeight,atlas))
files.set('counts.tsv',Buffer.from(lines.join('\n')+'\n'))
if (mode === '--summary') {
  console.log(lines.join('\n'))
  console.log('Map bytes',files.get('delta.png').length,proof.runs.map(r=>[r.eye,r.tieRadius]))
} else {
  const inputs = Object.keys(pack.metafile.inputs).filter(p => p.startsWith('web/spool/'))
  for (const path of [...inputs,...['capture.mjs','figure.mjs','poses.json']
    .map(s => 'studies/spool/paint/'+s)].sort()) {
    // LF and CRLF checkouts describe the same source.
    proof.sources[path] = sha(readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n'))
  }
  for (const [name, data] of files) proof.files[name] = sha(data)
  files.set('proof.json',Buffer.from(JSON.stringify(proof,null,2)+'\n'))
  for (const [name, data] of files) {
    if (mode === '--record') writeFileSync(new URL(name,directory),data)
    else {
      const saved = name.endsWith('.png') ? read(name) : read(name).toString().replaceAll('\r\n','\n')
      assert.equal(sha(data),sha(saved),'Capture changed in '+name)
    }
    console.log(mode === '--record' ? 'Wrote' : 'Matched',name,data.length,'bytes')
  }
}
