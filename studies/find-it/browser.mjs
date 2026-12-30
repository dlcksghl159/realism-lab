/** Run the frozen texts in a browser. Uses files from two named commits only. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { openBrowser, engine } from '../../tests/engines.mjs'
const root = fileURLToPath(new URL('../../', import.meta.url))
const get = async (name) => {
  const text = await readFile(new URL(name + '.tsv', import.meta.url), 'utf8')
  const [header, ...lines] = text.trimEnd().split(/\r?\n/)
  return lines.map((s) => Object.fromEntries(s.split('\t').map((v, i) => [header.split('\t')[i], v])))
}
const oldRef = 'fbc1a4b8f38d1f9d2d0aeca7fb33ec77ceba99fa'
const changed = 'd1a12459755b530276294397ba6a81bb6af4e4a3'
function getReader(ref, digest) {
  const b = execFileSync('git', ['show', ref + ':skills/realism-lab/scripts/guide.html'], {
    cwd: root,
    maxBuffer: 2e6,
  })
  assert.equal(createHash('sha256').update(b).digest('hex'), digest)
  const html = b.toString('utf8')
  const body = html.split('<script id="data" type="application/json">')[1].split('</script>')[0]
  return { html, body, model: JSON.parse(body) }
}
const before = getReader(oldRef, 'a192357ad55e15c8dcb39cdbe174d67a415178716a1496fa179545da4cf4c7f9')
const current = getReader(changed, 'f8d5e0d9992e75ca5f8b3051296575048f39c922ed74b31396dc279cbc24d922')
const questions = await get('questions')
const lists = await get('lists')
const sentences = await get('sentences')
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
async function check(data, methods) {
  const page = await browser.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setContent(data)
  const found = await page.evaluate(
    ({ questions, methods }) => {
      const out = {}
      const el = (id) => document.getElementById(id)
      for (const method of methods) {
        el(method.endsWith('prompts') ? 'prompts' : 'checks').click()
        for (const { id, tag, query, request } of questions) {
          if (el('lang').value !== tag) {
            el('lang').value = tag
            el('lang').dispatchEvent(new Event('change', { bubbles: true }))
          }
          const run = (term) => {
            el('search').value = term
            el('search').dispatchEvent(new Event('input', { bubbles: true }))
            return Array.from(
              document.querySelectorAll('#index button.entry'),
              (b) => b.dataset.id,
            ).slice(0, 3)
          }
          out[id + '/' + method] = [run(query), run(request).length]
        }
      }
      return out
    },
    { questions, methods },
  )
  for (const method of methods)
    for (const q of questions) {
      const ids = lists
        .filter((r) => r.method === method && r.question === q.id && r.key !== '-')
        .map((r) => r.key)
      const count = sentences.find((r) => r.question === q.id && r.method === method).returned
      assert.deepEqual(found[q.id + '/' + method], [ids, Number(count)], q.id + ' ' + method)
    }
  await page.close()
}
try {
  await check(before.html, ['before', 'old-prompts'])
  await check(current.html, ['stable', 'prompts'])
  // Only the list order changes in this comparison.
  assert.equal(current.model.order, 'stable')
  current.model.order = 'ranked'
  await check(
    current.html.replace(current.body, () => JSON.stringify(current.model)),
    ['ranked'],
  )
  // Counterfactual. Use the old reader with the same 33 extra titles and bodies appended.
  for (const [id, ref] of Object.entries(current.model.exercises)) {
    before.model.map[id] = before.model.map[ref]
    for (const [tag, e] of Object.entries(before.model.editions))
      e.checks[id] = current.model.editions[tag].exercises[id]
  }
  await check(
    before.html.replace(before.body, () => JSON.stringify(before.model)),
    ['plus'],
  )
  assert.deepEqual(errors, [])
  console.log(engine, 6 * questions.length * 2, 'browser searches match the saved results.')
} finally {
  await browser.close()
}
