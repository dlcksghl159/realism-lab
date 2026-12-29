/** One set of stable prompt IDs and study targets, shared with the home page. */
import assert from 'node:assert/strict'
import { readFile, stat, readdir } from 'node:fs/promises'
import { lessons, picture } from '../../docs/lessons.js'

export const git = 'https://github.com/dlcksghl159/realism-lab'
export const site = 'https://dlcksghl159.github.io/realism-lab/'
export const file = (key) => new URL('../../' + key, import.meta.url)
export const read = (key) => readFile(file(key), 'utf8')
export const htmlName = (tag) => (tag === 'en' ? 'index' : tag) + '.html'
export const number = (i) => String(i).padStart(2, '0')
const text = (s) => s.replace(/\s+/g, ' ').trim().replaceAll('&amp;', '&')
const json = async (key) => JSON.parse(await read(key))
const english = await json('web/prompts/words/en.json')
const home = await read('docs/index.html')
const directory = [
  ...home.matchAll(
    /<button\s+data-page="([\w-]+)"\s+data-group="(\w+)"\s+data-still="([\w/-]+)"[^>]*>([^<]+)<svg/g,
  ),
]
const topicNames = [...home.matchAll(/<button data-topic="(\w+)"[^>]*>([^<]+)/g)]
const slots = Object.keys(english.groups)
assert.deepEqual(
  topicNames.map((m) => m[1]),
  slots,
)
assert.deepEqual(
  directory.map((m) => m[1]),
  Object.keys(lessons),
)
assert.equal(slots.length, 15)
assert.equal(directory.length, 90)
assert.equal(text(home.match(/id="prompt">([^<]+)/)[1]), '$realism-lab ' + lessons.controls[3])
const approved = await json('web/reed/editions.json')
const ready = await readdir(file('web/prompts/words/'))
export const languages = {}
for (const tag of Object.keys(approved)) {
  assert(ready.includes(tag + '.json'), 'Missing prompt edition for ' + tag)
  const { name, short } = await json('web/reed/words/' + tag + '.json')
  languages[tag] = { name, short }
}

assert.equal(ready.filter((k) => k.endsWith('.json')).length, Object.keys(languages).length)
const base = directory.map(([, id, group, still, label], i) => {
  assert.equal(group, slots[Math.floor(i / 6)])
  assert.match(id, /^[a-z][a-z0-9-]*$/)
  const [, , , prompt, href] = lessons[id]
  const image = picture(id, group, still)
  return { id, group, image, label: text(label).replace(/\.$/, ''), n: number(i + 1), prompt, href }
})

function target(href, tag) {
  if (href.startsWith(git + '/blob/main/')) return href
  assert(!href.startsWith('/') && !href.includes(':'), href)
  return tag === 'en' ? href : href.replace(/^reed\/(film|model)\.html/, 'reed/$1.' + tag + '.html')
}

export async function edition(tag) {
  assert(Object.hasOwn(languages, tag))
  const trans = tag === 'en' ? english : await json('web/prompts/words/' + tag + '.json')
  const { ui, groups, items } = trans
  assert.deepEqual(Object.keys(groups), slots, tag)
  assert.deepEqual(Object.keys(ui), Object.keys(english.ui), tag)
  if (tag !== 'en') assert.deepEqual(Object.keys(items), Object.keys(lessons), tag)
  const work = new Set(),
    labels = new Set()
  const issues = base.map((entry) => {
    const { id, href } = entry
    const [label, prompt] = items?.[id] ?? [entry.label, entry.prompt]
    if (items) {
      assert.equal(items[id].length, 2, id)
      assert.notEqual(label, entry.label, id)
      assert.notEqual(prompt, entry.prompt, id)
    }
    labels.add(label)
    work.add(prompt)
    assert(prompt.length > 30 && !prompt.includes('$realism-lab'), id)
    const link = target(href, tag)
    const local = link.startsWith(git + '/blob/main/') ? link.slice((git + '/blob/main/').length) : null
    return {
      ...entry,
      label,
      command: '$realism-lab ' + prompt,
      topic: groups[entry.group],
      destination: local ? link : '../' + link,
      markdown: local ? '../../' + local : site + link,
      action: local ? ui.read : ui.demo,
    }
  })
  assert.equal(work.size, base.length)
  assert.equal(labels.size, base.length)
  for (const term of [...work, ...labels, ...Object.values(groups), ...Object.values(ui)]) {
    assert.equal(typeof term, 'string')
    assert(
      term.trim() && term === term.trim() && !/[\u0000-\u001f\uFFFD<>|`]/u.test(term),
      tag + ': ' + term,
    )
  }
  const paths = new Set()
  for (const it of issues) {
    paths.add('docs/' + it.image)
    const href = it.markdown
    const name = href.startsWith(site) ? 'docs/' + href.slice(site.length) : href.slice(6)
    const path = name.split(/[?#]/)[0]
    paths.add(path.endsWith('/') ? path + (path.startsWith('docs/') ? 'index.html' : 'README.md') : path)
  }
  for (const path of paths) assert((await stat(file(path))).isFile(), path)
  return {
    tag,
    ui,
    groups,
    issues,
    languages,
    install: git + (tag === 'en' ? '' : '/blob/main/i18n/' + tag + '/README.md') + '#install',
  }
}
