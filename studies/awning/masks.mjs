/** A separate, single-sample ID pass. Requires esbuild, Playwright, and a WebGL 2 browser. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium, firefox, webkit } from 'playwright'

const engine = process.env.BROWSER || 'chromium'
const dir = fileURLToPath(new URL('../../', import.meta.url))
const wider = process.argv.includes('--extended')
const picture = process.argv.includes('--illustrate')
assert(!picture || (!wider && engine === 'chromium'))
const target = new URL(wider ? 'borders.tsv' : 'masks.tsv', import.meta.url)
const save = process.argv.includes('--write')
const view = process.argv.includes('--compare')
assert(!save || (!view && engine === 'chromium'))
const program = `
import {seascape} from './web/sky/coast.mjs'
import {shoot} from './web/sky/rig.mjs'
import scenes from './studies/presets/sky.json'
import svg from './web/sky/sails.svg'
import sky from './web/sky/sunrise.webp'
async function load(src){
 const a=new Image()
 a.src=src
 await a.decode()
 return a
}
window.ready=(async()=>{
 const [image,paper]=await Promise.all([load(sky),load(svg)])
 const atlas=document.createElement('canvas')
 atlas.width=1536;atlas.height=1024
 atlas.getContext('2d').drawImage(paper,0,0)
 const stage=document.querySelector('canvas')
 const scene=seascape(stage,image,atlas,{inspect:${!picture}})
 if(!scene)throw Error('WebGL 2 unavailable')
 window.pair=()=>{
   const out=document.createElement('canvas')
   out.width=1928;out.height=540
   const ctx=out.getContext('2d')
   ctx.fillStyle='#232340'
   ctx.fillRect(0,0,1928,540)
   const {photo}=shoot(scenes[1],'1001','blend')
   for(const long of [true,false]){
    scene.canopy(long)
    scene.draw(photo,1)
    ctx.drawImage(stage,long?0:968,0)
   }
   return out.toDataURL('image/webp',.95)
 }
 window.probe=([f,b,edit])=>{
  const word=b.toString(2).padStart(4,'0')
  const {photo,result}=shoot(scenes[f],word,edit)
  if(stage.width===2880)return scene.extended(photo,f).map(([whole,middle],id)=>[f,word,edit,id,+(id===result.target),whole,middle])
  const {alone,bodies,long,short}=scene.masks(photo,f)
  return alone.map((area,id)=>[f,word,edit,id,+(id===result.target),area,bodies[id],long[id],short[id]])
 }
})()`
const { outputFiles } = await build({
  stdin: { contents: program, loader: 'js', resolveDir: dir },
  bundle: true,
  write: false,
  loader: { '.frag': 'text', '.svg': 'dataurl', '.webp': 'dataurl' },
  format: 'iife',
  target: 'es2022',
})
const opts =
  engine === 'chromium'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : {}
const browser = await { chromium, firefox, webkit }[engine].launch(opts)
const rows = wider
  ? [['flight', 'word', 'camera', 'id', 'chosen', 'whole', 'middle']]
  : [['flight', 'word', 'camera', 'id', 'chosen', 'alone', 'bodies', 'long', 'short']]
try {
  console.log(engine, browser.version())
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error(e))
  await page.setContent(
    wider
      ? '<canvas width="2880" height="1620"></canvas>'
      : '<canvas width="960" height="540"></canvas>',
  )
  await page.addScriptTag({ content: outputFiles[0].text })
  await page.evaluate(() => window.ready)
  if (picture) {
    const uri = await page.evaluate(() => window.pair())
    assert(uri.startsWith('data:image/webp;base64,'))
    writeFileSync(new URL('canopy.webp', import.meta.url), Buffer.from(uri.split(',')[1], 'base64'), {
      flag: 'wx',
    })
  } else
    for (let f = 0; f < 3; f++) {
      for (let b = 0; b < 16; b++)
        for (const edit of ['blend', 'reserve']) {
          const sample = await page.evaluate((config) => window.probe(config), [f, b, edit])
          if (b === 0)
            assert.deepEqual(
              await page.evaluate((config) => window.probe(config), [f, b, edit]),
              sample,
            )
          assert.equal(sample.length, 4)
          for (const r of sample) {
            const [alone, bodies, long, short] = r.slice(5)
            assert(r.slice(5).every((n) => Number.isInteger(n) && n >= 0 && n <= 960 * 540))
            assert(alone >= bodies && (wider || (bodies >= short && short >= long)), r.join(' '))
            rows.push(r)
          }
        }
    }
} finally {
  await browser.close()
}
if (picture) process.exit(0)
const tsv = rows.map((r) => r.join('\t')).join('\n') + '\n'
if (save) writeFileSync(target, tsv, { flag: 'wx' })
else if (!view)
  assert.equal(
    readFileSync(target, 'utf8').replace(/\r\n/g, '\n') === tsv,
    true,
    'Owner pixels differ. Use --compare for a difference report.',
  )
else {
  const recorded = readFileSync(target, 'utf8')
    .trim()
    .split('\n')
    .map((r) => r.split('\t'))
  assert.equal(recorded.length, rows.length)
  let count = 0,
    peak = 0,
    cross = 0
  for (let i = 1; i < rows.length; i++) {
    const a = recorded[i],
      b = rows[i]
    assert.deepEqual(a.slice(0, 5), b.slice(0, 5).map(String))
    for (let k = 5; k < b.length; k++) {
      const d = Math.abs(Number(a[k]) - b[k])
      count += +(d !== 0)
      peak = Math.max(peak, d)
      if (k >= 6) cross += +(2 * a[k] < a[5] !== 2 * b[k] < b[5])
    }
  }
  console.log('Changed counts', count, 'max absolute difference', peak, 'half-area transitions', cross)
}
console.log('Photos', (rows.length - 1) / 4, 'paired body samples', rows.length - 1)
if (!wider)
  for (const [k, label] of [
    [6, 'bodies'],
    [7, 'long'],
    [8, 'short'],
  ]) {
    const valid = rows.slice(1).filter((r) => r[5] > 0 && r[4])
    const worst = valid.sort((a, b) => a[k] / a[5] - b[k] / b[5])[0]
    console.log(
      label,
      'worst chosen',
      worst,
      'retained',
      worst[k] / worst[5],
      'below half',
      valid.filter((r) => 2 * r[k] < r[5]).length,
    )
  }
