/** Exercise actual IndexedDB transactions on a private, temporary browser origin. */
import { openBrowser, engine } from './engines.mjs'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
const origin = 'https://checkpoint.test/'
const module = await readFile(
  process.argv[2]
    ? resolve(process.argv[2], 'scripts/checkpoint.mjs')
    : new URL('../skills/realism-lab/scripts/checkpoint.mjs', import.meta.url),
)
const browser = await openBrowser()
try {
  const ctx = await browser.newContext()
  const errors = []
  await ctx.route('**/*', (r) => {
    const u = r.request().url()
    if (u === origin)
      return r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Save test</title>' })
    if (u === origin + 'module.js') return r.fulfill({ contentType: 'text/javascript', body: module })
    return r.abort()
  })
  async function load(page) {
    if (!page) {
      page = await ctx.newPage()
      page.on('pageerror', (err) => errors.push(err.message))
      await page.goto(origin)
    } else await page.reload()
    await page.evaluate(async () => {
      const { indexedCell, openJournal } = await import('./module.js')
      const cell = indexedCell('slot-test', 'first')
      window.cell = cell
      window.openProfile = (slot = cell) =>
        openJournal(slot, (s) => Number.isInteger(s.ply) && s.ply >= 0)
      window.run = await window.openProfile()
    })
    return page
  }
  const [first, second] = await Promise.all([load(), load()])
  const put = (p, n) => p.evaluate((v) => window.run.put({ ply: v }), n)
  const read = (p) => p.evaluate(() => [run.status, run.generation, run.snapshot()?.ply])
  assert.deepEqual(await read(first), ['empty', 0, undefined])
  // Two writers read the same revision, then compete on independent database connections.
  for (let i = 1; i <= 8; i++) {
    const results = await Promise.all([put(first, i), put(second, 100 + i)])
    const n = results[0] === 'saved' ? i : 100 + i
    assert.deepEqual(results.sort(), ['conflict', 'saved'])
    await Promise.all([load(first), load(second)])
    for (const p of [first, second]) assert.deepEqual(await read(p), ['ready', i, n])
  }
  const events = await first.evaluate(async () => {
    const seq = await Promise.all(Array.from({ length: 12 }, (_, i) => run.put({ ply: i })))
    const old = await cell.read()
    const malformed = JSON.stringify({ ...JSON.parse(old), head: '{' })
    if (!(await cell.swap(old, malformed))) throw Error('delete latest payload')
    return seq
  })
  assert(events.every((k) => k === 'saved'))
  await load(first)
  assert.deepEqual(await read(first), ['recovered', 20, 10])
  assert.equal(await put(first, 77), 'recovered')
  assert(await first.evaluate(() => run.acceptPrevious()))
  assert.equal(await put(first, 77), 'saved')
  assert.equal(await put(second, 78), 'conflict')
  await load(second)
  assert.deepEqual(await read(second), ['ready', 21, 77])
  const denied = await first.evaluate(async () => {
    const { indexedCell } = await import('./module.js')
    let name
    try {
      await window.openProfile(
        indexedCell('test', 'a', {
          open() {
            throw new DOMException('not available', 'SecurityError')
          },
        }),
      )
    } catch (e) {
      name = e.name
    }
    const other = await openProfile(indexedCell('slot-test', 'second'))
    await other.put({ ply: 123 })
    return [name, other.status, other.generation, run.snapshot().ply]
  })
  assert.deepEqual(denied, ['SecurityError', 'ready', 1, 77])
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'IndexedDB, eight competing writers per tab, reload, two slots, damaged head and recovery passed',
  )
} finally {
  await browser.close()
}
