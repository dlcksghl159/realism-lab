import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

export const root = process.env.LAB_URL || 'http://127.0.0.1:4178/'
export const online = Boolean(process.env.LAB_URL)
const folder = new URL('../.local/qa/', import.meta.url)
export const data = async (key) =>
  JSON.parse(await readFile(new URL('../docs/media/light/' + key + '.json', import.meta.url)))
export const variants = [320, 360, 390, 480, 700, 768, 900, 1024, 1280, 1440]
export async function exhibit(file, run) {
  await mkdir(folder, { recursive: true })
  const browser = await chromium.launch(
    process.env.LAB_GPU
      ? // Keep both 2D decoders on the same backend. A canvas can migrate after repeated reads.
        {
          channel: 'chromium',
          args: ['--enable-gpu', '--use-angle=d3d11', '--disable-accelerated-2d-canvas'],
        }
      : {
          args: [
            '--enable-unsafe-swiftshader',
            '--use-angle=swiftshader',
            '--disable-accelerated-2d-canvas',
          ],
        },
  )
  const errors = []
  try {
    const context = await browser.newContext({
      locale: 'en-US',
      reducedMotion: 'reduce',
      viewport: { width: 1360, height: 924 },
    })
    const page = await context.newPage()
    page.setDefaultTimeout(35000)
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    const q = (id) => page.locator('#' + id)
    const click = (id, key) =>
      q(id)
        .locator('[data-v="' + key + '"]')
        .click()
    const start = async (params = '') => {
      const url = new URL(file + '.html?' + params, root)
      await page.goto(url.href)
      await page.evaluate(() => document.fonts.ready)
      assert.deepEqual(errors, [])
    }
    const shot = async (id, tag = id) => {
      await q(id).evaluate((e) => window.scrollTo(0, scrollY + e.getBoundingClientRect().top - 16))
      await page.screenshot({ path: fileURLToPath(new URL(file + '-' + tag + '.png', folder)) })
    }
    const ready = async (id) =>
      page.waitForFunction((key) => {
        const el = document.getElementById(key)
        return el.dataset.ready === '1' && el.getAttribute('aria-busy') === 'false'
      }, id)
    const set = async (id, n, type = 'input') =>
      q(id).evaluate(
        (el, [k, kind]) => {
          el.value = String(k)
          el.dispatchEvent(new Event(kind, { bubbles: true }))
        },
        [n, type],
      )
    async function pair(id, action) {
      const prev = await q(id).getAttribute('data-version')
      await action()
      await ready(id)
      assert.notEqual(await q(id).getAttribute('data-version'), prev, id)
    }
    async function source(id, url, x = 0, y = 0, index = 0) {
      // Compare decoded pixels against the expected source tile, not the website's URL alone.
      const mismatches = await q(id).evaluate(
        async (e, [url, x, y, index]) => {
          const im = new Image()
          im.src = 'media/light/' + url
          await im.decode()
          const c = e.querySelectorAll('canvas')[index]
          const actual = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
          const t = document.createElement('canvas')
          t.width = c.width
          t.height = c.height
          const g = t.getContext('2d', { alpha: false })
          g.drawImage(im, x * c.width, y * c.height, c.width, c.height, 0, 0, c.width, c.height)
          const known = g.getImageData(0, 0, c.width, c.height).data
          let off = 0,
            peak = 0,
            sum = 0
          for (let i = 0; i < known.length; i++) {
            const d = Math.abs(known[i] - actual[i])
            if (d) off++
            peak = Math.max(peak, d)
            sum += d
          }
          return { off, peak, mean: sum / (c.width * c.height * 3) }
        },
        [url, x, y, index],
      )
      assert.equal(mismatches.off, 0, id + ' ' + url + ' ' + JSON.stringify(mismatches))
    }
    async function bounds() {
      for (const width of variants) {
        await page.setViewportSize({ width, height: Math.max(700, Math.min(width * 1.5, 960)) })
        const result = await page.evaluate(() => {
          const issues = [
            ...document.querySelectorAll(
              'button,select,h1,h2,.readout,.file,.metricLine,canvas,figure,table,output',
            ),
          ].flatMap((e) => {
            const r = e.getBoundingClientRect()
            return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1)
              ? [e.id || e.className || e.outerHTML.slice(0, 50)]
              : []
          })
          const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
          return {
            size: document.documentElement.scrollWidth,
            issues,
            duplicates: ids.filter((v, i) => ids.indexOf(v) !== i),
            bad: [...document.querySelectorAll('a[href^="#"]')]
              .map((e) => e.hash.slice(1))
              .filter((v) => !document.getElementById(v)),
          }
        })
        assert.deepEqual(
          result,
          { size: width, issues: [], duplicates: [], bad: [] },
          JSON.stringify(result),
        )
      }
      assert.equal(await page.locator('[role="alert"]:visible').count(), 0)
      assert.deepEqual(errors, [])
    }
    await run({ page, context, q, click, start, shot, ready, set, pair, source, bounds })
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
    if (errors.length) console.error(errors)
  }
}
