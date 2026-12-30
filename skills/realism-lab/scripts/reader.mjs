/** Search the two lists in guide.html. Also runs from a file URL with no dependencies.
 * Keep the function self-contained. build-guide.mjs places it inside the reader.
 */
export function prepareList(guide, language, kind = 'check', order = 'ranked') {
  const { editions, map, routes, exercises } = guide
  if (!Object.hasOwn(editions, language)) throw Error('Unknown edition')
  if (!['check', 'prompt'].includes(kind)) throw Error('Unknown list')
  if (!['ranked', 'stable'].includes(order)) throw Error('Unknown order')
  const prompt = kind === 'prompt'
  const local = editions[language]
  const number = (n) => String(n).padStart(2, '0')
  const initials = (s) =>
    Array.from(s.normalize('NFC'), (c) => {
      const n = c.charCodeAt(0) - 0xac00
      return n >= 0 && n < 11172 ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n / 588)] : c
    }).join('')
  // Preserve kana voicing and final consonants. Ignore Latin accents for typing.
  const plain = (s) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replaceAll('ß', 'ss')
      .replace(/\p{Script=Latin}/gu, (c) => c.normalize('NFD').replace(/\p{M}/gu, ''))
  const fold = (s) => plain(s).replace(/[\s\-·.,_()/]+/gu, '')
  const split = (s) => plain(s).match(/[\p{L}\p{N}\p{M}]+/gu) || []
  const forms = (s) => ({ value: fold(s), tokens: split(s) })
  // Do not match 스틱 inside 플라스틱. Keep genuine compound endings such as 게임패드
  // available when looking up an exact phrase or the whole title.
  function contains(term, field) {
    if (!field.value.includes(term)) return false
    if (!/^[가-힣]/u.test(term)) return true
    return field.tokens.some((_, i) => field.tokens.slice(i).join('').startsWith(term))
  }
  function strength(term, field) {
    if (field.value === term) return 6
    if (field.tokens.includes(term)) return 5
    if (field.tokens.some((t) => t.startsWith(term))) return 4
    if (/^[가-힣]/u.test(term)) return contains(term, field) ? 3 : 0
    return field.value.includes(term) ? 2 : 0
  }
  const ids = prompt ? Object.keys(routes) : [...Object.keys(map), ...Object.keys(exercises)]
  const fields = (lang, id) => {
    const book = editions[lang]
    if (prompt) return book.items[id]
    return Object.hasOwn(exercises, id) ? book.exercises[id] : book.checks[id]
  }
  const records = ids.map((id, i) => {
    const extra = !prompt && Object.hasOwn(exercises, id)
    const ref = prompt ? routes[id][1] : extra ? exercises[id] : id
    const ch = prompt ? routes[id][0] : map[ref]
    const n = number(i + 1)
    const [title, test] = fields(language, id)
    const [otherTitle, otherTest] = fields('en', id)
    const topic = prompt ? fields(language, id)[3] : local.sections[ch]
    const data = [title, test, otherTitle, otherTest]
    if (language === 'ko') data.push(initials(title), initials(test))
    const detail = [...data, local.sections[ch], id, n]
    if (prompt) detail.push(topic)
    const hay = detail.map((s) => forms(String(s)))
    return { row: { id, ch, n, title, test, topic, ref, extra }, hay, i }
  })
  const rows = records.map((r) => r.row)
  function search(query) {
    const part = query.trim()
    if (!part) return rows
    const whole = fold(part)
    if (!whole) return []
    const terms = [...new Set(part.split(/\s+/).map(fold).filter(Boolean))]
    if (terms.length > 80) return rows.filter((row) => fold(row.title) === whole)
    const matches = []
    for (const { row, hay, i } of records) {
      let tier = 0
      if (hay[0].value === whole) tier = 9
      else if (row.n === whole) tier = 8
      else if (hay[2].value === whole) tier = 7
      else if (fold(row.id) === whole) tier = 6
      else if (contains(whole, hay[0])) tier = 5
      else if (contains(whole, hay[1])) tier = 4
      else if (contains(whole, hay[2]) || contains(whole, hay[3])) tier = 3
      let hits = 0
      let points = 0
      let allInTitle = true
      for (const term of terms) {
        let peak = 0
        for (let j = 0; j < hay.length; j++) {
          const s = strength(term, hay[j])
          if (j === 0 && !s) allInTitle = false
          if (s) peak = Math.max(peak, s * ([6, 4, 5, 3][j] || 2))
        }
        if (peak) hits++
        points += peak
      }
      if (!tier && hits !== terms.length) continue
      if (order === 'ranked' && !tier && allInTitle) tier = 2
      matches.push({ row, tier, score: order === 'ranked' ? points : 0, i })
    }
    matches.sort((a, b) => b.tier - a.tier || b.score - a.score || a.i - b.i)
    return matches.map((m) => m.row)
  }
  return { rows, search }
}
