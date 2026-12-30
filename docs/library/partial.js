/** Optional character overlap after an empty search. Each overlap can be inspected. */
import { normalize } from './edition.js'
const dictionaries = new WeakMap()
function* windows(input) {
  const runs = input.match(
    /[\p{Script=Hangul}\p{Script=Katakana}\p{Script=Hiragana}\p{Script=Han}ー]+|\p{Script=Latin}+/gu,
  )
  for (const run of runs || []) {
    const chars = Array.from(run)
    const length = /^\p{Script=Latin}/u.test(run) ? 4 : 2
    for (let i = 0; i + length <= chars.length; i++) yield chars.slice(i, i + length).join('')
  }
}

function dictionary(rows, translations) {
  const key = translations || rows
  if (dictionaries.get(key)?.rows === rows) return dictionaries.get(key).index
  const index = new Map()
  for (const row of rows) {
    const local = translations?.get(row.id)
    const title = new Set(windows(local?.heading ?? normalize(row.tag)))
    const body = windows(local?.body ?? normalize(row.en))
    for (const fragment of new Set([...title, ...body])) {
      if (!index.has(fragment)) index.set(fragment, [])
      index.get(fragment).push([row, title.has(fragment) ? 3 : 1])
    }
  }
  dictionaries.set(key, { rows, index })
  return index
}

// Show longer shared strings when consecutive windows are contiguous in both texts.
export function excerpts(q, row, table, words) {
  const local = table?.get(row.id)
  const fields = [local?.heading ?? normalize(row.tag), local?.body ?? normalize(row.en)]
  const needle = normalize(q)
  const result = []
  for (const word of words) {
    const last = result.at(-1)
    const pieces = Array.from(word)
    const more = last + pieces.at(-1)
    if (
      last &&
      last.endsWith(pieces.slice(0, -1).join('')) &&
      needle.includes(more) &&
      fields.some((field) => field.includes(more))
    )
      result[result.length - 1] = more
    else result.push(word)
  }
  return result.slice(0, 5).join(' · ')
}

export function partial(rows, { q = '', topic, lang, scope }, translations) {
  const phrase = normalize(q)
  if (!phrase || /^[nvpq]\d+$/.test(phrase)) return []
  const query = new Set(windows(phrase))
  if (!query.size) return []
  const index = dictionary(rows, translations)
  const byRow = new Map()
  for (const word of query) {
    const contains = index.get(word) || []
    const weight = Math.floor(4096 / (5 + contains.length))
    for (const [row, boost] of contains) {
      if (
        (topic && row.topic !== topic) ||
        (lang && row.lang !== lang) ||
        (scope && row.kind !== scope)
      )
        continue
      if (!byRow.has(row)) byRow.set(row, { row, score: 0, words: [] })
      const item = byRow.get(row)
      item.score += boost * weight
      item.words.push(word)
    }
  }
  // Keep file order on a tie even when matches enter the map in a different order.
  return rows
    .filter((r) => byRow.has(r))
    .map((r) => byRow.get(r))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
}
