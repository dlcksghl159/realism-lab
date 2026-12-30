/** Hosted and local demonstrations. The scripted composition trace has a separate driver. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const browser = await openBrowser({ channel: 'chromium' })
const home = new URL('ime/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const disk = new URL('../studies/ime-field/field.html', import.meta.url)
const errors = []
try {
  for (const site of [home, disk]) {
    const p = await browser.newPage({ viewport: { width: 390, height: 834 }, reducedMotion: 'reduce' })
    p.on('pageerror', (err) => errors.push(err.message))
    const calls = []
    p.on('request', (req) => calls.push([req.method(), req.url()]))
    await p.goto(site.href + '#ko')
    if (site.protocol === 'file:') await p.context().setOffline(true)
    const el = (id) => p.locator('#' + id)
    const count = async (n) => assert.equal(await el('attempts').textContent(), String(n))
    await count(0)
    for (const code of ['ko', 'ja', 'zh']) {
      await p.evaluate((k) => {
        location.hash = k
      }, code)
      await el(code).waitFor({ state: 'visible' })
      assert.equal(await p.locator('[data-lang][aria-pressed=true]').getAttribute('data-lang'), code)
    }
    await p.locator('[data-lang=ko]').click()
    await el('draft').fill('산')
    await el('draft').press('Enter')
    // Playwright fill() can end a composition in Firefox. Score the event trail.
    const edited = await p.locator('[data-event=end]').count()
    const first = edited ? 0 : 1
    await count(first)
    console.log(engine, 'fill composition ends', edited, 'first Enter attempts', first)
    await el('send').click()
    await count(first + 1)
    assert.equal(await el('draft').inputValue(), '산')
    assert(!(await el('events').textContent()).includes('산'))
    await el('reset').click()
    assert.equal(await el('draft').inputValue(), '')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'draft')
    await count(0)
    await el('draft').press('Enter')
    await count(0)
    await el('draft').press('a')
    await el('draft').press('Enter')
    await count(1)
    await p.locator('summary').click()
    for (const width of [320, 390, 540, 742, 1024, 1536]) {
      await p.setViewportSize({ width, height: 786 })
      for (const zoom of [100, 200]) {
        const result = await p.evaluate(async (z) => {
          document.documentElement.style.fontSize = z + '%'
          await document.fonts.ready
          const doc = document.documentElement
          return [
            doc.scrollWidth - doc.clientWidth,
            ...[...document.querySelectorAll('button,input,summary')].flatMap((n) => {
              const r = n.getBoundingClientRect()
              return r.left < -1 || r.right > doc.clientWidth + 1 || r.width < 24 || r.height < 24
                ? [n.id || n.textContent]
                : []
            }),
          ]
        }, zoom)
        assert(result[0] <= 1 && result.length === 1, JSON.stringify({ width, zoom, result }))
      }
    }
    // Firefox may omit local file loads from request events.
    if (site.protocol !== 'file:') assert(calls.length > 0)
    assert(
      calls.every(([method, url]) => method === 'GET' && url.split('#')[0] === site.href),
      JSON.stringify(calls),
    )
    await p.close()
  }
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'Mountain post · hosted and file pages, 3 examples, 24 layouts, no draft requests',
  )
} finally {
  await browser.close()
}
