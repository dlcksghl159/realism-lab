/**
 * Cross-check each printed title against the actual browser lists and the
 * installed CLI. Check the fine-aim example against an independent equation.
 */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { prepareReader } from '../skills/realism-lab/scripts/start.mjs'
import { tags } from '../skills/realism-lab/scripts/find.mjs'
import { readFile } from 'node:fs/promises'

const local = new URL('../skills/realism-lab/scripts/guide.html', import.meta.url).href
const web = new URL('guide/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8')
const tests = {
  en: ['one stick', 'two controllers', 'Bluetooth'],
  ko: ['스틱 하나', '패드 두 개', '블루투스'],
  ja: ['スティック1本', '再接続', 'Bluetooth'],
  'zh-Hans': ['一根摇杆', '手柄重连', '蓝牙'],
  'zh-Hant': ['同一支搖桿', '手把重新連線', '藍牙'],
  es: ['una sola palanca', 'mandos intercambiados', 'Bluetooth'],
  'pt-BR': ['um analogico', 'controles trocam', 'Bluetooth'],
  de: ['ein Stick', 'vertauschte Controller', 'Bluetooth'],
  fr: ['un seul stick', 'manettes inversees', 'Bluetooth'],
}
const inputs = {}
for (const tag of tags) {
  const file = await read('skills/realism-lab/references/starts/' + tag + '.tsv')
  const extras = file
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split('\t'))
  const data = JSON.parse(await read('web/prompts/field/' + tag + '.json'))
  const book = JSON.parse(
    (await read('skills/realism-lab/scripts/guide.html'))
      .split('<script id="data" type="application/json">')[1]
      .split('</script>')[0],
  )
  const original = Object.entries(data.checks).map(([id, [title]]) => [id, title])
  const list = [...original, ...extras.map(([id, title]) => ['t-' + id, title])]
  const examples = Object.entries(book.editions[tag].items).map(([id, [title]]) => [id, title])
  assert.deepEqual([list.length, examples.length], [95, 90])
  const pairs = tests[tag].map((q, i) => [['t-stick', 't-pads', 't-lag'][i], q])
  const issues = [...list, ...pairs]
  inputs[tag] = { checks: issues, prompts: examples }
  for (const [id, payload] of Object.entries(inputs[tag])) {
    const mode = id === 'checks' ? 'check' : 'prompt'
    const find = await prepareReader(tag, mode)
    for (const [key, query] of payload) {
      const first = find(query)[0]
      const hash = '#' + tag + '/' + (mode === 'prompt' ? 'q-' : '') + key
      assert.equal(first?.link, 'scripts/guide.html' + hash, tag + ' · ' + query + ' · ' + first?.link)
    }
  }
}
async function inspect(url, fragment) {
  const page = await browser.newPage({ viewport: { width: 1350, height: 825 } })
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto(url + '#' + fragment)
  await page.waitForFunction(() => document.querySelector('#title').textContent.length > 0)
  return page
}
async function known(url) {
  const page = await inspect(url, 'en/visits')
  const submitted = await page.evaluate((inputs) => {
    const $ = (id) => document.getElementById(id)
    const probe = (el, t) => {
      el.value = t
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    let n = 0
    for (const [lang, lists] of Object.entries(inputs)) {
      $('lang').value = lang
      $('lang').dispatchEvent(new Event('change'))
      for (const [kind, items] of Object.entries(lists)) {
        probe($('search'), '')
        $(kind).click()
        for (const [expected, title] of items) {
          probe($('search'), title)
          const first = $('index').querySelector('.entry')?.dataset.id
          if (first !== expected) throw Error(lang + ' ' + kind + ' ' + title + ' ' + first)
          n++
        }
      }
    }
    return n
  }, inputs)
  assert.equal(submitted, 9 * (95 + 90 + 3))
  await page.close()
}
async function drafts(url) {
  const page = await inspect(url, 'ko/t-stick')
  assert.match(await page.locator('h1').innerText(), /스틱 하나/)
  await page.locator('#phrase').fill('Independent action')
  await page.locator('#lang').selectOption('en')
  assert.match(await page.locator('#phrase').inputValue(), /Hold forward/)
  assert.match(await page.locator('#ref').getAttribute('href'), /access\.md$/)
  await page.locator('#lang').selectOption('ko')
  assert.equal(await page.locator('#phrase').inputValue(), 'Independent action')
  const query = page.locator('#search')
  await query.fill('스틱 하나'.normalize('NFD'))
  assert.equal(await page.locator('.entry[data-id=surface]').count(), 0)
  assert.equal(await page.locator('.entry').first().getAttribute('data-id'), 't-stick')
  await query.fill('플라스틱')
  assert.equal(await page.locator('.entry').first().getAttribute('data-id'), 'surface')
  await query.fill('패드 두 개')
  await query.press('Enter')
  assert.match(page.url(), /#ko\/t-pads$/)
  await page.locator('#moreTests button[data-id=controls]').click()
  assert.equal(await query.inputValue(), '')
  assert.match(page.url(), /#ko\/controls$/)
  await page.locator('#moreTests button[data-id=t-pads]').click()
  assert.match(page.url(), /#ko\/t-pads$/)
  await page.close()
}
async function dial(url) {
  const page = await inspect(url, 'ko/q-deadzone')
  assert.ok(await page.locator('#fine').isVisible())
  assert.match(await page.locator('#ref').getAttribute('href'), /look\.md$/)
  const all = await page.evaluate(() => {
    const $ = (id) => document.getElementById(id)
    return Array.from({ length: 360 }, (_, i) => {
      $('direction').value = i
      $('direction').dispatchEvent(new Event('input'))
      return [$('firstReading').textContent, $('secondReading').textContent, $('tool').hash]
    })
  })
  let off = 0
  for (const [i, [a, b, jump]] of all.entries()) {
    const pos = (Math.PI * i) / 180
    const x = Math.cos(pos) * 0.25,
      y = Math.sin(pos) * 0.25
    const once = (c) => (Math.sign(c) * Math.max(0, Math.abs(c) - 0.18)) / 0.76
    const angle = Math.round((Math.atan2(once(y), once(x)) * 180) / Math.PI)
    const moving = once(x) !== 0 || once(y) !== 0
    assert.equal(a, i + '°')
    assert.equal(b, moving ? ((angle + 360) % 360) + '°' : '움직임 없음')
    assert.equal(jump, '#ko/fine/' + i)
    if (!moving) off++
  }
  assert.equal(off, 12)
  for (const [i, delta] of [
    [42, '오차 42.0°'],
    [45, '무반응'],
    [0, '오차 0.0°'],
  ]) {
    await page.locator('[data-turn="' + i + '"]').click()
    const href = await page.locator('#tool').getAttribute('href')
    const target = new URL(href, page.url())
    assert.ok(target.href.endsWith((url === local ? 'stick.html' : 'look/') + '#ko/fine/' + i))
    const to = await browser.newPage()
    await to.goto(target.href)
    assert.equal(await to.locator('#lang').inputValue(), 'ko')
    assert.equal(await to.locator('#delta').textContent(), delta)
    assert.equal(await to.locator('#point').inputValue(), String(i + 1))
    assert.equal(await to.locator('#sample').inputValue(), 'circle')
    await to.locator('[data-map=radial]').first().click()
    assert.equal(await to.locator('#delta').textContent(), '오차 0.0°')
    await to.close()
  }
  await page.locator('#direction').press('ArrowRight')
  assert.equal(await page.locator('#bearing').textContent(), '1°')
  await page.locator('#lang').selectOption('fr')
  assert.equal(await page.locator('#bearing').textContent(), '1°')
  assert.match(await page.locator('#tool').getAttribute('href'), /#fr\/fine\/1$/)
  await page.locator('#next').click()
  assert.equal(await page.locator('#fine').isVisible(), false)
  assert.equal(await page.locator('#plate').isVisible(), true)
  assert.ok(!(await page.locator('#tool').getAttribute('href')).includes('fine/'))
  await page.close()
}
async function sizing(url) {
  const page = await inspect(url, 'en/q-deadzone')
  let n = 0
  for (const width of [320, 375, 641, 768, 1112, 1366]) {
    await page.setViewportSize({ width, height: 780 })
    await page.evaluate(() => document.fonts.ready)
    n += await page.evaluate((tags) => {
      const $ = (id) => document.getElementById(id)
      let n = 0
      for (const size of [100, 200]) {
        document.documentElement.style.fontSize = size + '%'
        for (const lang of tags) {
          $('lang').value = lang
          $('lang').dispatchEvent(new Event('change'))
          const tops = []
          for (const key of [42, 45, 0, 90]) {
            document.querySelector('[data-turn="' + key + '"]').click()
            for (const node of [
              document.documentElement,
              document.body,
              $('fine'),
              $('direction'),
              ...document.querySelectorAll('#fine button,#fine output,#fine b,#note,.refs a'),
            ]) {
              if (node.scrollWidth > node.clientWidth + 2)
                throw Error([
                  lang,
                  key,
                  innerWidth,
                  size,
                  node.id || node.outerHTML.slice(0, 60),
                  'width',
                  node.scrollWidth,
                  node.clientWidth,
                ])
            }
            tops.push($('direction').getBoundingClientRect().y)
          }
          if (Math.max(...tops) - Math.min(...tops) > 1)
            throw Error([lang, innerWidth, size, 'slider moved', tops])
          n++
        }
      }
      return n
    }, tags)
  }
  assert.equal(n, 108)
  await page.close()
}
try {
  for (const url of [local, web]) {
    await known(url)
    await drafts(url)
    await dial(url)
  }
  await sizing(web)
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'both guide copies match all 1,665 CLI title lookups and 27 short phrases. Two complete heading sweeps, six linked samples and 108 layouts verified.',
  )
} finally {
  await browser.close()
}
