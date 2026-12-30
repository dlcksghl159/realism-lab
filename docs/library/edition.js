/** The original rows keep all source and review information. A TSV adds just a title and exercise. */
import { find } from './catalog.js'
import { phrases } from './phrases.js'

export const line = (template, fields) => template.replace(/\{([a-z]+)\}/g, (_, key) => fields[key])

export function normalize(s) {
  // Retain voiced kana, Hangul syllables and other distinguishing marks.
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\p{Script=Latin}/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim()
}

export function readEdition(text, rows) {
  const lines = text.replaceAll('\r\n', '\n').trimEnd().split('\n')
  if (lines.shift() !== 'id\ttitle\ttest' || lines.length !== rows.length)
    throw Error('Wrong notebook size')
  const data = new Map()
  for (const [i, raw] of lines.entries()) {
    const fields = raw.split('\t')
    const [id, title, test] = fields
    if (fields.length !== 3 || !title || !test || id !== rows[i].id || data.has(id))
      throw Error('Mismatched note at row ' + (i + 2))
    data.set(id, { title, test, heading: normalize(title), body: normalize(test) })
  }
  return data
}

// Keep literal and technical matches available when a term has multiple meanings.
const terms = new Map()
for (const [english, ...aliases] of phrases) {
  for (const phrase of aliases) {
    const normalized = normalize(phrase)
    if (normalized !== normalize(english)) terms.set(normalized, english)
  }
}

export function search(rows, params, translations, shortcuts) {
  const matches = original(rows, params, translations, shortcuts)
  const query = normalize(params.q || '')
  if (!query || /^[nvpq]\d+$/.test(query)) return matches
  const exact = translations
    ? (shortcuts.has(query) ? find(rows, { ...params, q: '' }) : matches).filter(
        (r) => translations.get(r.id)?.heading === query,
      )
    : []
  const keyword = terms.get(query)
  const broader = keyword ? find(rows, { ...params, q: keyword }) : []
  if (!exact.length && !broader.length) return matches
  return [...new Map([...exact, ...matches, ...broader].map((r) => [r.id, r])).values()]
}

export function original(rows, params, translations, shortcuts) {
  const needle = normalize(params.q || '')
  if (!translations || !needle || /^[nvpq]\d+$/.test(needle)) return find(rows, params)
  const alias = shortcuts.get(needle)
  if (alias) return find(rows, { ...params, q: alias })
  const words = needle.split(' ')
  const normal = find(rows, params)
  const ranked = []
  const found = new Set()
  for (const r of rows) {
    if (
      (params.topic && r.topic !== params.topic) ||
      (params.scope && r.kind !== params.scope) ||
      (params.lang && r.lang !== params.lang)
    )
      continue
    const local = translations.get(r.id)
    if (!local) continue
    const { heading, body } = local
    let score =
      heading === needle ? 1000 : heading.includes(needle) ? 80 : body.includes(needle) ? 8 : 0
    let hit = false,
      valid = true
    for (const word of words) {
      if (heading.includes(word)) {
        score += 10
        hit = true
      } else if (body.includes(word)) {
        score += 2
        hit = true
      } else if (!(r.keys.includes(word) || r.title.includes(word) || r.body.includes(word))) {
        valid = false
        break
      }
    }
    if (valid && hit) {
      ranked.push({ r, score })
      found.add(r.id)
    }
  }
  ranked.sort((a, b) => b.score - a.score)
  return [...ranked.map((x) => x.r), ...normal.filter((r) => !found.has(r.id))]
}

export function makePrompt(ui, record, data) {
  return (
    '$realism-lab ' +
    line(ui.prompt, {
      id: record.id,
      title: data?.title ?? record.tag,
      path: 'references/' + record.guide + '.md',
      test: data?.test ?? record.en,
    })
  )
}
