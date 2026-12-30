/** See studies/line/save.md. Hold delivery while the game stays interactive.
 * Only a fresh test profile and this game's own IndexedDB slot are used. */
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
const base = new URL('line/?map', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const original = process.argv.includes('--baseline')
const browser = await openBrowser({})
const errors = []
const context = await browser.newContext({
  viewport: { width: 1180, height: 708 },
  reducedMotion: 'reduce',
})
const p = await context.newPage()
const reports = []
const capture = async (name, target = p) => {
  if (process.argv.includes('--pictures'))
    await target.screenshot({ path: '.local/line/save-' + name + '.png' })
}
let choice = 'accept'
p.on('dialog', async (d) => {
  reports.push(d.type())
  await d[choice]()
})
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(9000)
await p.addInitScript(() => {
  // Stop a writer before it opens the database, or hold the successful
  // transaction callback. Actual reads, comparisons and writes still use IDB.
  const pending = []
  let before = 0,
    after = 0,
    skip = 0
  window.gate = {
    hold(n = 1, m = 0, fail = 0) {
      before = n
      after = m
      skip = fail
    },
    count: () => pending.length,
    stage: () => pending.at(0)?.stage,
    resume() {
      pending.shift().run()
    },
  }
  const proto = IDBFactory.prototype
  const open = proto.open
  const name = 'realism-lab-orchard'
  proto.open = function (...args) {
    if (args[0] !== name || (!before && !skip)) return open.apply(this, args)
    const delayed = {}
    const abort = !!skip
    if (abort) skip--
    else before--
    pending.push({
      stage: 'open',
      run: () => {
        if (abort) {
          delayed.error = new Error('Test rejected an open')
          delayed.onerror()
          return
        }
        const request = open.apply(this, args)
        request.onsuccess = () => {
          delayed.result = request.result
          delayed.onsuccess()
        }
        request.onerror = () => {
          delayed.error = request.error
          delayed.onerror()
        }
      },
    })
    return delayed
  }
  const tx = IDBTransaction.prototype
  const done = Object.getOwnPropertyDescriptor(tx, 'oncomplete')
  Object.defineProperty(tx, 'oncomplete', {
    ...done,
    set(fn) {
      if (this.mode !== 'readwrite' || this.db.name !== name || !after)
        return done.set.call(this, fn)
      after--
      done.set.call(this, (...args) =>
        pending.push({ stage: 'completed', run: () => fn.apply(this, args) }),
      )
    },
  })
  window.disk = () =>
    new Promise((resolve, reject) => {
      const request = open.call(indexedDB, name, 1)
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('slots', 'readonly')
        const cell = tx.objectStore('slots').get('campaign')
        tx.onabort = () => reject(tx.error)
        tx.oncomplete = () => {
          db.close()
          if (cell.result === undefined) return resolve(null)
          const packet = JSON.parse(cell.result)
          const head = JSON.parse(packet.head)
          resolve({ job: head.active + 1, generation: packet.generation })
        }
      }
    })
})
const read = () => p.evaluate(() => JSON.parse(render_game_to_text()))
const disk = () => p.evaluate(() => window.disk())
async function load() {
  await p.goto(base.href)
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(() => advanceTime(0))
}
async function select(n) {
  await p.locator('.current').click()
  await p.locator('[data-job="' + (n - 1) + '"]').click()
  assert.equal((await read()).job, n)
}
const hold = (n = 1, m = 0, abort = 0) => p.evaluate((args) => gate.hold(...args), [n, m, abort])
const waitGate = (stage) => p.waitForFunction((value) => gate.stage() === value, stage)
const release = () => p.evaluate(() => gate.resume())
const waitDisk = (n) => p.waitForFunction(async (value) => (await window.disk())?.job === value, n)
async function exercise() {
  await load()
  await select(2)
  await waitDisk(2)
  if (!original) await p.waitForFunction(() => JSON.parse(render_game_to_text()).saving === false)
  await hold()
  await select(6)
  await waitGate('open')
  await p.keyboard.press('a')
  await p.keyboard.press('c')
  await p.keyboard.press('a')
  await p.keyboard.press('h')
  await p.keyboard.press('h')
  await p.keyboard.press('Escape')
  assert.equal((await read()).turns, 0)
  assert.equal((await read()).job, 6)
  assert.deepEqual(await disk(), { job: 2, generation: 1 })
  if (original) {
    assert.equal((await read()).saving, undefined, 'Use the v0.17.0 checkout for --baseline')
    await load()
    const restored = (await read()).job
    assert.equal(restored, 2)
    assert.equal(reports.length, 0)
    console.log(engine, 'old build · selected 6, stored 2, restored', restored)
    return
  }
  // The normal game should keep playing while a write is pending.
  const flag = () =>
    p.evaluate(() => !dispatchEvent(new Event('beforeunload', { cancelable: true })))
  const stage = (code) =>
    p.waitForFunction((v) => document.getElementById('job-state').dataset.state === v, code)
  const pauseForCommit = () =>
    p.waitForFunction(() => JSON.parse(render_game_to_text()).saving === false)
  const message = () => p.locator('#write-note').textContent()
  const status = async (job, lastSaved, saving) => {
    const r = await read()
    assert.deepEqual([r.job, r.lastSaved, r.saving], [job, lastSaved, saving])
    assert.equal(await flag(), saving)
  }
  await status(6, 2, true)
  await stage('busy')
  assert.match(await message(), /Saving/)
  assert.equal(await p.locator('.writing:visible').count(), 1)
  assert.equal(await p.locator('#job-num:visible').count(), 0)
  assert.equal(
    await p
      .locator('.current')
      .getAttribute('aria-label')
      .then((t) => t.startsWith('Job 6 of 12.')),
    true,
  )
  const bounds = () =>
    p.evaluate(() => {
      const box = (selector) => {
        const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect()
        return [x, y, width, height]
      }
      return ['.current', '#job-name', '.identity', '.mast .tools', '#field'].map(box)
    })
  const shape = await bounds()
  await capture('wait', p.locator('.identity'))
  const focus = await p.evaluate(() => document.activeElement.outerHTML.slice(0, 110))
  await release()
  await stage('ok')
  await status(6, 6, false)
  assert.equal(await p.locator('.received:visible').count(), 1)
  assert.match(await message(), /saved/)
  await capture('done', p.locator('.identity'))
  assert.deepEqual(await bounds(), shape)
  assert.equal(await p.evaluate(() => document.activeElement.outerHTML.slice(0, 110)), focus)
  assert.deepEqual(await disk(), { job: 6, generation: 2 })
  await stage('')
  assert.deepEqual(await bounds(), shape)
  assert.equal(
    await p
      .locator('#job-num')
      .innerText()
      .then((s) => s.toLowerCase()),
    'job 06',
  )
  await load()
  await status(6, 6, false)
  console.log(engine, 'selected 6, stored 2 before release, acknowledged 6, restored 6')
  // Hold two different saves at database open and at completion delivery.
  await hold(1, 1)
  await select(3)
  await waitGate('open')
  await select(4)
  await stage('busy')
  await status(4, 6, true)
  await release()
  await waitGate('completed')
  await status(4, 6, true)
  assert.deepEqual(await disk(), { job: 3, generation: 3 })
  await hold(1, 1)
  await release()
  await waitGate('open')
  await status(4, 3, true)
  assert.match(await message(), /Saving/)
  assert.equal(await p.locator('.received:visible').count(), 0)
  await release()
  await waitGate('completed')
  assert.deepEqual(await disk(), { job: 4, generation: 4 })
  await status(4, 3, true)
  await release()
  await stage('ok')
  await status(4, 4, false)
  await load()
  await status(4, 4, false)
  console.log(
    engine,
    'selected 3 then 4, late completion for 3 kept 4 pending through its own acknowledgement',
  )
  await hold(0, 0, 1)
  await select(7)
  await waitGate('open')
  await stage('busy')
  await release()
  await pauseForCommit()
  await status(7, 4, false)
  assert.equal((await read()).issue, 'error')
  assert.equal(await message(), '')
  assert.equal(await p.locator('.received:visible').count(), 0)
  assert.deepEqual(await disk(), { job: 4, generation: 4 })
  await hold()
  await p.locator('#save').click()
  await p.locator('[data-act="retry"]').click()
  await waitGate('open')
  await stage('busy')
  await status(7, 4, true)
  await release()
  await stage('ok')
  await status(7, 7, false)
  assert.equal((await read()).issue, '')
  await load()
  await status(7, 7, false)
  assert.deepEqual(await disk(), { job: 7, generation: 5 })
  assert.deepEqual(reports, [])
  console.log(engine, 'failed 7, kept 4, explicit retry restored 7')
  // Try a real reload in this ephemeral tab. A pending write is still
  // unresolved even on engines which suppress the native confirmation.
  const resume = async (n, base, probe = false) => {
    let asked = false
    if (probe) {
      const before = await p.evaluate(() => performance.timeOrigin)
      choice = 'dismiss'
      try {
        await p.reload({ timeout: 5500 })
      } catch (e) {
        if (!reports.includes('beforeunload')) throw e
      }
      choice = 'accept'
      asked = reports.includes('beforeunload')
      if (asked) {
        assert.equal(await p.evaluate(() => performance.timeOrigin), before)
        assert.equal((await read()).saving, true)
      } else assert.notEqual(await p.evaluate(() => performance.timeOrigin), before)
      console.log(engine, 'reload asked first', asked)
    }
    if (!probe || asked) await p.reload()
    await p.waitForFunction(() => window.render_game_to_text)
    await p.evaluate(() => advanceTime(0))
    const state = await read()
    assert.equal(state.dialog, 'save', JSON.stringify([state.issue, state.job, state.dialog]))
    assert.equal(state.issue, 'draft')
    await status(n, base.job, false)
    assert.deepEqual(await disk(), base)
    assert.equal(await p.locator('[data-act="resume-draft"]:visible').count(), 1)
    assert.equal(await p.locator('[data-act="keep-save"]:visible').count(), 1)
    assert(reports.every((item) => item === 'beforeunload'))
    reports.splice(0)
  }
  const slot = { job: 7, generation: 5 }
  await hold()
  await select(6)
  await waitGate('open')
  await resume(6, slot, true)
  await p.locator('[data-act="keep-save"]').click()
  await status(7, 7, false)
  assert.equal((await read()).issue, '')
  assert.deepEqual(await disk(), slot)
  await p.setViewportSize({ width: 320, height: 550 })
  await hold()
  await select(1)
  await waitGate('open')
  await p.keyboard.press('b')
  await p.keyboard.press('a')
  assert.equal((await read()).turns, 1)
  await resume(1, slot)
  await capture('mobile')
  assert.equal((await read()).turns, 1)
  assert.equal((await read()).moving, null)
  const room = await p.evaluate(() => {
    const drawer = document.getElementById('drawer')
    return [
      document.documentElement.scrollWidth - innerWidth,
      drawer.scrollWidth - drawer.clientWidth,
    ]
  })
  assert(Math.max(...room) <= 1, JSON.stringify(room))
  await p.keyboard.press('Escape')
  assert.equal((await read()).issue, 'draft')
  await p.keyboard.press('z')
  assert.equal((await read()).turns, 0)
  await p.keyboard.press('y')
  assert.equal((await read()).turns, 1)
  assert.deepEqual(await disk(), slot)
  await p.locator('#save').click()
  await p.locator('[data-act="resume-draft"]').click()
  await pauseForCommit()
  await status(1, 1, false)
  assert.equal((await read()).issue, '')
  const committed = { job: 1, generation: 6 }
  assert.deepEqual(await disk(), committed)
  await load()
  assert.equal((await read()).turns, 1)
  assert.equal((await read()).won, true)
  assert.equal((await read()).issue, '')
  assert.deepEqual(await disk(), committed)
  console.log(
    engine,
    'refresh offered unsaved job 6, discard kept 7, recovered a move on job 1 and saved only by choice',
  )
  // Another tab may act after the offer opens. Re-use the original
  // compare-and-swap for the player's answer so it cannot erase that work.
  await hold()
  await select(6)
  await waitGate('open')
  await resume(6, committed)
  const peer = await context.newPage()
  await peer.goto(base.href)
  await peer.waitForFunction(() => window.render_game_to_text)
  await peer.locator('.current').click()
  await peer.locator('[data-job="1"]').click()
  await peer.waitForFunction(() => {
    const s = JSON.parse(render_game_to_text())
    return s.lastSaved === 2 && !s.saving
  })
  await peer.close()
  const other = { job: 2, generation: 7 }
  assert.deepEqual(await disk(), other)
  await p.locator('[data-act="resume-draft"]').click()
  await pauseForCommit()
  assert.equal((await read()).issue, 'conflict')
  assert.deepEqual(await disk(), other)
  await load()
  await status(2, 2, false)
  assert.deepEqual(await disk(), other)
  console.log(engine, 'a newer board in another tab survived acceptance of a stale draft')
}
try {
  await exercise()
  assert.deepEqual(errors, [])
} finally {
  await context.close()
  await browser.close()
}
