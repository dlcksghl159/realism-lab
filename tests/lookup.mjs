/** Exercise the optional partial list and keyboard path in all reading editions. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openBrowser, engine } from './engines.mjs'
const root = new URL('library/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const read = (file) =>
  readFileSync(new URL('../studies/lookup/' + file, import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split('\t'))
const probes = read('fragments.tsv')
const ids = (page) => page.locator('#list .note').evaluateAll((all) => all.map((b) => b.dataset.id))
const symptom = read('queries.tsv').find((row) => row[0] === 'q291')[1]
const browser = await openBrowser()
const page = await browser.newPage({ viewport: { width: 320, height: 700 }, reducedMotion: 'reduce' })
const error = []
page.on('pageerror', (e) => error.push(e.message))
page.on('response', (r) => {
  if (r.status() >= 400) error.push(r.url())
})
page.setDefaultTimeout(15000)
const noOverflow = async (id) => {
  const outside = await page.evaluate(() =>
    [...document.querySelectorAll('#results,#partial,#overlap,#count,.fragments')]
      .filter((el) => el.offsetWidth && el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.id || el.className),
  )
  assert.deepEqual(outside, [], id)
}
try {
  for (const tag of ['en', ...new Set(probes.map((p) => p[1]))]) {
    const item = probes.find(
      ([goal, code, , orig, , rare]) => code === tag && goal !== '-' && orig === '-' && rare !== '-',
    )
    const query = tag === 'en' ? 'camera jolts abruptly' : item[2]
    const url = new URL(tag === 'en' ? './' : tag + '.html', root)
    url.searchParams.set('q', query)
    await page.goto(url.href)
    const more = page.locator('#partial')
    await more.waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.deepEqual(await ids(page), [])
    await noOverflow(tag)
    await page.locator('#q').press('Enter')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'partial')
    await more.press('Enter')
    await page.locator('#overlap').waitFor()
    const matches = await ids(page)
    assert(matches.length && matches.length <= 4, tag)
    if (item) assert.deepEqual(matches, item[5].split(','))
    assert.equal(await page.evaluate(() => document.activeElement.id), 'row-' + matches[0])
    assert.equal(new URL(page.url()).searchParams.get('partial'), '1')
    assert.equal(await page.locator('small.fragments').count(), matches.length)
    await noOverflow(tag)
    // Some browser drivers append another entry on reload. Isolate history from reload.
    await page.goBack()
    await more.waitFor()
    assert.deepEqual(await ids(page), [])
    await page.goForward()
    await page.locator('#overlap').waitFor()
    assert.deepEqual(await ids(page), matches)
    await page.reload()
    await page.locator('#overlap').waitFor()
    assert.deepEqual(await ids(page), matches)
    await page.locator('#q').fill('p99999')
    await page.locator('#empty').waitFor()
    assert(await more.isHidden())
    assert(await page.locator('#overlap').isHidden())
  }
  await page.setViewportSize({ width: 1370, height: 864 })
  await page.goto(new URL('ko.html?q=' + encodeURIComponent(symptom) + '&partial=1', root).href)
  await page.locator('#overlap').waitFor()
  const expected = await ids(page)
  assert.equal(expected[0], 'q291')
  assert((await page.locator('small.fragments').first().innerText()).includes('손전등을'))
  await page.selectOption('#edition', 'fr')
  await page.waitForURL('**/fr.html?**')
  await page.locator('#overlap').waitFor()
  assert.equal(new URL(page.url()).searchParams.get('in'), 'ko')
  assert.deepEqual(await ids(page), expected)
  assert.equal(await page.locator('.fragments').first().getAttribute('lang'), 'ko')
  await page.selectOption('#lang', 'ko')
  await page.locator('#empty').waitFor()
  if (await page.locator('#partial').isVisible()) {
    await page.locator('#partial').click()
    assert(!(await ids(page)).includes('q291'))
    assert(
      (await page.locator('.author small:not(.fragments)').allTextContents()).every((text) =>
        text.endsWith('KO'),
      ),
    )
  }
  await page.goto(new URL('ko.html?q=' + encodeURIComponent('자막') + '&lang=en&partial=1', root).href)
  await page.locator('#row-p386').waitFor()
  assert.equal((await ids(page))[0], 'p386')
  assert(await page.locator('#overlap').isHidden())
  assert(await page.locator('#partial').isHidden())
  assert.deepEqual(error, [])
  console.log(
    engine,
    '9 optional lists, keyboard, history, reload, missing IDs, edition and filter changes',
  )
} finally {
  await browser.close()
}
