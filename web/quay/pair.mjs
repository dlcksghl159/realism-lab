import '../../studies/bidi-hud/calls.js'
import '../../studies/bidi-hud/measure.js'
import { $, all, fill, install, integer, languageKeys, make, order, plates, press, put, setParagraphOptions, text } from './core.mjs'

const primary = Quay.cases.filter((s) => s.kind === 'base')
const controls = { lang: 'lang', caller: 'caller', mark: 'mark', number: 'num' }
let index
function groupsInOrder({ who: [left, right], mark, dash, num, clock, direction }) {
  const start = Math.min(...mark, ...dash, ...num)
  const end = Math.max(...mark, ...dash, ...num)
  return direction === 'ltr'
    ? right < start && end < Math.min(...clock)
    : Math.max(...clock) < start && end < left
}
function translate() {
  setParagraphOptions()
  for (const [id, key] of Object.entries(controls)) {
    if (id !== 'lang') fill(id, new Set(primary.map((s) => s[key])), (v) => v)
  }
}
function draw() {
  const s = primary[index]
  put($('case'), text('case', { n: index }) + ' · ' + s.dir.toUpperCase())
  put($('direction'), text(s.dir === 'ltr' ? 'readingL' : 'readingR', { lang: text(languageKeys[s.lang]) }))
  for (const [id, key] of Object.entries(controls)) $(id).value = s[key]
  for (const b of all('[data-fixture]')) press(b, Number(b.dataset.fixture) === index)
  for (const d of ['M', 'N']) plates($('want' + d), s, d)
  $('rows').replaceChildren()
  const list = []
  for (const method of Object.keys(Quay.modes)) {
    const row = make($('rows'), 'section', 'grid data')
    row.dataset.method = method
    const head = make(row, 'div', 'name')
    make(head, 'h2', '', text(method))
    const note = make(head, 'div', 'finding')
    const cards = ['M', 'N'].map((d) => {
      const name = text('want' + d)
      const record = make(row, 'div', 'record')
      record.setAttribute('role', 'group')
      record.setAttribute('aria-label', name)
      make(record, 'span', 'narrow-label', name).setAttribute('aria-hidden', 'true')
      const card = Quay.call(s, method, d)
      record.append(card)
      return card
    })
    list.push({ cards, note, method })
  }
  const summary = [$('case').textContent]
  for (const { cards, note, method } of list) {
    const pair = order(note, ...cards)
    summary.push(text(method) + ' · ' + note.textContent)
    pair.forEach((measurement, j) => {
      if (measurement.unresolved || groupsInOrder(measurement)) return
      make(cards[j].parentElement, 'p', 'sequence', text('sequence'))
      summary.push(text(j === 0 ? 'wantM' : 'wantN') + ' · ' + text('sequence'))
    })
  }
  put($('summary'), summary.join('. '))
}
const update = install({
  read: ([n]) => { index = integer(n, 0, primary.length - 1, 24) },
  write: () => index === 24 ? [] : [index],
  translate, draw,
  inspect: () => ({
    case: index, fields: { ...primary[index] },
    orders: all('#rows .finding').map((n) => n.dataset.report),
  }),
})
function change() {
  const next = primary.findIndex((s) => Object.entries(controls).every(([id, k]) => s[k] === $(id).value))
  if (next >= 0) {
    index = next
    update()
  }
}
for (const id of Object.keys(controls)) $(id).onchange = change
$('cycle').onclick = () => {
  const caller = $('caller')
  caller.selectedIndex = (caller.selectedIndex + 1) % caller.options.length
  change()
}
for (const b of all('[data-fixture]')) b.onclick = () => { index = Number(b.dataset.fixture); update() }
