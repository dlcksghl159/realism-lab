import assert from 'node:assert/strict'
import { data, exhibit, online } from './exhibit.mjs'

const [gallery, bounce, dial, sun, edit, photo, ink] = await Promise.all(
  ['window', 'bounce', 'gauge', 'sun', 'edit', 'photographs', 'mount'].map(data),
)
const fmt = (x) => Number(x).toFixed(4)
const nn = (n) => String(n).padStart(2, '0')

await exhibit('light', async ({ page, q, click, start, shot, ready, pair, set, source, bounds }) => {
  const slides = ['craft', 'lightWipe', 'mixWipe', 'dial', 'sunWipe', 'hdWipe', 'markWipe']
  const text = (key) => q(key).textContent()
  const wait = async () => Promise.all(slides.map(ready))
  await start()
  await wait()
  await bounds()
  for (const id of ['story', 'window', 'update', 'archive', 'glass', 'sun', 'edit', 'marks'])
    await shot(id)
  for (const id of slides) {
    const input = q(id).locator('input')
    await input.press('Home')
    assert.equal(await q(id).evaluate((el) => el.style.getPropertyValue('--split')), '0%')
    await input.press('End')
    assert.equal(await q(id).evaluate((el) => el.style.getPropertyValue('--split')), '100%')
    await input.press('ArrowLeft')
    assert.equal(await input.inputValue(), '99')
    await input.evaluate((e) => {
      e.value = 49
      e.dispatchEvent(new Event('input'))
    })
  }
  for (const key of ['clay', 'pinhole', 'bands']) {
    await pair('craft', () => click('reveals', key))
    await source('craft', 'reveal/' + key + '.webp')
    await source('craft', 'reveal/' + (key === 'bands' ? 'transport' : 'morning') + '.webp', 0, 0, 1)
  }
  if (!process.argv.includes('--no-film')) {
    await q('watch').click()
    await page.waitForFunction(() => document.querySelector('#film').currentTime > 0.15)
    const film = await q('film').evaluate((el) => [
      el.duration,
      el.videoWidth,
      el.videoHeight,
      el.paused,
    ])
    assert.deepEqual(film, [21, 1920, 1080, false])
    await q('film').evaluate((el) => {
      el.currentTime = 18.25
    })
    await page.waitForFunction(() => {
      const v = document.querySelector('#film')
      return !v.seeking && v.currentTime > 18
    })
    await q('watch').click()
    assert(await q('film').isHidden())
    assert(await q('film').evaluate((el) => el.paused))
  }
  assert.equal(await q('craft').getAttribute('data-ready'), '1')
  await wait()
  await bounds()
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  for (const name of ['sharp', 'broad']) {
    await pair('lightWipe', () => click('spread', name))
    for (const r of gallery[name].cases) {
      await pair('lightWipe', () => click('bearings', r.id))
      const models = online && r.id !== 20 ? ['blend'] : ['blend', 'nearest', 'angle', 'gray', 'chrome']
      for (const method of models) {
        await pair('lightWipe', () => set('model', method, 'change'))
        const file = method === 'nearest' ? nn(r.methods.nearest.weights[0][0]) : nn(r.id) + '-' + method
        const prefix = 'window/' + name + '/'
        assert.equal(await text('logScore'), fmt(r.methods[method].log))
        assert.equal(await text('edgeScore'), fmt(r.methods[method].edge))
        if (!online || r.id === 20) await source('lightWipe', prefix + file + '.webp')
        assert.equal(await q('states').locator('a').count(), r.methods[method].weights.length)
        assert.equal(await text('repeatScore'), fmt(r.repeat.log))
      }
    }
    for (const key of ['best', 'worst']) {
      await pair('lightWipe', () => q(key + 'Window').click())
      assert.equal(+new URL(page.url()).searchParams.get('bearing'), gallery[name][key])
    }
    for (const zoom of ['cup', 'shadow', 'room']) {
      await pair('lightWipe', () => click('zooms', zoom))
      assert.equal(await q('lightWipe').getAttribute('data-zoom'), zoom)
    }
    await pair('mixWipe', () => click('sizeMixed', name))
    await pair('mixWipe', () => click('focusMixed', 'room'))
    const all = bounce[name],
      extremes = all.fresh.comparisons.angle
    for (const r of all.rows) {
      if (online && ![20, extremes.best, extremes.worst].includes(r.id)) continue
      const key = 'window/' + name + '/' + nn(r.id)
      await pair('mixWipe', () => set('mixAt', r.id, 'change'))
      for (const method of [...Object.keys(r.scores), 'target']) {
        await pair('mixWipe', () => set('mixRight', method, 'change'))
        const file = key + (method === 'target' && r.id < 25 ? '' : '-' + method) + '.webp'
        assert.equal(
          await text('mixLog'),
          fmt(r.scores.angle.log) + ' / ' + (method === 'target' ? '—' : fmt(r.scores[method].log)),
        )
        if (!online || r.id === 20) await source('mixWipe', file, 0, 0, 1)
      }
    }
    for (const key of ['best', 'worst']) {
      await pair('mixWipe', () => q(key === 'best' ? 'mixBest' : 'mixWorst').click())
      assert.equal(+(await q('mixAt').inputValue()), extremes[key])
    }
    await pair('mixWipe', () => q('mixReset').click())
    await pair('mixWipe', () => set('mixLeft', 'direct', 'change'))
    await source('mixWipe', 'window/' + name + '/20-direct.webp')
    await pair('mixWipe', () => set('mixLeft', 'angle', 'change'))
  }
  console.log('Window, residual and paired controls passed')
  const squares = q('map').locator('button')
  assert.equal(await squares.count(), 750)
  assert.equal(await q('map').locator('[tabindex="0"]').count(), 1)
  await squares.nth(0).click()
  await page.keyboard.press('End')
  assert.equal(await q('lamp').inputValue(), '24')
  assert.equal(await q('map').locator('button:focus').count(), 1)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await q('lamp').inputValue(), '23')
  const counts = await q('map').evaluate((element) => {
    const $ = (id) => document.getElementById(id)
    return [...element.children].map((el) => {
      el.click()
      return [
        $('room').value,
        +$('lamp').value,
        [...$('photoBars').querySelectorAll('output')].map((v) => v.textContent),
      ]
    })
  })
  assert.equal(new Set(counts.map(([r, i]) => r + ',' + i)).size, 750)
  for (const [view, light, items] of counts)
    assert.deepEqual(
      items,
      photo.data[view][light].e.map((r) => fmt(r[0])),
    )
  for (const [button, split, field] of [
    ['good', 'bounce', 'best_case'],
    ['poor', 'bounce', 'worst_case'],
    ['hard', 'direct', 'worst_case'],
  ]) {
    await q(button).click()
    const r = photo.summary[split][field]
    assert.equal(await q('room').inputValue(), r.view)
    assert.equal(+(await q('lamp').inputValue()), r.light)
    for (const [index, key] of photo.metrics.entries()) {
      await q('stat').selectOption(key)
      assert.deepEqual(
        await q('photoBars').locator('output').allTextContents(),
        photo.data[r.view][r.light].e.map((v) => fmt(v[index])),
      )
    }
  }
  console.log('750 photo targets and keyboard controls passed')
  for (const eye of ['left', 'center', 'right'])
    for (const lamp of ['broad', 'small', 'grazing']) {
      const key = eye + '-' + lamp
      await pair('dial', () => click('eyes', eye))
      await pair('dial', () => click('lamps', lamp))
      const complete = !online || key === 'center-small'
      const methods = ['solid', 'absent', 'bypass', 'thin', 'path']
      for (const ref of complete ? ['base', 'deep'] : ['deep']) {
        await pair('dial', () => click('precision', ref))
        for (const [index, mode] of methods.entries()) {
          await pair('dial', () => set('treatment', mode, 'change'))
          const single = ref === 'base' || index < 2
          assert.equal(await q('seed').isDisabled(), single)
          for (const [slot, seed] of (single || !complete ? [411] : dial.precision.seeds).entries()) {
            if (!single) await pair('dial', () => set('seed', seed, 'change'))
            const row =
              ref === 'base' ? dial.base.cells[key][mode] : dial.precision.cells[key].trials[seed][mode]
            assert.equal(await text('faceErr'), row.face.toFixed(2))
            assert.equal(await text('rimErr'), row.rim.toFixed(2))
            if (complete) {
              const shift = slot === 0 ? '' : slot < 3 ? '-a' : '-b'
              const tile = slot === 0 ? index : index - 2 + 3 * ((slot - 1) % 2)
              await source('dial', 'dial/' + key + shift + '.png', tile)
            }
          }
        }
      }
    }
  for (const instant of [20, 49, 81]) {
    await pair('sunWipe', () => click('moment', instant))
    for (const [j, seed] of [113, 449, 823].entries()) {
      await pair('sunWipe', () => set('sunSeed', seed, 'change'))
      for (const [index, mode] of [
        'thin',
        'bypass',
        'path',
        'open',
        'clear',
        'mnee',
        'split',
      ].entries()) {
        await pair('sunWipe', () => set('sunMethod', mode, 'change'))
        const row = sun.frames[instant].trials[seed][mode]
        assert.equal(await text('sunErr'), row.face.toFixed(2))
        assert.equal(
          await text('sunLinear'),
          (sun.energy.frames[instant].trials[seed][mode].mae * 100).toFixed(1) + '%',
        )
        if (mode === 'split') await source('sunWipe', 'sun/' + instant + '-split.png', 2, j)
        else {
          const tile = j * 6 + index
          await source('sunWipe', 'sun/' + instant + '.png', tile % 4, Math.floor(tile / 4))
        }
      }
    }
  }
  for (const [idx, t] of edit.frames.entries()) {
    await pair('hdWipe', () => set('hdAt', idx))
    await source('hdWipe', 'edit/' + t + '.png')
    await source('hdWipe', 'edit/' + t + '.png', 1, 0, 1)
    assert.equal(await text('hdThin'), edit.triples[t]?.thin.mae.toFixed(2) ?? '—')
  }
  for (const [k, mark] of [
    ['side', 'Enamel inlay'],
    ['bottle', 'Wrapped label.006'],
    ['steam', 'Folded upper shell'],
  ]) {
    await pair('markWipe', () => click('carriers', k))
    await source('markWipe', 'mount/' + k + '-seated.webp', 0, 0, 1)
    const r = ink.rows.find(
      (x) => x.carrier === mark && ['BAR  05', 'Nº  02', 'STEAM'].includes(x.label),
    )
    assert.equal(await text('openGap'), r.modes.before.max_mm.toFixed(3) + ' mm')
  }
  await page.setViewportSize({ width: 360, height: 822 })
  await start(
    'eye=right&source=grazing&glass=path&seed=5199&sun=split&random=449&stamp=bottle&take=41&fixture=33&left=fixed&right=full&crop=cup#edit',
  )
  await wait()
  for (const [key, value] of [
    ['treatment', 'path'],
    ['seed', '5199'],
    ['sunSeed', '449'],
    ['mixAt', '33'],
    ['mixRight', 'full'],
  ])
    assert.equal(await q(key).inputValue(), value)
  for (const id of ['story', 'window', 'update', 'archive', 'glass', 'sun', 'edit', 'marks'])
    await shot(id, 'mobile-' + id)
  await bounds()
  console.log('Dial, window transfer, physical print and deep links passed')
})
