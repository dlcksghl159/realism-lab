/** Simulate a slow request boundary with real IndexedDB in a fresh browser context. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { openBrowser, engine } from './engines.mjs'
const before = process.argv.includes('--before')
const base = new URL('reed/?test', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const gpu = process.env.LAB_GPU === '1'
const b = await openBrowser(
  gpu
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const errors = []
async function hold() {
  const clear = IDBObjectStore.prototype.clear
  window.clearTest = { action: 'off', calls: 0 }
  IDBObjectStore.prototype.clear = function () {
    const req = clear.call(this)
    const t = window.clearTest
    if (this.name === 'shots' && t.action !== 'off') {
      t.calls++
      this.transaction.addEventListener('complete', () => (t.done = 'complete'))
      this.transaction.addEventListener('abort', () => (t.done = 'abort'))
      req.addEventListener('success', () => {
        t.started = true
        const deadline = performance.now() + 15000
        const read = () => {
          if (performance.now() > deadline) {
            t.timedOut = true
            this.transaction.abort()
            return
          }
          if (t.action === 'hold') {
            this.get('missing').addEventListener('success', read)
          } else if (t.action === 'abort') this.transaction.abort()
        }
        read()
      })
    }
    return req
  }
}
const ready = async (p) => {
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => advanceTime(0))
}
const settle = (p) => p.waitForFunction(() => JSON.parse(render_game_to_text()).storage.active === 0)
const click = (p, id) => p.locator('#' + id).click()
const state = (p) => p.evaluate(() => JSON.parse(render_game_to_text()))
async function open(install = hold) {
  const p = await b.newPage({ viewport: { width: 690, height: 470 } })
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 100))
  })
  if (before) {
    for (const [name, type] of [
      ['index.html', 'text/html'],
      ['game.js', 'text/javascript'],
      ['camera.css', 'text/css'],
      ['encode.js', 'text/javascript'],
    ]) {
      const key = new URL(name === 'index.html' ? '?test' : name, base).href
      const body = execFileSync('git', ['show', '3279774:docs/reed/' + name], { maxBuffer: 4e6 })
      await p.route(key, (r) => r.fulfill({ body, contentType: type + '; charset=utf-8' }))
    }
  }
  await p.addInitScript(install)
  await p.goto(base.href)
  await ready(p)
  await click(p, 'snap')
  await settle(p)
  assert.equal((await state(p)).count, 1)
  await click(p, 'album')
  return p
}
const clear = async (p) => {
  await click(p, 'forget')
  assert.match(await p.innerText('#forget'), /Delete all/)
  await click(p, 'forget')
}
async function delayed(action) {
  const p = await open()
  await p.evaluate(() => (clearTest.action = 'hold'))
  await clear(p)
  await p.waitForFunction(() => clearTest.started)
  const middle = await p.evaluate(() => {
    const f = document.querySelector('#forget')
    const q = JSON.parse(render_game_to_text())
    return [q.count, !document.getElementById('recent').hidden, f.hidden, f.disabled, q.storage.active]
  })
  assert.deepEqual(middle, before ? [0, false, true, false, 0] : [1, true, false, true, 1])
  if (!before) {
    assert.match(await p.innerText('#summary'), /Clearing/)
    assert(await p.locator('#preview').getAttribute('src'))
    await p.evaluate(() => document.getElementById('forget').click())
    await p.keyboard.press('Escape')
    await click(p, 'snap')
    assert.equal((await state(p)).storage.serial, 1)
    await click(p, 'album')
    assert.equal(await p.evaluate(() => clearTest.calls), 1)
  }
  await p.evaluate((action) => (clearTest.action = action), action)
  await p.waitForFunction(() => clearTest.done)
  await settle(p)
  const d = await p.evaluate(() => clearTest)
  assert(!d.timedOut)
  assert.equal(d.done, action)
  const next = await state(p)
  assert.equal(next.count, !before && action === 'abort' ? 1 : 0)
  if (!before) {
    if (action === 'abort') {
      assert.match(await p.innerText('#privacy'), /still here/)
      assert(await p.locator('#forget').isEnabled())
      assert(await p.locator('#preview').isVisible())
    } else {
      assert.equal(await p.locator('#preview').getAttribute('src'), null)
      assert.equal(await p.locator('#save').getAttribute('href'), null)
      assert.equal(next.result, null)
    }
  }
  await p.reload()
  await ready(p)
  const restored = await state(p)
  assert.equal(restored.count, action === 'abort' ? 1 : 0)
  console.log(
    engine,
    before ? 'original' : 'revised',
    action,
    'photographs during / after / restored',
    middle[0],
    next.count,
    restored.count,
  )
  if (action === 'abort') {
    await click(p, 'album')
    await clear(p)
    await settle(p)
    if (!before) {
      assert.equal((await state(p)).count, 0)
      await p.reload()
      await ready(p)
      assert.equal((await state(p)).count, 0)
    }
  }
  if (!before) {
    await click(p, 'snap')
    await settle(p)
    assert.equal((await state(p)).count, 1)
    if (action === 'abort') {
      await click(p, 'album')
      await p.evaluate(() => (clearTest.action = 'abort'))
      await clear(p)
      await settle(p)
      assert.equal((await state(p)).count, 1)
      assert.match(await p.innerText('#privacy'), /still here/)
      await p.evaluate(() => (clearTest.action = 'off'))
      await clear(p)
      await settle(p)
      assert.equal((await state(p)).count, 0)
      assert.doesNotMatch(await p.innerText('#privacy'), /still here/)
    }
  }
  await p.close()
}
try {
  await delayed('complete')
  await delayed('abort')
  if (!before) {
    const p = await open(() =>
      Object.defineProperty(window, 'indexedDB', {
        get() {
          throw Error('Denied')
        },
      }),
    )
    assert(!(await state(p)).storage.writable)
    await clear(p)
    await settle(p)
    assert.equal((await state(p)).count, 0)
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
