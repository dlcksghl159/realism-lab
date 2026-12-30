/** Input is a JSON array on stdin. Print neutral titles and tests as well as the keys. */
import { historical as data } from './snapshot.mjs'
import { index, catalogue } from '../../skills/realism-lab/scripts/find.mjs'
import { readFileSync } from 'node:fs'
const input = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''))
// Match the prompt index at the original freeze, before the reader changed.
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
      const code = c.charCodeAt(0) - 0xac00
      return code >= 0 && code < 11172
        ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(code / 588)]
        : c
    })
    .join('')
function prompts(guide, language) {
  const words = guide.editions[language]
  const rows = Object.keys(guide.routes).map((id, i) => {
    const terms = [
      id,
      ...words.items[id],
      words.sections[guide.routes[id][0]],
      String(i + 1).padStart(2, '0'),
    ]
    if (language !== 'en') terms.push(...guide.editions.en.items[id])
    if (language === 'ko') terms.push(initials(terms.join(' ')))
    return { id, hay: terms.map(fold) }
  })
  return (q) => {
    const lookup = q.trim().split(/\s+/).filter(Boolean).map(fold)
    return rows
      .filter((row) => lookup.every((term) => row.hay.some((v) => v.includes(term))))
      .slice(0, 3)
      .map((r) => 'prompt/' + r.id)
  }
}
const output = {}
for (const tag of new Set(input.map((row) => row.edition))) {
  const content = await data(tag)
  const catalog = catalogue(content, tag)
  if (catalog.length !== 1184) throw Error('Changed corpus ' + catalog.length)
  const byId = new Map(catalog.map((r) => [r.key, r]))
  const find = index(catalog, tag)
  const old = index(
    catalog.filter((r) => !r.key.startsWith('test/')),
    tag,
  )
  const browse = prompts(content.guide, tag)
  for (const row of input.filter((r) => r.edition === tag)) {
    const id = row.id + '/' + row.mode
    const result = {
      notes: row.notes,
      prompts: browse(row.query),
      candidate: find(row.query).map((r) => r.key),
      without: old(row.query).map((r) => r.key),
    }
    const items = {}
    for (const k of new Set(Object.values(result).flat())) {
      const { title, test } = byId.get(k)
      items[k] = [title, test]
    }
    output[id] = { result, items }
  }
}
console.log(JSON.stringify(output))
