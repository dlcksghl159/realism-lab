// Serve only the isolated Godot web export with a fixed simulation step.
import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

export async function fixture(file, run, options = {}) {
  const assets = new Map()
  for (const name of await readdir(file('web/'))) {
    if (!/^cross[.a-z]+$/.test(name)) continue
    const data = await readFile(file('web/' + name))
    assets.set(
      '/' + name,
      name === 'cross.html'
        ? data.toString('utf8').replace('"args":[]', '"args":["--fixed-fps","60"]')
        : data,
    )
  }
  const types = {
    '.js': 'text/javascript',
    '.html': 'text/html',
    '.wasm': 'application/wasm',
    '.png': 'image/png',
  }
  const server = createServer((req, res) => {
    if (req.url === '/favicon.ico') return res.writeHead(204).end()
    if (!assets.has(req.url)) return res.writeHead(404).end()
    res.setHeader('Content-Type', types[extname(req.url)] || 'application/octet-stream')
    res.end(assets.get(req.url))
  })
  let browser
  try {
    await new Promise((done) => server.listen(0, '127.0.0.1', done))
    browser = await chromium.launch({
      channel: 'chromium',
      args: process.env.LAB_GPU ? ['--enable-gpu', '--use-angle=d3d11'] : [],
    })
    const page = await browser.newPage(options)
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (m) => {
      if (m.type() === 'error' || /SCRIPT ERROR|SHADER ERROR|^ERROR:/.test(m.text())) {
        if (errors.length < 4) console.error(m.text().slice(0, 420))
        errors.push(m.text().slice(0, 350))
      }
      if (/^(CUE |END |VISUAL READY)/.test(m.text())) console.log(m.text())
    })
    await run(page, 'http://127.0.0.1:' + server.address().port + '/cross.html')
    assert.deepEqual(errors.slice(0, 5), [])
  } finally {
    if (browser) await browser.close()
    server.close()
  }
}
