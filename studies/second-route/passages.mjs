// Standalone English passage comparison. No install or network access.
const cap = 620
function clean(line) {
  return line
    .replace(/^\s*(?:[-*+>]|\d+\.)\s+/u, '')
    .replace(/!?\[([^\]]*)\]\((?:[^()\s]|\([^)]*\))*\)/gu, '$1')
    .replace(/<https?:\/\/[^>]+>/gu, '')
    .replace(/`+|\*{2,}/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
}

function pieces(text) {
  const result = []
  while (text.length > cap) {
    const head = text.slice(0, cap + 1)
    const ends = [...head.matchAll(/[.?!]\s/g)]
    const last = ends.at(-1)
    const at = last && last.index >= cap / 2 ? last.index + 1 : head.lastIndexOf(' ') || cap
    const split = at < 1 ? cap : at
    result.push(text.slice(0, split))
    text = text.slice(split).trim()
  }
  if (text) result.push(text)
  return result
}

// The line points to the start of the source paragraph or row, including any text before a split.
export function extract(route, markdown) {
  const records = []
  const heading = []
  let pending = [],
    fenced = '',
    paragraph = '',
    start = 0,
    table = '',
    inComment = false
  function flush() {
    if (!pending.length) return
    records.push({
      route,
      line: pending[0].line,
      title: heading.filter(Boolean).join(' · ') || route,
      test: pending.map((x) => x.body).join(' '),
    })
    pending = []
  }
  function pack(text, line) {
    for (const body of pieces(text)) {
      const current = pending.reduce((a, x) => a + x.body.length + 1, 0)
      if (current + body.length > cap || (current >= 380 && body.length >= 156)) flush()
      pending.push({ line, body })
    }
  }
  function end() {
    if (paragraph) pack(paragraph, start)
    paragraph = ''
  }
  const lines = markdown.replace(/^\uFEFF/u, '').split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim()
    const fence = raw.match(/^([`]{3,}|~{3,})/)
    if (fenced) {
      if (raw.startsWith(fenced)) fenced = ''
      continue
    }
    if (inComment || raw.startsWith('<!--')) {
      end()
      inComment = !raw.includes('-->')
      continue
    }
    if (fence) {
      end()
      flush()
      fenced = fence[1]
      continue
    }
    const head = raw.match(/^(#{1,6})\s+(.+)/)
    if (head) {
      end()
      flush()
      table = ''
      heading.length = head[1].length - 1
      heading.push(clean(head[2]))
      continue
    }
    if (raw.startsWith('|')) {
      end()
      if (/^[\s|:-]*$/.test(raw)) continue
      const values = raw
        .slice(1)
        .replace(/\|$/, '')
        .split(/(?<!\\)\|/u)
        .map(clean)
      if (!table) {
        flush()
        table = values
        continue
      }
      const cells = values.map((v, j) => (table[j] ? table[j] + ' — ' + v : v))
      pack(cells.join(' · '), i + 1)
      flush()
      continue
    }
    table = ''
    if (!raw || /^(?:-{3,}|<.*>)$/.test(raw)) {
      end()
      continue
    }
    if (/^(?:[-*+>]|\d+\.)\s+/.test(raw)) end()
    const text = clean(raw)
    if (!text) continue
    if (!paragraph) start = i + 1
    paragraph = (paragraph + ' ' + text).trim()
  }
  end()
  flush()
  return records
}

const skip = new Set(
  (
    'a an the and or for of is be it its are was were will would should does do did have has try trying ' +
    'with where what who which that this those these there their my our myself your they them you he she ' +
    'him her us whose from as to at in into so if how about why but on by could can may might want just ' +
    'even still same than too let only seem seems get got like gets make need help please game games ' +
    'any also something thing without when before after while again then always every each anymore ' +
    'using use supposed having two one new way work working been being able'
  ).split(' '),
)
const forms = {
  feet: 'foot',
  mice: 'mouse',
  axes: 'axis',
  leftwards: 'left',
  rightwards: 'right',
  held: 'hold',
  lost: 'lose',
  took: 'take',
  went: 'go',
  seen: 'see',
  colour: 'color',
  colours: 'color',
  centre: 'center',
  metres: 'meter',
  behaviour: 'behavior',
  grey: 'gray',
}
function stem(raw) {
  let word = Object.hasOwn(forms, raw) ? forms[raw] : raw
  if (word.length >= 4) {
    if (word.length >= 5 && /(?:ies|ied)$/.test(word)) word = word.slice(0, -3) + 'y'
    else if (/(?:ss|ch|sh|x|z)es$/.test(word)) word = word.slice(0, -2)
    else if (/[^siu]s$/.test(word)) word = word.slice(0, -1)
  }
  if ((word.endsWith('ing') && word.length >= 6) || (word.endsWith('ed') && word.length >= 5)) {
    word = word.replace(/(?:ing|ed)$/, '').replace(/([bdgmnprt])\1$/, '$1')
  }
  if (word.length >= 4 && /[^aeiou]e$/.test(word)) word = word.slice(0, -1)
  return word
}
export function tokens(text) {
  const ascii = text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/(\p{Ll})(?:['’]s)\b/gu, '$1')
  const words = ascii.match(/[a-z0-9]+/g) || []
  return words.filter((w) => w.length >= 2 && !skip.has(w) && !/^\d+$/.test(w)).map(stem)
}

const pairs = (words) => new Set(words.slice(1).map((w, i) => words[i] + ' ' + w))
const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0)
export function retrieve(passages) {
  const df = new Map()
  let length = 0
  const docs = passages.map((p) => {
    const body = tokens(p.test),
      heading = tokens(p.title)
    const tf = new Map()
    for (const term of body) tf.set(term, (tf.get(term) || 0) + 1)
    for (const term of new Set(heading)) tf.set(term, (tf.get(term) || 0) + 1.5)
    for (const term of tf.keys()) df.set(term, (df.get(term) || 0) + 1)
    const size = body.length + heading.length
    length += size
    return { p, tf, size, pairs: new Set([...pairs(body), ...pairs(heading)]) }
  })
  const n = docs.length,
    mean = length / n || 1,
    b = 0.75,
    k = 1.2
  const idf = (term) => Math.log1p((n - (df.get(term) || 0) + 0.5) / ((df.get(term) || 0) + 0.5))
  return function find(query, limit = 3) {
    if (!Number.isInteger(limit) || limit < 1) throw Error('Use a positive integer limit.')
    const groups = query.split(/\r?\n/).map(tokens)
    const terms = groups.flat()
    const words = [...new Set(terms)].filter((w) => df.has(w))
    const adjacent = new Set(groups.flatMap((group) => [...pairs(group)]))
    const matches = []
    for (const doc of docs) {
      const matched = words.filter((w) => doc.tf.has(w))
      if (!matched.length) continue
      let score = 0
      for (const word of matched) {
        const tf = doc.tf.get(word)
        score += (idf(word) * tf * (k + 1)) / (tf + k * (1 - b + (b * doc.size) / mean))
      }
      for (const both of adjacent)
        if (doc.pairs.has(both)) {
          const [a, c] = both.split(' ')
          score += 0.4 * (idf(a) + idf(c))
        }
      matches.push({ ...doc.p, matched, score })
    }
    const out = [],
      seen = new Set()
    matches.sort((a, b) => b.score - a.score || order(a.key, b.key))
    for (const candidate of matches) {
      const group = candidate.route + '\t' + candidate.title
      if (seen.has(group)) continue
      seen.add(group)
      out.push(candidate)
      if (out.length >= limit) break
    }
    return out
  }
}
