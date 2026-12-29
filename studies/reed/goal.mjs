import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { writeFileSync } from 'node:fs'
import { openBrowser, engine } from '../../tests/engines.mjs'
const base = new URL('reed/?test', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const args = process.argv.slice(2)
const before = args.includes('--before')
const width = Number(args.find((s) => s.startsWith('--width='))?.slice(8) || 962)
const height = Number(args.find((s) => s.startsWith('--height='))?.slice(9) || 660)
const file = args.find((s) => s.endsWith('.csv'))
const b = await openBrowser(
  args.includes('--d3d11')
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const keys = ['portrait', 'flight', 'landing', 'splash']
const titles = ['Portrait', 'In flight', 'Touchdown', 'Waterline']
const marks = [100, 7580, 9741, 7927]
const permutations = (arr) =>
  arr.length ? arr.flatMap((n) => permutations(arr.filter((m) => m !== n)).map((t) => [n, ...t])) : [[]]
const errors = [],
  rows = []
try {
  const p = await b.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  if (before) {
    for (const [path, type] of [
      ['index.html', 'text/html'],
      ['game.js', 'text/javascript'],
      ['camera.css', 'text/css'],
      ['encode.js', 'text/javascript'],
    ]) {
      const url = new URL(path === 'index.html' ? '?test' : path, base)
      const body = execFileSync('git', ['show', 'c9f4ef5:docs/reed/' + path], { maxBuffer: 4e6 })
      await p.route(url.href, (r) => r.fulfill({ body, contentType: type + '; charset=utf-8' }))
    }
  }
  await p.goto(base.href)
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => document.fonts.ready)
  await p.keyboard.press('p')
  const measure = async ({ n, time, next, heading }) => {
    const get = (id) => document.getElementById(id)
    const click = (id) => get(id).click()
    const read = () => JSON.parse(render_game_to_text())
    const visible = (id) => {
      const r = get(id).getBoundingClientRect()
      return (
        r.height > 0 &&
        r.width > 0 &&
        r.left >= -0.5 &&
        r.top >= -0.5 &&
        r.bottom <= innerHeight + 0.5 &&
        r.right <= innerWidth + 0.5
      )
    }
    const inspect = (ms) => {
      const state = read()
      const talk = visible('feedback') ? get('feedback').innerText.replace(/\s+/g, ' ').trim() : ''
      return {
        ms,
        goal: state.goal || 'free',
        count: state.count,
        ack: +Boolean(talk),
        name: +(visible('assignment') && get('assignment').textContent === heading),
        rule: +(visible('brief') && !!get('brief').innerText),
        hint: +(visible('hint') && !!get('hint').innerText),
        pending: state.pending,
      }
    }
    if (!read().still) throw Error('Expected frozen test scene')
    click('home')
    get('position').value = time
    get('position').dispatchEvent(new Event('input'))
    advanceTime(0)
    if (n === 3) {
      click('find')
      advanceTime(0)
    }
    click('snap')
    while (read().storage.active) await new Promise((r) => setTimeout(r, 3))
    const shot = read().result
    const points = []
    for (const dt of [0, 1000, 1350, 1]) {
      advanceTime(dt)
      points.push(inspect([0, 1000, 2350, 2351][points.length]))
    }
    // Duplicate the final exposure to test clearing while a receipt is showing.
    let stale = null
    if (next === 'free') {
      click('snap')
      while (read().storage.active) await new Promise((r) => setTimeout(r, 3))
      click('album')
      click('forget')
      click('forget')
      while (read().storage.active) await new Promise((r) => setTimeout(r, 3))
      get('book').close()
      advanceTime(0)
      stale = {
        seen: +(visible('feedback') && !!get('feedback').innerText),
        goal: read().goal,
        count: read().count,
      }
      advanceTime(3000)
    }
    return { shot: shot?.key, reason: shot?.headline, points, stale }
  }
  let cleared = 0,
    receipts = 0
  for (const order of permutations([0, 1, 2, 3])) {
    const found = new Set()
    for (const n of order) {
      found.add(n)
      const target = keys.findIndex((_, i) => !found.has(i))
      const next = keys[target] || 'free',
        heading = titles[target] || 'Free study'
      const { shot, reason, points, stale } = await p.evaluate(measure, {
        n,
        time: marks[n],
        next,
        heading,
      })
      assert.equal(shot, keys[n], [width, height, order.join(''), n, reason].join(' '))
      if (stale) {
        assert.equal(stale.count, 0)
        assert.equal(stale.goal, 'portrait')
        cleared++
        receipts += stale.seen
      }
      for (const k of points) {
        assert.equal(k.goal, next)
        assert.equal(k.pending, 0)
        rows.push({
          order: 'p' + order.join(''),
          shot,
          ...k,
          stale: k.ms === 2351 && stale ? stale.seen : '',
        })
      }
    }
  }
  console.log(
    before ? 'Original' : 'Revision',
    engine,
    width,
    height,
    'stale after clear',
    receipts,
    '/',
    cleared,
  )
  for (const ms of [0, 1000, 2350, 2351]) {
    const data = rows.filter((r) => r.ms === ms)
    const sum = (prop) => data.reduce((a, b) => a + b[prop], 0)
    console.log(
      ms,
      'ms',
      data.length,
      'shots, goal',
      sum('name'),
      'rule',
      sum('rule'),
      'notice',
      sum('ack'),
      'hint',
      sum('hint'),
    )
  }
  assert.equal(rows.length, 384)
  assert.equal(receipts, before ? 24 : 0)
  for (const r of rows) {
    assert.equal(r.ack, Number(r.ms <= 2350))
    assert.equal(r.name, Number(!before || r.ms > 2350))
    assert.equal(r.rule, r.name)
    if (!before && r.ack) assert.equal(r.hint, 0)
  }
  assert.deepEqual(errors, [])
  if (file)
    writeFileSync(
      file,
      [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]
        .map((row) => row.join(','))
        .join('\n') + '\n',
    )
} finally {
  await b.close()
}
