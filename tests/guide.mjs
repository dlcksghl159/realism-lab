// Verify the shared guide on the website and directly from the installed directory.
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { file, edition, languages } from '../web/prompts/guide.mjs'
import { actions, exercises } from '../web/guide/exercises.mjs'
import { fieldGuide, guides } from '../web/prompts/field.mjs'

const checkCount = guides.length + Object.keys(exercises).length
const origin = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const web = new URL('guide/', origin).href
const local = file('skills/realism-lab/scripts/guide.html').href
const tags = Object.keys(languages)
const read = async (name) => JSON.parse(await readFile(file('web/guide/' + name + '.json'), 'utf8'))
const words = await read('words')
const plates = await read('plates')
const errors = []
const browser = await openBrowser({ channel: 'chromium' })
const click = (p, key) => p.locator('#' + key).click()
const tag = (p, name) => p.locator('#lang').selectOption(name)
const value = (p) => p.locator('#phrase').inputValue()
const title = (p) => p.locator('h1').textContent()
async function open(url = web, bookmark = 'en', config = {}) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...config })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    const request = r.url().split('#')[0]
    if (!request.startsWith('data:') && request !== url) errors.push(request.slice(0, 150))
  })
  p.on('console', (m) => {
    if (m.type() === 'error' && !/favicon/.test(m.text())) errors.push(m.text().slice(0, 170))
  })
  await p.addInitScript(() => {
    window.copies = []
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(s) {
          if (window.mode === 'fail') throw Error('test failure')
          window.copies.push(s)
          if (window.mode === 'delay') await new Promise((ok) => (window.complete = ok))
        },
      },
    })
  })
  await p.goto(url + '#' + bookmark)
  await p.waitForFunction(() => document.querySelector('#first').naturalWidth === 800)
  return p
}
async function entries() {
  const p = await open()
  for (const lang of tags) {
    const source = await edition(lang)
    const { data, routes } = await fieldGuide(source)
    const expected = Object.entries(data.checks).map(([id, [s, step]]) => [
      id,
      s,
      '$realism-lab ' + step,
      id,
    ])
    for (const [id, [s, step]] of Object.entries(await actions(lang)))
      expected.push([id, s, '$realism-lab ' + step, exercises[id]])
    for (const { id, label, command } of source.issues)
      expected.push([id, label, command, routes[id].startsWith('check-') ? routes[id].slice(6) : null])
    await tag(p, lang)
    const out = await p.evaluate(async (lang) => {
      const id = (s) => document.getElementById(s)
      const info = []
      for (const tab of ['checks', 'prompts']) {
        id(tab).click()
        const rows = Array.from(document.querySelectorAll('.entry'))
        for (const b of rows) {
          b.click()
          id('copy').click()
          const phrase = id('phrase')
          if (phrase.scrollHeight > phrase.clientHeight + 2)
            throw Error('short editor ' + lang + ' ' + b.dataset.id)
          if (document.documentElement.scrollWidth > innerWidth + 1) throw Error('width')
          if (!document.querySelector('#related button')) throw Error('missing link')
          if (b.getAttribute('aria-current') !== 'true')
            throw Error('selected ' + lang + ' ' + b.dataset.id)
          const ref = id('ref').hidden ? null : id('ref').href.split('/').at(-1).replace(/\.md$/, '')
          info.push([b.dataset.id, id('title').textContent, window.copies.at(-1), ref])
        }
      }
      return info
    }, lang)
    assert.equal(out.length, checkCount + source.issues.length)
    for (let i = 0; i < out.length; i++) assert.deepEqual(out[i], expected[i], lang + '/' + i)
  }
  await p.waitForFunction(() => location.hash === '#fr/q-parry')
  await p.close()
  console.log(
    engine,
    checkCount * tags.length,
    'first checks and 810 prompts match the sources, copy payloads and technical routes',
  )
}
async function layers() {
  const sample = {
    start: 'polish',
    space: 'surface',
    camera: 'camera',
    interface: 'hud',
    motion: 'contact',
    transfer: 'keys',
    feedback: 'impact',
    signals: 'hearing',
    verify: 'evidence',
  }
  for (const url of [local, web]) {
    const p = await open(url, 'en/polish')
    for (const [key, id] of Object.entries(sample)) {
      await p.locator('.entry[data-id="' + id + '"]').click()
      const state = await p.evaluate(async () => {
        const get = (s) => document.getElementById(s)
        const dims = await Promise.all(
          ['first', 'second'].map(async (part) => {
            const im = get(part)
            await im.decode()
            return [im.naturalWidth, im.naturalHeight, im.src]
          }),
        )
        return {
          dims,
          study: get('study').href,
          ref: get('ref').href,
          tool: get('tool').hidden ? null : get('tool').href,
          note: get('note').textContent,
        }
      })
      const [a, b] = state.dims
      assert.deepEqual(a.slice(0, 2), b.slice(0, 2))
      for (const [letter, src] of [
        ['a', a[2]],
        ['b', b[2]],
      ]) {
        const original = await readFile(file('web/guide/plates/' + key + '-' + letter + '.webp'))
        assert.deepEqual(Buffer.from(src.split(',')[1], 'base64'), original)
      }
      assert.ok(state.study.endsWith('/' + plates[key][2]))
      assert.equal(state.note, words.en.figures[key])
      if (url === local) {
        assert((await stat(new URL(state.ref))).isFile())
        if (state.tool) assert((await stat(new URL(state.tool))).isFile())
      } else {
        assert.ok(state.ref.endsWith('skills/realism-lab/references/' + id + '.md'))
        if (state.tool) assert.ok(state.tool.startsWith(origin))
      }
    }
    await click(p, 'a')
    assert.equal(await p.locator('#slider').inputValue(), '100')
    await click(p, 'b')
    assert.equal(await p.locator('#slider').inputValue(), '0')
    await click(p, 'both')
    await p.locator('#slider').press('ArrowRight')
    assert.equal(await p.locator('#slider').inputValue(), '51')
    const r = await p.locator('#plate').boundingBox()
    await p.mouse.move(r.x + r.width * 0.51, r.y + r.height - 32)
    await p.mouse.down()
    await p.mouse.move(r.x + r.width * 0.13, r.y + r.height - 32, { steps: 7 })
    await p.mouse.up()
    const split = Number(await p.locator('#slider').inputValue())
    assert.ok(Math.abs(split - 13) <= 3, 'split ' + split)
    await tag(p, 'ko')
    assert.equal(await p.locator('#slider').inputValue(), String(split))
    assert.equal(await p.locator('#note').textContent(), words.ko.figures.verify)
    await p.close()
  }
  console.log(
    engine,
    'all nine pairs from disk and website, keyboard, pointer and language while comparing',
  )
}
async function editing() {
  for (const url of [web, local]) {
    const p = await open(url, 'ko/q-camera')
    const ko = await edition('ko'),
      en = await edition('en')
    const original = ko.issues.find((it) => it.id === 'camera')
    assert.equal(await title(p), original.label)
    const content = '실내에서 기둥을 돌면 시야가 막혀요.\n속도는 그대로 두고 비교해 줘.'
    await p.locator('#phrase').fill(content)
    assert.ok(!p.url().includes(encodeURIComponent('기둥')))
    await click(p, 'reset')
    assert.equal('$realism-lab ' + (await value(p)), original.command)
    assert.equal(await p.locator('#reset').getAttribute('aria-label'), words.ko.restore)
    await click(p, 'reset')
    assert.equal(await value(p), content)
    await click(p, 'next')
    await click(p, 'prev')
    assert.equal(await value(p), content)
    await tag(p, 'en')
    assert.equal('$realism-lab ' + (await value(p)), en.issues.find((it) => it.id === 'camera').command)
    await tag(p, 'ko')
    assert.equal(await value(p), content)
    await click(p, 'copy')
    assert.deepEqual(await p.evaluate(() => window.copies), ['$realism-lab ' + content])
    await p.evaluate(() => (window.mode = 'delay'))
    await click(p, 'copy')
    await click(p, 'next')
    await p.evaluate(() => window.complete())
    assert.equal(await p.locator('#status').textContent(), '')
    await click(p, 'prev')
    await p.evaluate(() => (window.mode = 'fail'))
    await click(p, 'copy')
    const manual = await p
      .locator('#plain')
      .evaluate((el) => el.value.slice(el.selectionStart, el.selectionEnd))
    assert.equal(manual, '$realism-lab ' + content)
    await p.locator('#phrase').fill('  ')
    assert.equal(await p.locator('#copy').isDisabled(), true)
    assert.equal(await p.locator('#plain').isVisible(), false)
    await p.locator('#phrase').fill('$realism-lab ' + content)
    await p.evaluate(() => (window.mode = 'ok'))
    await click(p, 'copy')
    assert.equal(await p.evaluate(() => window.copies.at(-1)), '$realism-lab ' + content)
    await p.reload()
    await p.waitForFunction(() => document.getElementById('phrase').value)
    assert.equal('$realism-lab ' + (await value(p)), original.command)
    assert.equal(await p.evaluate(() => localStorage.length).catch(() => 0), 0)
    await p.close()
  }
  console.log(
    engine,
    'independent drafts by language and page, reset, recovery, reload and stale clipboard runs',
  )
}
async function keyboard() {
  const p = await open(local, 'ko/camera')
  const search = p.locator('#search')
  assert.equal(await p.locator('#checks small').textContent(), String(checkCount))
  assert.equal(await p.locator('.entry[data-id=scouting]').count(), 1)
  await p.keyboard.press('/')
  assert.ok(await search.evaluate((el) => el === document.activeElement))
  await search.evaluate((el) => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))
    el.value = '카메라'
    el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
  })
  assert.equal(await p.locator('.entry').count(), checkCount)
  await search.evaluate((el) =>
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true })),
  )
  const matches = () => p.locator('.entry[data-id=camera]').count()
  assert.equal(await matches(), 1)
  assert.ok((await p.locator('.entry').count()) < checkCount)
  for (const term of ['ㅋㅁㄹ', 'camera wall', '16']) {
    await search.fill(term)
    assert.equal(await matches(), 1)
  }
  await search.fill('camera wall')
  await click(p, 'prompts')
  assert.equal(await search.inputValue(), 'camera wall')
  assert.equal(await matches(), 1)
  await click(p, 'checks')
  assert.equal(await search.inputValue(), 'camera wall')
  await search.fill('can-never-appear')
  assert.equal(await p.locator('.entry').count(), 0)
  assert.ok(await p.locator('#prev').isDisabled())
  await search.press('Escape')
  assert.equal(await p.locator('.entry').count(), checkCount)
  await search.fill('metal plastic')
  await search.press('ArrowDown')
  await p.keyboard.press('Enter')
  assert.equal(p.url().split('#')[1], 'ko/surface')
  assert.ok(await p.locator('#title').evaluate((el) => el === document.activeElement))
  await p.locator('#related button').first().click()
  assert.equal(p.url().split('#')[1], 'ko/q-surface')
  await p.goBack()
  await p.waitForFunction(
    () => document.querySelector('.entry[aria-current]')?.dataset.id === 'surface',
  )
  await p.goForward()
  await p.waitForFunction(
    () => document.getElementById('prompts').getAttribute('aria-pressed') === 'true',
  )
  await click(p, 'info')
  assert.ok(await p.locator('#help').isVisible())
  await p.keyboard.press('Escape')
  await p.locator('#help').waitFor({ state: 'hidden', timeout: 2500 })
  await p.close()
  console.log(
    engine,
    'composition, Hangul initials, English terms, question numbers, shortcuts, related links and history',
  )
}
async function mobile() {
  const p = await open(web, 'ko/camera', { hasTouch: true, viewport: { width: 375, height: 737 } })
  await p.locator('#a').tap()
  assert.equal(await p.locator('#slider').inputValue(), '100')
  const image = await p.locator('#plate').boundingBox()
  await p.touchscreen.tap(image.x + image.width * 0.29, image.y + image.height * 0.35)
  const current = Number(await p.locator('#slider').inputValue())
  assert(Math.abs(current - 29) < 6, 'touch slider ' + current)
  await p.locator('#browse').tap()
  const modes = p.locator('#tabs')
  assert.ok(await modes.isVisible())
  await p.locator('#prompts').tap()
  await p.locator('#search').fill('camera wall')
  await p.locator('.entry[data-id=camera]').tap()
  assert.ok(!(await p.locator('#drawer').isVisible()))
  assert.equal(p.url().split('#')[1], 'ko/q-camera')
  await click(p, 'browse')
  await p.setViewportSize({ width: 1340, height: 680 })
  await p.waitForFunction(() => !document.getElementById('drawer').open)
  assert.ok(await modes.isVisible())
  assert.equal(await p.locator('#search').inputValue(), 'camera wall')
  await p.setViewportSize({ width: 667, height: 375 })
  await p.waitForFunction(() => document.querySelector('#slot #rail'))
  await p.keyboard.press('/')
  assert.ok(await p.locator('#drawer').isVisible())
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#drawer').isVisible())
  await p.keyboard.press('Escape')
  await p.locator('#drawer').waitFor({ state: 'hidden', timeout: 2500 })
  await p.close()
  console.log(engine, 'touch comparison, table of contents, changing orientation and keyboard re-entry')
}
async function layout() {
  const p = await open(web, 'ko/q-camera')
  const sizes = [
    [320, 568],
    [344, 668],
    [390, 844],
    [568, 320],
    [667, 375],
    [740, 400],
    [755, 830],
    [756, 695],
    [844, 390],
    [1000, 720],
    [1110, 710],
    [1111, 680],
    [1220, 740],
    [1440, 900],
    [1920, 1080],
  ]
  const problems = []
  let n = 0
  for (const [w, h] of sizes) {
    await p.setViewportSize({ width: w, height: h })
    await p.waitForFunction(
      () => !!document.querySelector('#slot #rail') === (innerWidth <= 1110 || innerHeight <= 430),
    )
    for (const scale of [100, 133, 200]) {
      const data = await p.evaluate(
        async ([tags, scale]) => {
          document.documentElement.style.fontSize = scale + '%'
          const $ = (s) => document.getElementById(s)
          const at = (s) => document.querySelector(s)
          const faults = []
          const issue = (tag, msg) => faults.push([innerWidth, innerHeight, scale, tag, msg])
          const frame = () => new Promise((ok) => requestAnimationFrame(ok))
          function bounds(tag, selectors) {
            for (const sel of selectors.split(' ')) {
              const el = at(sel),
                r = el.getBoundingClientRect()
              if (!r.width) continue
              if (r.left < -1 || r.right > innerWidth + 1)
                issue(tag, sel + ' outside ' + Math.ceil(r.right - innerWidth))
              if (el.scrollWidth > el.clientWidth + 2)
                issue(tag, sel + ' clips ' + (el.scrollWidth - el.clientWidth))
            }
          }
          for (const tag of tags) {
            $('lang').value = tag
            $('lang').dispatchEvent(new Event('change'))
            await frame()
            bounds(
              tag,
              'header .tools .brand .bar .topic .pages .page .description #title #copy #phrase .writing .editor .refs #note #related',
            )
            if (document.documentElement.scrollWidth > innerWidth + 1) issue(tag, 'page')
            const phrase = $('phrase')
            if (phrase.scrollHeight > phrase.clientHeight + 3)
              issue(tag, 'editor height ' + (phrase.scrollHeight - phrase.clientHeight))
            if (
              at('.line i').getBoundingClientRect().top <
              at('#plate').getBoundingClientRect().top + at('#plate').offsetHeight * 0.5
            )
              issue(tag, 'thumb position')
            const narrow = $('browse').offsetWidth > 0
            if (narrow) $('browse').click()
            bounds(tag, '#rail .tuning .tabs #checks #prompts .find #index .entry')
            const box = at('.tuning').getBoundingClientRect()
            if (box.height < Math.min(104, innerHeight * 0.29))
              issue(tag, 'collapsed search ' + box.height)
            if ($('index').clientHeight < 50) issue(tag, 'no space to browse')
            if (narrow) $('drawer').close()
            $('info').click()
            bounds(tag, '#help #how .text #close')
            $('help').close()
          }
          return faults
        },
        [tags, scale],
      )
      n += tags.length
      problems.push(...data)
    }
  }
  await p.close()
  const counts = {}
  for (const row of problems) counts[row[4].split(' ')[0]] = (counts[row[4].split(' ')[0]] || 0) + 1
  if (problems.length) console.log(engine, n, problems.length, counts)
  assert.deepEqual(problems.slice(0, 8), [])
  console.log(engine, n, 'guide, drawer, editor and dialog layouts including text at 133% and 200%')
}
try {
  const cases = [entries, layers, editing, keyboard, mobile, layout]
  const tasks = process.argv.slice(2)
  for (const run of cases) if (!tasks.length || tasks.includes(run.name)) await run()
  assert.deepEqual([...new Set(errors)].slice(0, 8), [])
} finally {
  await browser.close()
}
