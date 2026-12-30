/** Independently intersect projected intervals and check every little bar, in both copies. */
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
const original = new URL('../studies/apparent-hit/index.html', import.meta.url)
const web = new URL('arcade/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const built = new URL('../docs/arcade/index.html', import.meta.url)
assert.equal(await readFile(original, 'utf8'), await readFile(built, 'utf8'))
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
const outcomes = []
const inspect = async (url) => {
  const p = await browser.newPage({ viewport: { width: 1288, height: 880 } })
  const $ = (s) => p.locator(s)
  const click = (id) => $('#' + id).click()
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(8500)
  await p.goto(url + '#ko')
  const requests = []
  p.on('request', (r) => {
    if (!r.url().startsWith('data:')) requests.push(r.url())
  })
  const ends = () =>
    p.locator('[data-result]').evaluateAll((list) => list.map((n) => n.dataset.result === 'point'))
  const tally = () => p.locator('dd').evaluateAll((list) => list.map((n) => Number(n.textContent)))
  assert.equal(await $('#lang').inputValue(), 'ko')
  assert.deepEqual(await tally(), [160, 160, 104])
  assert.deepEqual(await ends(), [false, true])
  await click('b')
  assert.deepEqual(await ends(), [true, false])
  await click('tie')
  assert.deepEqual(await ends(), [true, true])
  assert.deepEqual(await tally(), [164, 160, 52])
  await $('#ms').press('ArrowLeft')
  assert.deepEqual(await ends(), [false, true])
  await click('zoom')
  assert.deepEqual(await ends(), [false, true])
  assert.equal(await $('#zoom').getAttribute('aria-pressed'), 'true')
  await $('#lang').selectOption('fr')
  assert.equal(await $('#ms').inputValue(), '-41')
  assert.match(await $('#test .edge span').innerText(), /0,2 px/)
  await $('#depth').selectOption('0')
  assert.deepEqual(await tally(), [188, 188, 0])
  await click('lock')
  assert.deepEqual(await tally(), [0, 0, 0])
  await click('reverse')
  await click('b')
  assert.deepEqual(await ends(), [true, false])
  assert.equal(await $('#zoom').getAttribute('aria-pressed'), 'true')
  const measured = await p.evaluate(() => {
    const $ = (id) => document.getElementById(id)
    const input = (key) => $(key).dispatchEvent(new Event('input', { bubbles: true }))
    const rect = (x, depth, time, side) => {
      const eye = side * (32 + 0.8 * time)
      const left = (400 * (x - 8 - eye)) / (400 - depth) + eye
      const right = (400 * (x + 8 - eye)) / (400 - depth) + eye
      const gap = Math.max(
        ...[-1, 1].map((s) => {
          const a = [40 * s, 70 * s]
          return Math.min(right, Math.max(...a)) - Math.max(left, Math.min(...a))
        }),
      )
      return { gap, left, right }
    }
    let total = 0,
      images = 0
    for (const depth of [0, 40, 80, 81]) {
      $('depth').value = String(depth)
      for (const lock of [true, false]) {
        $('lock').checked = lock
        for (let time = -80; time <= 80; time++) {
          $('ms').value = String(time)
          input('ms')
          const counts = [0, 0, 0, 0]
          for (const [i, row] of Array.from(document.querySelectorAll('.strip')).entries()) {
            const side = i ? 1 : -1
            let position = -96
            for (const run of row.querySelectorAll('rect')) {
              if (position !== Number(run.getAttribute('x')) - 96) throw Error('offset')
              for (let n = 0; n < Number(run.getAttribute('width')); n++) {
                const hit = (dt) => rect(position, depth, dt, side).gap >= -1e-8 && !lock && depth <= 80
                const k = [
                  [false, true],
                  [true, false],
                  [true, true],
                  [false, false],
                ].findIndex(([a, b]) => a === hit(time) && b === hit(0))
                if (Number(run.dataset.kind) !== k) throw Error([position, time, side, k])
                counts[k]++
                total++
                position++
              }
            }
            if (position !== 97) throw Error('missing shots')
          }
          const [lost, added, both] = counts
          const expected = [added + both, lost + both, lost + added, ...counts]
          const seen = Array.from(document.querySelectorAll('dd,.legend b'), (n) =>
            Number(n.textContent),
          )
          if (expected.join() !== seen.join()) throw Error('table ' + expected + ' / ' + seen)
        }
      }
    }
    $('lang').value = 'en'
    $('lang').dispatchEvent(new Event('change'))
    $('lock').checked = false
    for (const side of [-1, 1]) {
      $('reverse').checked = side === 1
      for (const depth of [0, 40, 80, 81]) {
        $('depth').value = String(depth)
        for (const time of [-80, -41, -40, -39, 0, 40, 80]) {
          $('ms').value = String(time)
          for (let x = -96; x <= 96; x++) {
            $('x').value = String(x)
            input('x')
            for (const panel of ['test', 'release']) {
              const view = $(panel)
              const { gap, left, right } = rect(x, depth, panel === 'test' ? time : 0, side)
              const frozen = view.querySelector('.disc').getAttribute('transform')
              const [, offset, scale] = /translate\(([^ ]+) 0\) scale\(([^)]+)\)/.exec(frozen)
              const h = Number(scale) * 10
              const l = Number(offset) - h,
                r = Number(offset) + h
              if (Math.max(Math.abs(left - l), Math.abs(right - r)) > 1e-7) throw Error('projection')
              const crop = view.querySelector('svg').viewBox.baseVal
              if (l < crop.x || r > crop.x + crop.width || Math.abs(crop.width - 320 / 3) > 0.001)
                throw Error('crop')
              if (
                (view.querySelector('b').dataset.result === 'point') !==
                (gap >= -1e-8 && depth <= 80)
              )
                throw Error('verdict')
              const label = view.querySelector('.edge span').textContent
              if (
                Math.abs(gap) < 1e-8
                  ? label !== 'Edges touch'
                  : Math.abs(parseFloat(label) - Math.abs(gap)) > 0.005001 ||
                    !label.endsWith(gap < 0 ? 'gap' : 'overlap')
              )
                throw Error('size ' + [gap, label])
              images++
            }
          }
        }
      }
    }
    return { total, images }
  })
  assert.deepEqual(measured, { total: 161 * 4 * 2 * 386, images: 2 * 4 * 7 * 193 * 2 })
  await click('a')
  await $('summary').click()
  let layouts = 0
  for (const [width, height] of [
    [280, 648],
    [360, 760],
    [456, 812],
    [774, 346],
    [1120, 600],
    [1420, 940],
  ]) {
    await p.setViewportSize({ width, height })
    for (const size of [100, 200]) {
      const count = await p.evaluate((size) => {
        document.documentElement.style.fontSize = size + '%'
        const lang = document.getElementById('lang')
        let n = 0
        for (const opt of lang.options) {
          lang.value = opt.value
          lang.dispatchEvent(new Event('change'))
          n++
          const over = Array.from(
            document.querySelectorAll(
              'button,.line,.switches,.points,body,main,nav,h1,h2,#stats,article,label,.strip,footer,select,.deck,svg.board,.presets',
            ),
          ).filter((el) => el.scrollWidth > el.clientWidth + 2)
          if (over.length)
            throw Error([
              innerWidth,
              size,
              lang.value,
              ...over.map((el) => [el.id, el.className, el.tagName, el.clientWidth, el.scrollWidth]),
            ])
          if (document.documentElement.lang !== lang.value) throw Error('wrong language')
          for (const node of document.querySelectorAll('dt,.legend span span,button,details p,#lineup'))
            if (!node.textContent.trim()) throw Error('missing words')
        }
        return n
      }, size)
      assert.equal(count, 9)
      layouts += count
    }
  }
  assert.deepEqual(requests, [])
  await p.close()
  return { ...measured, layouts }
}
try {
  for (const url of [original, web]) outcomes.push(await inspect(url))
  assert.deepEqual(errors, [])
  console.log(engine, 'Enamel Arcade, file and site', outcomes)
} finally {
  await browser.close()
}
