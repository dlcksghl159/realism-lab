/** Bake the relief separately. A normal build needs no browser. */
import { build } from 'esbuild'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const out = new URL('../docs/pick/', import.meta.url)
const src = new URL('pick/', import.meta.url)
const check = process.argv.includes('--check')
const paint = process.argv.includes('--paint')
assert(!(paint && check))
if (!check) await mkdir(out, { recursive: true })
const bytes = async (name, data) => {
  const url = new URL(name, out)
  if (check) assert(Buffer.from(data).equals(await readFile(url)), name)
  else await writeFile(url, data)
  console.log(name, Buffer.byteLength(data))
}
if (paint) {
  const { chromium } = await import('playwright')
  const b = await chromium.launch({ channel: 'chromium' })
  try {
    const p = await b.newPage()
    const s = await readFile(new URL('terrain.js', src), 'utf8')
    const data = await p.evaluate(async (source) => {
      const { paintIsland } = await import(
        URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
      )
      const canvas = document.createElement('canvas')
      canvas.width = 1440
      canvas.height = 1080
      paintIsland(canvas.getContext('2d'), 4)
      return canvas.toDataURL('image/webp', 0.925)
    }, s)
    assert.ok(data.startsWith('data:image/webp;'))
    await bytes('islands.webp', Buffer.from(data.split(',')[1], 'base64'))
  } finally {
    await b.close()
  }
} else {
  const img = await readFile(new URL('islands.webp', out))
  assert.equal(img.subarray(8, 12).toString(), 'WEBP')
  const { records } = JSON.parse(
    await readFile(new URL('../studies/choice/transfer.json', import.meta.url)),
  )
  const ids = ['direct', 'centre-16', 'lead8-16']
  const data = Object.fromEntries(
    Object.entries(records).map(([name, r]) => [
      name,
      ids.map((id) => {
        const { right, wrong, miss, trigger, blank } = r.counts[id]
        return { right, wrong, miss, trigger, blank }
      }),
    ]),
  )
  const app = await build({
    entryPoints: [fileURLToPath(new URL('index.js', src))],
    write: false,
    format: 'esm',
    target: 'es2022',
    bundle: true,
    minify: true,
    legalComments: 'none',
    banner: { js: '/*! Realism Lab | MIT */' },
    define: { TRANSFER: JSON.stringify(data) },
  })
  for (const name of ['index.html', 'pick.css']) await bytes(name, await readFile(new URL(name, src)))
  await bytes('pick.js', app.outputFiles[0].contents)
}
