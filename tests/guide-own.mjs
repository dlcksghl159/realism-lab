/** Try unmatched symptoms in the same offline file that ships in the skill. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
const local = new URL('../skills/realism-lab/scripts/guide.html', import.meta.url).href
const web = new URL('guide/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const questions = await readFile(new URL('../studies/find-it/questions.tsv', import.meta.url), 'utf8')
const cases = questions
  .trimEnd()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const [id, lang, , , , query, request, , control] = line.split('\t')
    return { id, lang, query, request, control }
  })
assert.equal(cases.length, 36)
const tags = [...new Set(cases.map((x) => x.lang))]
assert.equal(tags.length, 9)
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
let layouts = 0
let copied = 0
let misses = 0
let opposite = 0
async function exercise(url) {
  const page = await browser.newPage({ viewport: { width: 1320, height: 820 } })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  const $ = (s) => page.locator('#' + s)
  const focus = () => page.evaluate(() => document.activeElement.id)
  const press = (key) => page.keyboard.press(key)
  const click = (k) => $(k).click()
  const fill = (k, v) => $(k).fill(v)
  const isOpen = () => $('own').isVisible()
  const requests = []
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(text) {
          if (window.slow) await new Promise((resolve) => (window.pending = resolve))
          if (window.refuse) throw new Error('Clipboard unavailable')
          window.written = text
        },
      },
    })
  })
  await page.goto(url + '#ko/own')
  page.on('request', (r) => {
    if (!/^(data|blob):/.test(r.url())) requests.push(r.url())
  })
  assert.ok(await isOpen())
  assert.equal(await focus(), 'caseTitle')
  assert.ok(await $('take').isDisabled())
  await fill('scene', '  $realism-lab \n ')
  assert.ok(await $('take').isDisabled())
  const unusual = '문턱에서만 카메라가 끊겨요. / "왜?"\n<img src=x onerror=alert()> & 1️⃣'
  const avoid = '현재 회전 속도'
  const words = await page.evaluate(
    () => JSON.parse(document.getElementById('data').textContent).editions.ko,
  )
  await fill('scene', '$realism-lab\n' + unusual)
  await fill('protect', avoid)
  const preview = () => $('sampleText').inputValue()
  const single =
    '$realism-lab ' + unusual + '\n\n' + words.protectLine + '\n' + avoid + '\n\n' + words.solo
  assert.equal(await preview(), single)
  assert.equal(await page.locator('#own img').count(), 0)
  assert.ok(await $('sampleText').evaluate((el) => el.readOnly))
  assert.equal(await $('own').getAttribute('aria-labelledby'), 'caseTitle')
  await page.evaluate(() => (window.refuse = true))
  await click('take')
  await page.waitForFunction(() => document.activeElement.id === 'sampleText')
  assert.equal(await $('resultCase').innerText(), words.ui.manual)
  assert.deepEqual(await $('sampleText').evaluate((el) => [el.selectionStart, el.selectionEnd]), [
    0,
    single.length,
  ])
  await page.evaluate(() => {
    window.slow = true
    window.refuse = false
  })
  await click('take')
  await page.waitForFunction(() => !!window.pending)
  await fill('works', '반대쪽에서는 잘 보여요.')
  await page.evaluate(() => {
    window.pending()
    window.slow = false
  })
  assert.equal(await $('resultCase').innerText(), '')
  assert.ok((await preview()).endsWith(words.pair))
  await click('take')
  assert.equal(await page.evaluate(() => window.written), await preview())
  assert.equal(await $('resultCase').innerText(), words.ui.copied)
  assert.ok(await $('sampleText').evaluate((el) => el.clientHeight >= el.scrollHeight - 1))
  await press('Escape')
  await page.waitForFunction(
    () => !document.querySelector('#own').open && location.hash === '#ko/polish',
  )
  await click('info')
  await click('makeCase')
  assert.equal(await $('protect').inputValue(), avoid)
  await click('leaveCase')
  assert.ok(await $('help').isVisible())
  await click('close')
  const custom = '편집한 첫 번째 항목'
  await fill('phrase', custom)
  await press('/')
  assert.equal(await focus(), 'phrase')
  await fill('phrase', custom)
  const key = '문턱ㅋㅌQ_13799'
  await fill('search', key)
  await $('search').dispatchEvent('compositionstart')
  await press('Enter')
  assert.ok(!(await isOpen()))
  await $('search').dispatchEvent('compositionend')
  await press('ArrowDown')
  assert.equal(await focus(), 'startCase')
  await press('Enter')
  assert.ok(await isOpen())
  assert.equal(await $('scene').inputValue(), key)
  await fill('protect', avoid)
  await press('Escape')
  await $('own').waitFor({ state: 'hidden' })
  assert.equal(await $('search').inputValue(), key)
  assert.equal(await $('phrase').inputValue(), custom)
  await fill('search', key + 'x')
  await press('Enter')
  assert.equal(await $('scene').inputValue(), key + 'x')
  assert.equal(await $('protect').inputValue(), '')
  await click('leaveCase')
  await fill('search', key)
  await press('Enter')
  assert.equal(await $('protect').inputValue(), avoid)
  await click('leaveCase')
  await $('lang').selectOption('en')
  await fill('search', key)
  await press('Enter')
  assert.equal(await $('protect').inputValue(), '')
  await click('leaveCase')
  for (const [q, next] of [
    ['reticle', 'prompts'],
    ['Bluetooth', 'checks'],
  ]) {
    await fill('search', q)
    await press('ArrowDown')
    assert.equal(await focus(), 'across')
    const label = await $('across').innerText()
    await press('Enter')
    const rows = page.locator('#index .entry')
    assert.ok(label.trim().endsWith(String(await rows.count())))
    assert.equal(await $(next).getAttribute('aria-pressed'), 'true')
    assert.equal(await $('search').inputValue(), q)
    assert.ok(await rows.first().evaluate((r) => r === document.activeElement))
  }
  assert.ok(!page.url().includes(encodeURIComponent(key)))
  await click('clear')
  const actions = await page.evaluate(async (cases) => {
    const $ = (k) => document.getElementById(k)
    const put = (k, v) => {
      $(k).value = v
      $(k).dispatchEvent(new Event(k === 'lang' ? 'change' : 'input', { bubbles: true }))
    }
    let misses = 0,
      opposite = 0
    for (const { id, lang, query, request, control } of cases) {
      if ($('lang').value !== lang) put('lang', lang)
      put('search', query)
      if (!document.querySelector('.entry')) misses++
      if ($('across')) opposite++
      $('startCase').click()
      if ($('scene').value !== query) throw Error('Lost query ' + id)
      put('scene', request)
      put('works', control)
      window.written = null
      await $('take').onclick()
      if (
        !window.written?.startsWith('$realism-lab ' + request) ||
        !window.written.includes(control) ||
        window.written !== $('sampleText').value
      )
        throw Error('Wrong copy ' + id)
      $('own').close()
      if ($('search').value !== query) throw Error('Changed search ' + id)
    }
    return { misses, opposite }
  }, cases)
  copied += cases.length
  misses += actions.misses
  opposite += actions.opposite
  for (const [width, height] of [
    [280, 620],
    [360, 740],
    [740, 320],
    [700, 723],
    [1380, 920],
  ]) {
    await page.setViewportSize({ width, height })
    for (const size of [100, 200]) {
      await page.evaluate((size) => (document.documentElement.style.fontSize = size + '%'), size)
      for (const tag of tags) {
        await $('lang').selectOption(tag)
        await click('info')
        await click('makeCase')
        const over = await page.evaluate(() => {
          const root = document.getElementById('own')
          const box = root.getBoundingClientRect()
          const checks = [
            root,
            ...root.querySelectorAll('.testSheet,label,textarea,button,h2,.dialogtop'),
          ]
          const count = checks
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.id || el.tagName)
          if (
            box.left < -1 ||
            box.right > innerWidth + 1 ||
            box.bottom > innerHeight + 1 ||
            box.top < -1
          )
            count.push('screen')
          for (const el of root.querySelectorAll('textarea'))
            if (!el.labels[0]?.textContent.trim()) count.push(el.id)
          return count
        })
        assert.deepEqual(over, [], [tag, width, height, size, over].join(' '))
        await click('leaveCase')
        await click('close')
        layouts++
      }
    }
  }
  await page.setViewportSize({ width: 360, height: 711 })
  await page.evaluate(() => (document.documentElement.style.fontSize = '100%'))
  await $('lang').selectOption('ko')
  await click('browse')
  await fill('search', key)
  await click('startCase')
  assert.equal(await $('protect').inputValue(), avoid)
  await click('leaveCase')
  assert.ok(await $('drawer').isVisible())
  await click('done')
  assert.deepEqual(requests, [])
  await page.reload()
  await click('info')
  await click('makeCase')
  assert.equal(await $('protect').inputValue(), '')
  await page.close()
}
try {
  await exercise(local)
  await exercise(web)
  assert.deepEqual(errors, [])
  assert.deepEqual([copied, layouts], [72, 180])
  console.log(engine, { layouts, copied, misses, opposite })
} finally {
  await browser.close()
}
