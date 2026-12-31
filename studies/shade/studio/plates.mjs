import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { paintedPaper } from '../../../web/shade/petals.mjs'
import { meridian, taper, cylinders } from '../../../web/shade/profile.mjs'

const dir = resolve(process.argv[2] || '.local/shade')
const width = Number(process.argv[3] || 4096)
if (![1024, 2048, 3072, 4096].includes(width)) throw Error('Choose a width of 1024, 2048, 3072 or 4096')
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chromium' })
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: paintedPaper.toString() })
  const data = await page.evaluate((n) => paintedPaper(n).toDataURL('image/png'), width)
  const img = Buffer.from(data.split(',')[1], 'base64')
  await writeFile(resolve(dir, 'paper.png'), img)
  console.log('Mulberry paper', width, width / 2, img.length)
} finally {
  await browser.close()
}
const profiles = {}
for (const [name, shape] of Object.entries({ cylinders, taper })) {
  for (const method of ['chord', 'scale', 'pleat']) {
    const key = `${name}-${method}`
    profiles[key] = Array.from({ length: 61 }, (_, i) => meridian(i, method, shape))
  }
}
await writeFile(resolve(dir, 'rings.json'), JSON.stringify(profiles) + '\n')
console.log('Saved 366 profile sections.')
