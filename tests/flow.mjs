import assert from 'node:assert/strict'
import { reference, replay } from './patterns.mjs'
import { data, exhibit } from './exhibit.mjs'
import { methods } from '../docs/patterns.js'

const minimal = process.argv.includes('--before-timing')
const rows = await reference()
const cup = await data('crema')
const cache = await data('cache')
const offset = await data('offsets')
const counts = await data('transport')
const pricing = minimal ? null : await data('advect')
await replay()
await exhibit('flow', async ({ page, context, q, click, start, ready, set, source, shot, bounds }) => {
  if (minimal) await page.route('**/media/light/advect.json', (r) => r.fulfill({ json: null }))
  await start()
  await ready('pour')
  await page.waitForFunction(() => document.querySelectorAll('#cupTable tr').length === 8)
  await bounds()
  for (const lang of ['en']) {
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await bounds()
    await page.setViewportSize({ width: 390, height: 852 })
    await shot('story', 'pour-' + lang)
  }
  const recipes = ['bilinear', 'limited', 'bfecc', 'inverse']
  for (const mode of ['full', 'macro', 'error']) {
    await click('cremaViews', mode)
    for (const [i, recipe] of recipes.entries()) {
      await click('cupMode', recipe)
      await page.waitForFunction(
        ([key, view]) => {
          const { recipe, crop } = document.querySelector('#pourFrame').dataset
          return recipe === key && crop === view
        },
        [recipe, mode],
      )
      assert.equal(await q('cupMAE').textContent(), cup.pixels.errors[recipe].mae.toFixed(3) + ' / 255')
      if (mode === 'full') {
        await source('pour', 'crema/' + recipe + '.png')
        await source('pour', 'crema/trace.png', 0, 0, 1)
      } else if (mode === 'macro') {
        await source('macro', 'crema/crop.png', 0, i + 1)
        await source('macro', 'crema/crop.png', 0, 0, 1)
      } else {
        const energy = await q('errorField').evaluate(
          (e) =>
            e
              .getContext('2d')
              .getImageData(0, 0, e.width, e.height)
              .data.reduce((s, v, i) => s + (i % 4 === 3 ? 0 : v), 0) /
            (24 * e.width * e.height),
        )
        const mae = cup.pixels.errors[recipe].mae
        assert(energy > 0 && Math.abs(energy - mae) < 0.001)
      }
    }
    await shot('story', 'cup-' + mode)
  }
  for (const resolution of [128, 256, 512]) {
    await click('resolution', resolution)
    assert.equal(await q('variant').locator('option').count(), resolution === 512 ? 3 : 2)
    for (const model of recipes.slice(1, resolution === 512 ? 4 : 3)) {
      await q('variant').selectOption(model)
      const v = model === 'inverse' ? cup.inverse.conditions.movie : cup[resolution]
      const values = await q('cupTable')
        .locator('tr')
        .evaluateAll((rows) => rows.map((r) => [...r.children].slice(0, 3).map((c) => c.textContent)))
      assert.deepEqual(
        values,
        Object.entries(v.cases).map(([k, r]) => [
          k,
          r.scores.bilinear.inner.toFixed(6),
          r.scores[model].inner.toFixed(6),
        ]),
      )
    }
  }
  for (const lifetime of ['keep', 'new'])
    for (const tag of ['tag', 'plain']) {
      await click('lifetime', lifetime)
      await click('tag', tag)
      const key = lifetime + '-' + tag
      await page.waitForFunction((k) => document.querySelector('#aba2').src.includes(k), key)
      for (const [index, field] of [
        [1, 'change'],
        [2, 'restore'],
      ])
        assert.equal(await q('delta' + index).textContent(), cache[key][field].foam.toFixed(3))
    }
  const transfers = await page.evaluate(() => {
    const q = (id) => document.getElementById(id)
    const result = {}
    for (const d of ['hardware', 'swift'])
      for (const a of ['x+', 'y+', 'x-', 'y-'])
        for (const r of [0, 1]) {
          q('backend')
            .querySelector('[data-v="' + d + '"]')
            .click()
          q('axis')
            .querySelector('[data-v="' + a + '"]')
            .click()
          if (q('round').checked !== Boolean(r)) q('round').click()
          for (let i = 12; i <= 25; i++) {
            q('exponent').value = i
            q('exponent').dispatchEvent(new Event('input'))
            for (const variant of ['absolute', 'relative']) {
              const id = [d, variant + (r ? '_rounded' : '_truncated'), 'checker', a, i].join(',')
              const n = q(variant === 'absolute' ? 'absOver' : 'relOver').textContent.split(' / ')[0]
              result[id] = Number(n.replaceAll(',', ''))
            }
          }
        }
    return result
  })
  assert.deepEqual(
    transfers,
    Object.fromEntries(Object.entries(offset.rows).map(([k, v]) => [k, v.over])),
  )
  for (const job of minimal ? ['analytic'] : ['analytic', 'sampled']) {
    await click('jobs', job)
    for (const side of [512, 1024]) {
      await click('gridSize', side)
      const table = (job === 'analytic' ? counts.gpu : pricing).overall[side].milliseconds
      const values = await q('timing').locator(':scope > div > span:last-child').allTextContents()
      assert.deepEqual(
        values,
        Object.values(table).map((t) => t.median.toFixed(3) + ' / ' + t.p95.toFixed(3) + ' ms'),
      )
    }
  }

  async function compare(expected) {
    await q('transport').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => !!document.querySelector('#samples').dataset.step)
    assert.equal(await q('samples').getAttribute('data-backend'), expected)
    let high = 0,
      n = 0
    for (const pattern of ['seeds', 'ring', 'cross', 'bands'])
      for (const motion of ['translation', 'shear']) {
        await click('signal', pattern)
        await click('motion', motion)
        for (const step of [0, 16, 32, 48, 64]) {
          await set('step', step)
          await page.waitForFunction(
            ([i, p, m]) => {
              const values = document.querySelector('#samples').dataset
              return +values.step === i && values.pattern === p && values.motion === m
            },
            [step, pattern, motion],
          )
          const errors = await page.evaluate(
            (keys) => keys.map((key) => +document.getElementById(key).dataset.mae),
            methods,
          )
          for (const [index, method] of methods.entries()) {
            const gold =
              step === 0
                ? 0
                : +rows.find(
                    (r) => r[2] === motion && r[3] === pattern && r[4] === method && +r[5] === step / 16,
                  )[6]
            high = Math.max(high, Math.abs(errors[index] - gold))
            n++
          }
        }
      }
    assert(high < (expected === 'CPU' ? 2e-12 : 1e-4), String(high))
    await q('residual').click()
    assert.equal(await q('residual').getAttribute('aria-pressed'), 'true')
    await q('transportPlay').click()
    await page.waitForFunction(() => {
      const n = +document.getElementById('samples').dataset.step
      return n > 1 && n < 64
    })
    await q('transportPlay').click()
    assert(+(await q('samples').getAttribute('data-step')) < 64)
    console.log(expected, n, 'browser comparisons, max error difference', high)
  }
  await page.setViewportSize({ width: 1270, height: 920 })
  await compare('WebGL 2')
  await shot('transport', 'solver')
  await context.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return type === 'webgl2' ? null : native.apply(this, [type, ...rest])
    }
  })
  await start('pattern=ring&motion=translation&step=16&recipe=inverse&crop=macro#transport')
  await ready('macro')
  assert.equal(await q('pourFrame').getAttribute('data-recipe'), 'inverse')
  await compare('CPU')
  await bounds()
  console.log('Checked all dye variants, all 448 offset maps and English labels.')
})
