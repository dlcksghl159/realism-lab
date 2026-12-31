/** Compose the study plate from two batches of 1,200 px stills and the recorded rays.
 * From repository root: node studies/thimble/seam/plate.mjs close102 up102 output.png
 * Chromium, the Playwright dev dependency and system fonts. No network requests. */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const [close, above, out] = process.argv.slice(2)
const input = new URL('./rays.tsv.gz', import.meta.url)
const records = gunzipSync(readFileSync(input)).toString('utf8').trim().split('\n')
const plate = records.slice(1).map((row) => row.split('\t'))
const tones = { H: ['#819da0', 'Hand'], F: ['#a77850', 'Head'], Y: ['#fdca61', 'Thread'] }
const samples = (s) =>
  s
    .split('')
    .map((c) => `<i style="background:${tones[c][0]}"></i>`)
    .join('')

function view(path, k, pitch) {
  const image = readFileSync(join(path, k + '102.png')).toString('base64')
  const line = plate.find(
    ([take, tick, yaw, p]) => k === take && tick === '102' && yaw === '53' && pitch === p,
  )[4]
  const green = line.split('Y').length - 1
  return `<article>
  <img alt="" width="768" height="432" src="data:image/png;base64,${image}">
  <div><b>${k}</b>${pitch}°<em></em>${samples(line.slice(0, 6))}<span></span>${samples(line.slice(6))}
  <strong>${green}<small> / 12</small></strong></div></article>`
}

const html = `<!doctype html><meta charset="utf-8"><title>The upper crossing</title>
<style>
 *{box-sizing:border-box}
 body{margin:0;background:#142b2d;color:#fcf2dc;font-family:'Segoe UI',Arial,sans-serif;font-size:27px}
 main{display:inline-block;padding:36px 42px 38px}
 header,footer,div{display:flex;align-items:center}
 h1{font-family:Georgia,serif;font-size:48px;font-weight:400;letter-spacing:-1px;margin:0;line-height:1.2}
 section{display:grid;grid-template-columns:768px 768px;column-gap:20px;row-gap:15px;margin:30px 0}
 header span,footer{color:#d4ded9}
 img{display:block}
 article{background:#1d383a}
 div{padding:13px 25px 16px;height:75px;color:#c9d6cf}
 b,strong{color:#ffe0a1;font-weight:600;font-variant-numeric:tabular-nums;font-size:32px}
 b{margin-right:23px}
 strong{width:124px;text-align:right}
 small{color:#c9d6cf;font-weight:400;font-size:25px}
 em{flex:1}
 i{display:inline-block;height:22px;width:25px;border-radius:4px;margin:0 3px}
 div span{width:13px}
 footer i{margin-left:24px;margin-right:10px}
 </style>
 <main><header><h1>What covers the stitch?</h1><em></em>
 <span>Thimble &nbsp; / &nbsp; 4.25 seconds &nbsp; / &nbsp; frame 102</span></header>
 <section>${view(close, 'A', '9')}${view(close, 'B', '9')}${view(above, 'A', '70')}${view(above, 'B', '70')}</section>
 <footer>First surface on each of twelve rays<em></em>${['H', 'F', 'Y'].map((x) => samples(x) + tones[x][1]).join('')}</footer></main>`
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage({ viewport: { width: 1640, height: 1320 } })
  await page.setContent(html)
  const plate = page.locator('main')
  await page.evaluate(async () => Promise.all([...document.images].map((i) => i.decode())))
  console.log(await plate.boundingBox())
  writeFileSync(out, await plate.screenshot(), { flag: 'wx' })
} finally {
  await browser.close()
}
