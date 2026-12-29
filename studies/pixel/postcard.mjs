import { build } from 'esbuild'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { writeFile, mkdir } from 'node:fs/promises'
const source = `
import {district} from './web/pixel/district.js'
import {newRun,advance,firstDraft} from './web/pixel/route.mjs'
import {paper} from './web/pixel/paint.js'
const render=district()
window.postcard=(steps,zoom,width)=>{
 const s=newRun()
 for(let j=0;j<steps;j++)advance(s,firstDraft(s))
 const canvas=paper(zoom*width,180*zoom)
 render(canvas,s,zoom)
 return zoom===1?canvas.toDataURL('image/webp',.93):canvas.toDataURL()
}
`
const src = await build({
  stdin: { contents: source, resolveDir: fileURLToPath(new URL('../../', import.meta.url)) },
  write: false,
  bundle: true,
  target: 'es2022',
})
const b = await chromium.launch()
try {
  const page = await b.newPage()
  await page.addScriptTag({ content: src.outputFiles[0].text })
  const out = new URL('../../docs/', import.meta.url)
  await mkdir(new URL('media/line/', out), { recursive: true })
  for (const [file, frame, z, w] of [
    ['pixel/postcard.png', 2140, 4, 320],
    ['media/line/pixel.webp', 2140, 1, 320],
  ]) {
    const url = await page.evaluate((v) => window.postcard(...v), [frame, z, w])
    await writeFile(new URL(file, out), Buffer.from(url.split(',')[1], 'base64'))
  }
} finally {
  await b.close()
}
