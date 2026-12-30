/** Match a symptom using the original guide, the same filter with more exercises,
 * the two candidate orders, prompts, or the optional wider index.
 */
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { data } from '../../skills/realism-lab/scripts/start.mjs'
import { index, catalogue, tags } from '../../skills/realism-lab/scripts/find.mjs'
import { prepareList } from '../../skills/realism-lab/scripts/reader.mjs'
import { historical } from '../first-route/snapshot.mjs'

const old = new URL('./baseline.json', import.meta.url)
export const methods = ['before', 'plus', 'ranked', 'stable', 'wide', 'old-prompts', 'prompts']
export const fixed = ['en', 'ko', 'zh-Hans', 'ja', 'fr', 'pt-BR', 'zh-Hant', 'de', 'es']
const number = (n) => String(n).padStart(2, '0')

// Matches the Checks and Prompts lists in fbc1a4b. Test against the browser too.
function original(guide, language, mode, more = {}) {
  const fold = (s) =>
    s
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replaceAll('ß', 'ss')
      .replace(/[\s\-·.,_()/]+/g, '')
  const initials = (s) =>
    Array.from(s)
      .map((c) => {
        const n = c.charCodeAt(0) - 0xac00
        return n >= 0 && n < 11172 ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n / 588)] : c
      })
      .join('')
  const prompt = mode === 'prompt'
  const local = guide.editions[language]
  const keys = Object.keys(prompt ? guide.routes : { ...guide.map, ...more })
  const fields = (tag, id) => {
    const book = guide.editions[tag]
    return prompt ? book.items[id] : book.checks[id] || book.exercises[id]
  }
  const entries = keys.map((id, i) => {
    const ch = prompt ? guide.routes[id][0] : guide.map[more[id] || id]
    const [title, test] = fields(language, id)
    const terms = [id, ...fields(language, id), local.sections[ch], number(i + 1)]
    if (language !== 'en') terms.push(...fields('en', id))
    if (language === 'ko') terms.push(initials(terms.join(' ')))
    return { id, title, test, hay: terms.map(fold) }
  })
  return (q) => {
    const lookup = q.trim().split(/\s+/).filter(Boolean).map(fold)
    return entries.filter((row) => lookup.every((term) => row.hay.some((v) => v.includes(term))))
  }
}

export async function prepare(tag) {
  const snapshot = await historical(tag, old)
  const before = snapshot.guide
  const { guide: now } = await data(tag)
  for (const t of [tag, 'en']) before.editions[t].exercises = now.editions[t].exercises
  const lookups = {
    before: original(before, tag, 'check'),
    plus: original(before, tag, 'check', now.exercises),
    ranked: prepareList(now, tag, 'check', 'ranked').search,
    stable: prepareList(now, tag, 'check', 'stable').search,
    wide: index(catalogue(snapshot, tag), tag),
    'old-prompts': original(before, tag, 'prompt'),
    prompts: prepareList(now, tag, 'prompt', 'stable').search,
  }
  assert.deepEqual(Object.keys(lookups), methods)
  return (method, q) =>
    lookups[method](q)
      .slice(0, 3)
      .map(({ id, key, title, test }) => ({ id: key || id, title, test }))
}

export async function fingerprints() {
  const hashes = {}
  const inputs = [
    'plan.md',
    'collection.md',
    'baseline.json',
    'lists.mjs',
    '../first-route/snapshot.mjs',
    '../../skills/realism-lab/scripts/find.mjs',
    '../../skills/realism-lab/scripts/reader.mjs',
  ]
  const hash = (text) => createHash('sha256').update(text).digest('hex')
  for (const p of inputs) {
    const text = await readFile(new URL(p, import.meta.url), 'utf8')
    hashes[p] = hash(text.replaceAll('\r\n', '\n'))
  }
  const { guide } = await data('en')
  const { map, routes, exercises, editions } = guide
  for (const lang of tags) {
    const { sections, checks, items, exercises: tests } = editions[lang]
    hashes[lang] = hash(JSON.stringify({ map, routes, exercises, sections, checks, items, tests }))
    await historical(lang, old)
  }
  return hashes
}
