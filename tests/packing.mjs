/** Read each full sheet through the browser's image and canvas decoders. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openBrowser, engine } from './engines.mjs'
const base = new URL('media/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const expected = ['png', 'webp'].flatMap((name) => {
  const text = readFileSync(new URL('../studies/packing/' + name + '.tsv', import.meta.url), 'utf8')
  return text
    .trimEnd()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [key, w, h, hash] = line.split('\t')
      return { key, w: +w, h: +h, hash }
    })
})
assert.equal(expected.length, 70)
const browser = await openBrowser({ channel: 'chromium' })
const page = await browser.newPage()
const failures = []
let pixels = 0
try {
  await page.goto(new URL('../live/THREE-LICENSE.txt', base).href)
  for (const { key, w, h, hash } of expected) {
    const got = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const c = document.createElement('canvas')
      const w = (c.width = img.naturalWidth),
        h = (c.height = img.naturalHeight)
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0)
      const rgba = ctx.getImageData(0, 0, w, h).data
      const data = new Uint8Array(w * h * 3)
      let j = 0
      for (let i = 0; i < rgba.length; i += 4) {
        if (rgba[i + 3] !== 255) throw Error('Unexpected alpha')
        data[j++] = rgba[i]
        data[j++] = rgba[i + 1]
        data[j++] = rgba[i + 2]
      }
      const digest = await crypto.subtle.digest('SHA-256', data)
      c.width = c.height = 1
      const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
      return { w, h, hash }
    }, new URL(key, base).href)
    if (w !== got.w || h !== got.h || hash !== got.hash) failures.push({ key, got })
    pixels += w * h
  }
  console.log(engine, expected.length, 'sheets', pixels, 'pixels', failures.length, 'differences')
  assert.deepEqual(failures.slice(0, 4), [])
} finally {
  await browser.close()
}
