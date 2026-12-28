// Capture one real WebGL canvas per display setting. Serve only the test build.
import { createServer } from 'node:http'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = new URL('../../.local/docks/type/', import.meta.url)
const dir = new URL('web/', root)
const target = new URL('raw/', root)
await mkdir(target, { recursive: true })
const assets = new Map()
for (const name of await readdir(dir)) {
  if (/^specimen[.a-z]+$/.test(name)) assets.set('/' + name, await readFile(new URL(name, dir)))
}
const types = {
  '.wasm': 'application/wasm',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
}
const server = createServer((req, res) => {
  if (req.url === '/favicon.ico') return res.writeHead(204).end()
  if (!assets.has(req.url)) return res.writeHead(404).end()
  res.setHeader('Content-Type', types[extname(req.url)] || 'application/octet-stream')
  res.end(assets.get(req.url))
})
const grid = [
  [360, 800],
  [412, 892],
  [768, 1024],
  [900, 1600],
]
const portrait = [...grid, ...grid.map(([x, y]) => [y, x])]
const rows = []
let browser
try {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + '/specimen.html'
  browser = await chromium.launch({
    channel: 'chromium',
    args: process.env.LAB_GPU ? ['--enable-gpu', '--use-angle=d3d11'] : [],
  })
  for (const dpr of [1, 2]) {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, deviceScaleFactor: dpr })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto(url)
    const sizes = dpr === 1 ? [...portrait, [390, 844], [844, 390]] : portrait
    for (const [width, height] of sizes) {
      const name = [width, height, dpr].join('-')
      await page.setViewportSize({ width, height })
      await page
        .waitForFunction(
          ([x, y, d]) => {
            if (!window.typePanel || document.querySelector('#status')) return false
            const p = JSON.parse(window.typePanel)
            return p.backing[0] === x * d && p.backing[1] === y * d
          },
          [width, height, dpr],
          { timeout: 35000 },
        )
        .catch(async (e) => {
          console.error(
            name,
            errors.slice(0, 8),
            await page.evaluate(() => [
              window.typePanel?.slice(0, 190),
              document.querySelector('canvas').width,
            ]),
          )
          throw e
        })
      if (errors.length) throw new Error(errors.slice(0, 5).join('\n'))
      const { '3x': a, '4x': b, ...data } = await page.evaluate(() => JSON.parse(window.typePanel))
      await page.screenshot({ path: fileURLToPath(new URL(name + '.png', target)) })
      for (const [suffix, raw] of [
        ['3x', a],
        ['4x', b],
      ]) {
        await writeFile(new URL(name + '-' + suffix + '.png', target), Buffer.from(raw, 'base64'))
      }
      console.log(name, data.zoom, data.crops[0])
      rows.push({ width, height, dpr, name, ...data })
    }
    await page.close()
  }
  const meta = { chromium: browser.version(), samples: rows }
  await writeFile(new URL('capture.json', target), JSON.stringify(meta, null, 2) + '\n')
} finally {
  if (browser) await browser.close()
  server.close()
}
