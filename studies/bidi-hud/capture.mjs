// Full browser remeasurement. Default is read-only and compares exact bytes.
// For a different host use --trial to print comparisons without replacing data.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { labelLines } from '../../skills/realism-lab/scripts/reading.mjs'
import { raster, cut } from './png.mjs'

const option = process.argv[2] || ''
assert.ok(['', '--trial', '--write'].includes(option) && process.argv.length <= 3)
const file = (name) => new URL(name, import.meta.url)
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
const hex = (text) => Buffer.from(text, 'utf8').toString('hex')
const line = (fields) => fields.join('\t') + '\n'
const modes = ['raw', 'sender', 'auto', 'ltr', 'sign', 'queue']
const cardFields = 'paragraph text_hex selection_hex lines unresolved bounds caller mark dash number clock'
const dockFields = 'text_hex geometry parts pointed clicked match'
const columns = (tag) => dockFields.split(' ').map((k) => tag + '_' + k).join(' ')
const header = (keys) => line(keys.split(' '))
let records = header('browser case method dock tile ' + cardFields)
let movement = header('browser step view method ' + cardFields + ' ' + columns('m') + ' ' + columns('n'))
let versions = header('browser version records steps tiles records_sha256 steps_sha256 tiles_sha256 clocks faces clocks_sha256 faces_sha256')
let clocks = header('browser lang digits seconds style tile text_hex selection_hex lines unresolved bounds space span minute punct second')
const atlas = [], faces = []

async function probe(page) {
  for (const src of ['measure.js', 'observe.js'])
    await page.addScriptTag({ path: fileURLToPath(file(src)) })
}
function measured(r) {
  assert.equal(r.width, 320)
  assert.equal(r.height, 48)
  return [
    r.direction, hex(r.logical), hex(r.selection), labelLines(r.rects), r.unresolved,
    r.bounds, r.who, r.mark, r.dash, r.num, r.clock,
  ]
}

function library() {
  const tiles = []
  const unique = new Map()
  const insert = (tile) => {
    const key = digest(tile)
    if (!unique.has(key)) {
      unique.set(key, tiles.length)
      tiles.push(tile)
    }
    const i = unique.get(key)
    assert.ok(tiles[i].equals(tile))
    return i
  }
  return { tiles, insert }
}

async function timeTest(engine, page) {
  const { tiles, insert } = library()
  await page.setViewportSize({ width: 1600, height: 2304 })
  await page.goto(file('clock.html').href)
  await probe(page)
  const list = await page.evaluate(() => Probe.dials())
  assert.equal(list.length, 180)
  const pixels = raster(await page.screenshot({ type: 'png' }), 1600, 2304)
  let body = ''
  const backwards = {}
  for (const [i, row] of list.entries()) {
    assert.equal(row.width, 320)
    assert.equal(row.height, 64)
    const tile = insert(cut(pixels, 1600, i % 5 * 320, Math.floor(i / 5) * 64, 320, 64))
    body += line([
      engine, row.lang, row.alphabet, row.seconds, row.method, tile, hex(row.logical),
      hex(row.selection), labelLines(row.rects), row.unresolved, row.bounds,
      row.space, row.span, row.minute, row.punct, row.second,
    ])
    const key = row.method + '/' + row.alphabet
    if (row.minute[0] > row.second[0]) backwards[key] = (backwards[key] || 0) + 1
  }
  console.log(engine, 'second before minute on screen', backwards)
  return { body, size: tiles.length, all: Buffer.concat(tiles) }
}

async function examine(engine, family) {
  const browser = await family.launch({
    executablePath: process.env['QUAY_' + engine.toUpperCase()],
    args: engine === 'chromium' ? ['--disable-gpu'] : [],
  })
  const { tiles, insert } = library()
  let rows = '', events = ''
  const errors = []
  try {
    const page = await browser.newPage({
      viewport: { width: 1100, height: 1000 }, deviceScaleFactor: 1,
      locale: 'en-US', reducedMotion: 'reduce',
    })
    // Some runners also disable file navigation under their offline switch.
    await page.route(/^https?:/, (route) => route.abort())
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('request', (req) => {
      if (!req.url().startsWith('file:')) errors.push('Unexpected request')
    })
    await page.goto(file('index.html').href)
    await probe(page)
    assert.deepEqual(await page.evaluate(() => [Quay.cases.length, Object.keys(Quay.modes)]), [75, modes])
    await page.evaluate(() => document.fonts.ready.then(() => true))

    // A real point in the page goes through browser hit testing and the
    // dock's own handler. The two calls leave the clock and camera untouched.
    for (let i = 0; i < 12; i++) {
      for (const view of ['map', 'view']) {
        for (const method of modes) {
          const frame = await page.evaluate((args) => Probe.frame(args), [i, view, method])
          const values = [engine, i + 1, view, method, ...measured(frame.row)]
          for (const dock of frame.docks) {
            await page.evaluate(() => {
              const n = document.getElementById('notice')
              n.dataset.hit = n.dataset.match = '-'
            })
            await page.mouse.click(dock.x, dock.y)
            const { hit, match } = await page.evaluate(() => ({ ...document.getElementById('notice').dataset }))
            values.push(hex(dock.text), dock.geometry, dock.centers, dock.hit, hit, match)
          }
          events += line(values)
        }
      }
    }
    await page.setViewportSize({ width: 640, height: 3600 })
    for (const method of modes) {
      const labels = await page.evaluate((m) => Probe.sheet(m), method)
      const screen = raster(await page.screenshot({ type: 'png' }), 640, 3600)
      const slots = { MN: 0, NM: 0, MM: 0, NN: 0, unresolved: 0 }
      let base = 0, extra = 0, motion = 0
      for (let n = 0; n < 75; n++) {
        if (n < 54) {
          const code = labels[2 * n].position + labels[2 * n + 1].position
          slots[code.includes('?') ? 'unresolved' : code]++
        }
        const pair = ['M', 'N'].map((dock, j) => {
          const tile = insert(cut(screen, 640, j * 320, n * 48))
          rows += line([engine, n, method, dock, tile, ...measured(labels[2 * n + j])])
          return tile
        })
        if (pair[0] !== pair[1]) continue
        if (n < 54) base++
        else if (n < 63) extra++
        else motion++
      }
      if (option === '--trial') console.log(engine, method, 'primary pair order', slots)
      console.log(engine, method, 'identical pixel pairs', base, 'base', extra, 'extra', motion, 'route')
    }
    const clock = await timeTest(engine, page)
    assert.deepEqual(errors, [])
    const all = Buffer.concat(tiles)
    versions += line([engine, browser.version(), 900, 144, tiles.length,
      digest(rows), digest(events), digest(all),
      180, clock.size, digest(clock.body), digest(clock.all)])
    records += rows
    movement += events
    atlas.push(all)
    clocks += clock.body
    faces.push(clock.all)
  } finally {
    await browser.close()
  }
}
for (const [name, family] of Object.entries({ chromium, firefox, webkit })) await examine(name, family)
if (option !== '--trial') {
  for (const [name, data] of [
    ['builds.tsv', Buffer.from(versions)], ['cards.tsv.gz', Buffer.from(records)],
    ['approach.tsv.gz', Buffer.from(movement)], ['tiles.rgb.gz', Buffer.concat(atlas)],
    ['clocks.tsv.gz', Buffer.from(clocks)], ['faces.rgb.gz', Buffer.concat(faces)],
  ]) {
    const packed = name.endsWith('.gz')
    if (option === '--write') await writeFile(file(name), packed ? gzipSync(data, { level: 9 }) : data)
    const raw = await readFile(file(name))
    const archive = packed ? gunzipSync(raw) : Buffer.from(raw.toString('utf8').replaceAll('\r\n', '\n'))
    assert.ok(archive.equals(data), name + ' differs. Use --trial for a different browser or font setup.')
  }
  console.log('Verified call layouts, action traces and rendered RGB')
}
