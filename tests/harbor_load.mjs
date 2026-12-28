/** Exercise the shipping download code with isolated, deliberately short streams. */
import { strict as assert } from 'node:assert'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { engine } from './engines.mjs'
import { launch, setup, timed } from './harbor_driver.mjs'

const get = (name) => readFile(new URL('../docs/harbor/' + name, import.meta.url))
const source = await get('launch.js')
const html = await get('index.html')
const css = await get('launch.css')
const digest = (data) => createHash('sha256').update(data).digest('hex')
const bytes = (seed, n) => Buffer.concat([Buffer.from(seed), Buffer.alloc(n, 65)])
const raw = { 'far.wasm': bytes([0, 97, 115, 109], 8192), 'far.pck': bytes('GDPC', 16384) }
const pack = { 'far.js': { hash: 'fixture' } }
const zip = {}
for (const [name, buf] of Object.entries(raw)) {
  zip[name] = gzipSync(buf)
  pack[name] = {
    path: name + '.gz',
    size: zip[name].length,
    unpacked: buf.length,
    raw: digest(buf),
    hash: digest(zip[name]),
  }
}
// Only the engine entry points are stubs. The real engine runs in harbor.mjs.
const shim = `
  class Engine {
    static getMissingFeatures(){ return [] }
    constructor(config){this.config=config}
    async init(){this.wasm = await (await window.farwaterModule()).arrayBuffer()}
    async preloadFile(data,path){this.pack = data;this.path=path}
    async start(){
      window.testRun = [this.wasm.byteLength,this.pack.byteLength,this.path]
      this.config.onPrint("VISUAL READY")
    }
  }
`
const browser = await launch()
const small = 17
const errors = []
async function trial(kind, ok, expected) {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 } })
  const requests = []
  const engineFetch = []
  const logs = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'warning') logs.push(e.text())
  })
  if (kind === 'idle')
    await page.addInitScript(() => {
      // Exercise the same inactivity deadline without a 20 s wait.
      const schedule = setTimeout.bind(window)
      window.setTimeout = (fn, ms, ...args) => schedule(fn, ms === 20000 ? 750 : ms, ...args)
    })
  let held
  const block = new Promise((resolve) => {
    held = resolve
  })
  await page.route('**/*', async (route) => {
    const req = route.request()
    const name = new URL(req.url()).pathname.slice(1)
    const reply = (body, contentType, status = 200, headers = {}) =>
      route.fulfill({ body, contentType, status, headers })
    const binary = (body, status, headers) => reply(body, 'application/octet-stream', status, headers)
    if (!name) return reply(html, 'text/html')
    if (name === 'launch.css') return reply(css, 'text/css')
    if (name === 'launch.js') return reply(source, 'text/javascript')
    if (name === 'bundle.json') return route.fulfill({ json: { pack } })
    if (name === 'far.js') return reply(shim, 'text/javascript')
    if (name === 'far.wasm.gz') {
      engineFetch.push(req.headers().range)
      return binary(kind === 'expanded' ? raw['far.wasm'] : zip['far.wasm'])
    }
    if (name !== 'far.pck.gz') return route.fulfill({ status: 204 })
    const data = zip['far.pck']
    requests.push(req.headers().range || 'full')
    if (requests.length === 1) {
      switch (kind) {
        case 'expanded':
          return binary(raw['far.pck'])
        case 'decoded-cut':
          return binary(raw['far.pck'].subarray(0, small))
        case 'tiny':
          return binary(data.subarray(0, 1))
        case 'wrong': {
          const changed = Buffer.from(raw['far.pck'])
          changed[53] = 0
          return binary(changed)
        }
        case 'idle':
          await block
          return
        case 'missing':
        case 'temporary':
          return binary(Buffer.from('not available'), 503)
        default:
          return binary(data.subarray(0, small))
      }
    }
    if (kind === 'missing') return binary(Buffer.alloc(0), 503)
    if (kind === 'range' || kind === 'bad-range') {
      const begin = kind === 'range' ? small : small - 1
      return binary(data.subarray(begin), 206, {
        'Content-Range': 'bytes ' + begin + '-' + (data.length - 1) + '/' + data.length,
      })
    }
    return binary(data)
  })
  try {
    await page.goto('http://127.0.0.1:4178/')
    assert.equal(requests.length + engineFetch.length, 0)
    await page.locator('#start').click()
    await page.waitForFunction(() => ['error', 'in-game'].includes(document.body.className), null, {
      timeout: 12000,
    })
    assert.deepEqual(engineFetch, [undefined], kind)
    assert.deepEqual(requests, expected, kind)
    const state = await page.evaluate(() => [
      document.body.className,
      window.testRun,
      document.getElementById('bar').value,
    ])
    assert.equal(state[0], ok ? 'in-game' : 'error', kind + ' ' + logs.join(' '))
    if (ok) {
      assert.deepEqual(state[1], [8196, 16388, 'far.pck'])
      assert.equal(state[2], 1)
    } else {
      assert(!state[1])
      assert.equal(await page.locator('#start span').innerText(), 'Reload')
      assert.equal(await page.locator('#start').isEnabled(), true)
    }
  } finally {
    held()
    await page.close()
  }
}
async function interruptedCourse() {
  const t = await setup(browser)
  const data = await get('far.pck.gz')
  const offset = 3500117
  const ranges = []
  let downloads = 0
  t.page.on('request', (r) => {
    if (r.url().includes('far.wasm.gz')) downloads++
  })
  await t.page.route('**/far.pck.gz*', async (route) => {
    const range = route.request().headers().range
    ranges.push(range)
    const headers = range
      ? { 'Content-Range': 'bytes ' + offset + '-' + (data.length - 1) + '/' + data.length }
      : {}
    await route.fulfill({
      status: range ? 206 : 200,
      body: range ? data.subarray(offset) : data.subarray(0, offset),
      contentType: 'application/gzip',
      headers,
    })
  })
  try {
    await t.open()
    assert.deepEqual(ranges, [undefined, 'bytes=' + offset + '-'])
    assert.equal(downloads, 1)
    await timed(t)
    const state = await t.step(108)
    assert.equal(state.stage, 3)
    assert.equal(state.falls, 0)
    assert.equal(state.jumps, 3)
    console.log(engine, 'Reached the beacon after resuming at byte', offset)
  } finally {
    await t.close()
  }
}
try {
  for (const [name, ok, second] of [
    ['range', true, 'bytes=17-'],
    ['ignored', true, 'bytes=17-'],
    ['bad-range', false, 'bytes=17-'],
    ['expanded', true],
    ['decoded-cut', true, 'full'],
    ['tiny', true, 'full'],
    ['wrong', false],
    ['temporary', true, 'full'],
    ['missing', false, 'full'],
    ['idle', true, 'full'],
  ])
    await trial(name, ok, second ? ['full', second] : ['full'])
  assert.deepEqual(errors, [])
  if (process.argv.includes('--course')) await interruptedCourse()
  console.log(engine, '10 transfer cases passed. Each requested the engine once.')
} finally {
  await browser.close()
}
