// WebGL 2 replay. Nothing is written unless --record is explicit.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync, inflateSync } from 'node:zlib'
import { chromium } from 'playwright'
import { build, version } from 'esbuild'
import { REVISION } from 'three'
import { cases, colors } from './cases.mjs'
import { region, rig } from '../../../web/glass/lens.mjs'

const base = new URL('.', import.meta.url)
const file = name => new URL(name, base)
const source = async name => (await readFile(file(name), 'utf8')).replaceAll('\r\n', '\n')
const args = process.argv.slice(2)
for (const arg of args) assert(['--record','--probe','--development','--rows'].includes(arg), arg)
const short = args.includes('--probe') || args.includes('--development')
const archive = args.includes('--record')
assert(!(short && archive), 'only the whole matrix may be recorded')
const rendererInputs = [
  ...['motion.mjs','lens.mjs','render.mjs','mill.mjs','cart.mjs','house.mjs','garden.mjs',
    'surface.vert','surface.frag','grade.frag'].map(name => '../../../web/glass/' + name),
  '../../citrus/specimen.mjs', '../../../skills/realism-lab/scripts/rolling.mjs',
]
const input = [...rendererInputs, 'plan.md', 'cases.mjs', 'pass.mjs', 'measure.mjs']
const threeRoot = new URL('../', import.meta.resolve('three'))
const threeInputs = ['build/three.core.js', 'build/three.module.js', 'examples/jsm/geometries/RoundedBoxGeometry.js']
const threeFile = name => new URL(name, threeRoot)
async function signatures() {
  const hash = async path => createHash('sha256').update(await source(path)).digest('hex')
  const hashes = {}, threeHashes = {}
  for (const name of input) hashes[name] = await hash(name)
  for (const name of threeInputs) threeHashes[name] = await hash(threeFile(name))
  return {hashes, threeHashes}
}
const snapshot = await signatures()
const bundle = await build({
  absWorkingDir: fileURLToPath(base), metafile: true,
  entryPoints: [fileURLToPath(file('pass.mjs'))], bundle: true, write: false, format: 'iife', globalName: 'Ink',
  loader: {'.vert': 'text', '.frag': 'text'},
  plugins: [{
    name: 'expose-rig',
    setup(b) {
      b.onLoad({filter: /[\\/]glass[\\/]render\.mjs$/}, async ({path}) => {
        const text = await readFile(path, 'utf8')
        const key = /return\s*\{\s*render\s*,\s*dispose\s*,\s*hdr\s*\}/
        assert.match(text, key, 'renderer interface changed')
        return {contents: text.replace(key, 'return { render, dispose, hdr, scene, camera, renderer, signs, film, set }')}
      })
    },
  }],
})

// Reject missing or stale source declarations before launching a browser.
// The instrumented pass is a fourth local study file and the browser entry.
const graph = Object.entries(bundle.metafile.inputs)
const declared = [...rendererInputs.map(file), file('pass.mjs'), ...threeInputs.map(threeFile)]
assert.deepEqual(graph.map(([name]) => resolve(fileURLToPath(base), name)).sort(),
  declared.map(path => fileURLToPath(path)).sort(), 'verify the complete renderer source list')
for (const [name, entry] of graph) {
  assert(!entry.imports.some(i => i.external), 'untracked external import in ' + name)
}

const N = 96, area = N*N
const zip = raw => deflateSync(raw, {level: 9}).toString('base64')

function summarize(f, item) {
  const {id, left, top} = item
  assert.equal(id, f.id)
  const rigAt = rig({...f, view: 'lens'}, f.t)
  const {blocked, cropped, full} = region(rigAt, f.side)
  const center = region(rigAt, f.side, 0)
  const row = {...f, narrow: +f.narrow, left, top, center: +center.full,
    clear: +!blocked, fits: +!cropped, full: +full}
  const raw = Buffer.from(item.data, 'base64')
  assert.equal(raw.length, 3*area)
  // Out-of-frame coverage from the padded tile, then genuine in-frame
  // coverage with and without depth occluders at matching coordinates.
  for (const [tag, bit] of [['s', 1], ['g', 2], ['t', 4]]) {
    let out = 0, frame = 0, seen = 0, xor = 0
    for (let i = 0; i < area; i++) {
      const u = i%N, v = Math.floor(i/N)
      const inside = u + left >= 0 && u + left < f.w && v + top >= 0 && v + top < f.h
      const p = !!(raw[i] & bit), a = !!(raw[i + area] & bit), b = !!(raw[i + 2*area] & bit)
      if (p || a || b) assert(Math.min(u, v, N-1-u, N-1-v) > 0, 'mask reached tile edge')
      if (b) assert(a, 'visible point outside isolated mask')
      if (!inside) {
        assert(!a && !b)
        out += +p
      } else xor += +(p !== a)
      frame += +a
      seen += +b
    }
    row[tag + 'Out'] = out
    row[tag + 'Frame'] = frame
    row[tag + 'Seen'] = seen
    row[tag + 'Xor'] = xor
  }
  assert(row.sFrame + row.sOut > 0)
  return [row, zip(raw)]
}

function compare(row, reading) {
  const {id, samples, data, left, top} = reading
  assert.deepEqual([id, left, top], [row.id, row.left, row.top])
  const out = {id, samples}
  const raw = Buffer.from(data, 'base64')
  assert.equal(raw.length, 2*area)
  for (const [j, tag] of ['pen','order'].entries()) {
    const diff = raw.subarray(j*area, (j + 1)*area)
    out[tag + 'Max'] = Math.max(...diff)
    for (const limit of [1, 8, 32]) out[tag + limit] = diff.reduce((n, x) => n + +(x >= limit), 0)
  }
  return [out, zip(raw)]
}

function table(rows) {
  const head = Object.keys(rows[0])
  return [head, ...rows.map(r => head.map(k => r[k]))].map(row => row.join('\t') + '\n').join('')
}

async function trial() {
  const browser = await chromium.launch({headless: true, args: [
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--disable-background-networking', '--disable-extensions',
  ]})
  try {
    const page = await browser.newPage()
    await page.route('**/*', route => route.abort())
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    await page.addScriptTag({content: bundle.outputFiles[0].text})
    const info = await page.evaluate(() => {
      window.lab = Ink.open()
      return window.lab.info
    })
    assert.equal(info.samples, 0)
    assert(info.bits >= 16)
    const meta = {
      node: process.version, three: REVISION, chromium: browser.version(),
      playwright: createRequire(import.meta.url)('playwright/package.json').version,
      esbuild: version, backend: 'ANGLE SwiftShader requested', ...info,
    }
    console.log(meta)
    const dev = cases()
    const fixtures = args.includes('--probe') ?
      dev.filter(f => f.h === 180 && (f.t === -.78 || f.group === 'repeat' && !f.dx && !f.dy)) :
      short ? dev : [...dev, ...cases(true)]
    const rows = [], rgb = [], blocks = []
    for (const f of fixtures) {
      const result = await page.evaluate(f => window.lab.mask(f), f)
      const [row, bytes] = summarize(f, result)
      rows.push(row)
      blocks.push({id: row.id, pass: 'id', bytes})
    }
    if (args.includes('--rows')) console.log(table(rows))
    const picked = colors(rows)
    for (const samples of [0, 4]) {
      if (samples > info.maxSamples) continue
      for (const row of picked) {
        if (samples && row.side) continue
        const result = await page.evaluate(([f, n]) => window.lab.color(f, n), [row, samples])
        const [line, bytes] = compare(row, result)
        rgb.push(line)
        blocks.push({id: row.id, pass: 'rgb' + samples, bytes})
      }
    }
    assert.deepEqual(errors, [])
    if (args.includes('--rows')) console.log(table(rgb))
    console.log({idRows: rows.length, rgbRows: rgb.length,
      glyphEmpty: rows.filter(r => !r.gFrame && r.full).length,
      tileXor: rows.reduce((n, r) => n + r.sXor + r.gXor + r.tXor, 0)})
    return {meta, rows, rgb, blocks}
  } finally {
    await browser.close()
  }
}

const result = await trial()
assert.deepEqual(snapshot, await signatures(), 'source changed while measuring')
if (!short) {
  const tables = {'masks.tsv': table(result.rows), 'color.tsv': table(result.rgb)}
  if (archive) {
    for (const [name, text] of Object.entries({...tables, 'pixels.tsv': table(result.blocks)})) {
      await writeFile(file(name), text)
    }
    await writeFile(file('run.json'), JSON.stringify({...result.meta, ...snapshot}, null, 2) + '\n')
    console.log('Recorded masks, colors and version information.')
  } else {
    for (const [name, text] of Object.entries(tables)) {
      const saved = (await source(name)).split('\n')
      const fresh = text.split('\n')
      assert.equal(fresh.length, saved.length)
      fresh.forEach((row, i) => assert.equal(row, saved[i], name + ' line ' + (i + 1)))
    }
    const old = (await source('pixels.tsv')).trimEnd().split('\n').slice(1)
    assert.equal(old.length, result.blocks.length)
    for (const [k, {id, pass, bytes}] of result.blocks.entries()) {
      const [name, key, saved] = old[k].split('\t')
      assert.equal(id + '/' + pass, name + '/' + key)
      const data = text => inflateSync(Buffer.from(text, 'base64'), {maxOutputLength: 3*area})
      assert(data(bytes).equals(data(saved)), 'pixel difference at ' + id + '/' + pass)
    }
    console.log('Fresh renders match every recorded mask and RGB delta.')
  }
}
