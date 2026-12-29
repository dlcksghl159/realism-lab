/** Change only the backing rectangle under the game's envelope. */
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { compare } from './edges.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const probe = {
  name: 'stroke',
  setup(ctx) {
    ctx.onLoad({ filter: /[\\/]pixel[\\/]paint\.js$/ }, async ({ path }) => {
      const original = await readFile(path, 'utf8')
      const key = "box(x - 5, y - 4, 11, 8, '#1a1732')"
      assert.equal(original.split(key).length, 2)
      const contents = original.replace(
        key,
        `
        if(shade) ${key}
        else {
          const p=window.strokeWidth
          if (p) box(x - 4 - p, y - 3 - p, 9 + 2*p, 6 + 2*p, '#1a1732')
        }
      `,
      )
      return { contents }
    })
  },
}
const src = `
import {district} from './web/pixel/district.js'
import {paper} from './web/pixel/paint.js'
import {camera,boxes,advance,firstDraft,newRun} from './web/pixel/route.mjs'
import {pixelGrid} from './skills/realism-lab/scripts/pixelgrid.mjs'
const render=district()
window.$name = (width, thickness)=>{
 window.strokeWidth=thickness
 const c=paper(width,180), g=c.getContext('2d')
 const s=newRun()
 const samples=[]
 let example
 while(!s.arrived&&s.tick<3000){
   advance(s,firstDraft(s))
   const goal=s.delivered.indexOf(false)
   if(goal<0 || s.tick%4 !== 0) continue
   const b=boxes[goal]
   const x=pixelGrid(camera(s,width),1).project(b.x)
   if(b.x-s.x<32 || x<8 || x+8>=width) continue
   const y=b.y-38+Math.round(Math.sin(s.tick*.067)*2)
   render(c,s,1)
   const part=g.getImageData(x-8,y-7,17,14).data
   samples.push({goal,t:s.tick,x,y,data:Array.from(part)})
   if(width===320&&s.tick===2140)
      example=c.toDataURL().split(',')[1]
 }
 if(!s.arrived||s.attempts) throw Error('Bad route')
 return {samples,example}
}
`
const browser = await chromium.launch(),
  page = await browser.newPage()
const data = { browser: browser.version(), results: [] }
try {
  for (const demo of [true, false]) {
    const bundle = await build({
      stdin: { contents: src.replace('$name', demo ? 'runTrial' : 'normal'), resolveDir: root },
      write: false,
      bundle: true,
      plugins: demo ? [probe] : [],
      format: 'iife',
    })
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
  }
  for (const width of [224, 320, 428]) {
    const { variants, control } = await page.evaluate(
      (width) => ({
        variants: [0, 1, 2].map((p) => window.runTrial(width, p)),
        control: window.normal(width, 1),
      }),
      width,
    )
    assert.deepEqual(variants[1], control)
    const result = compare(variants.map((t) => t.samples))
    data.results.push({ width, ...result })
    console.log(
      width,
      result.frames,
      result.strokes.map((s) => [s.native, s.half]),
    )
    if (width === 320) {
      for (let i = 0; i < 3; i++) {
        const bytes = Buffer.from(variants[i].example, 'base64')
        if (!process.argv.includes('--measure-only'))
          await writeFile(new URL('./roof-' + i + '.png', import.meta.url), bytes)
        console.log(i, 'example', bytes.length)
      }
      const { x, y } = control.samples.find((s) => s.t === 2140)
      console.log('center', x, y)
    }
  }
  const path = new URL('results.json', import.meta.url)
  if (process.argv.includes('--record')) await writeFile(path, JSON.stringify(data, null, 2) + '\n')
  else if (process.argv.includes('--check')) assert.deepEqual(data, JSON.parse(await readFile(path)))
} finally {
  await browser.close()
}
