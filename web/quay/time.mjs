import '../../studies/bidi-hud/dial.js'
import '../../studies/bidi-hud/measure.js'
import { $, all, fill, finding, install, integer, languageKeys, listed, make, press, put, setParagraphOptions, text } from './core.mjs'

const styles = ['tight', 'spaces', 'padding', 'parts', 'hyphen']
const digits = ['european', 'indic', 'extended']
let seconds, alphabet, lang
const ns = 'http://www.w3.org/2000/svg'
for (let i = 0; i < 60; i++) {
  const tick = document.createElementNS(ns, 'path')
  tick.setAttribute('transform', 'rotate(' + i * 6 + ' 48 48)')
  tick.setAttribute('d', i % 5 === 0 ? 'M48 6v8' : 'M48 6v3')
  if (i % 5 === 0) tick.setAttribute('stroke-width', '2')
  $('ticks').append(tick)
}
const value = (s) => text('reading', { m: Math.floor(s / 60), s: s % 60 })

// This two-digit fixture uses the same placement checks as the offline scorer.
// Preserve uncertainty if the local engine cannot locate the digits cleanly.
function reading(face) {
  const q = SignalRange(face)
  const { minute, punct, second } = q
  const x = punct[Math.floor(punct.length / 2)]
  const a = Math.min(q.width * 50, x)
  const b = Math.max(q.width * 50, x)
  if (q.unresolved || minute[1] <= minute[0] || second[1] <= second[0]) return null
  if (minute[1] < a && second[0] > b) return { shown: seconds, key: 'correct' }
  if (second[1] < a && minute[0] > b) {
    const shown = (seconds % 60) * 60 + Math.floor(seconds / 60)
    return { shown, key: shown === seconds ? 'hidden' : 'swapped' }
  }
  return null
}
function translate() {
  setParagraphOptions()
  fill('digits', [0, 1, 2], (i) => ['012', '٠١٢', '۰۱۲'][i] + ' · ' + text(digits[i]))
  for (const b of all('#seconds button')) put(b, text('seconds', { n: b.value }))
}
function draw() {
  const list = []
  const space = Dial.spaceWidth()
  $('lang').value = lang
  $('digits').value = alphabet
  $('needle').setAttribute('transform', 'rotate(' + 6 * (seconds - 60) + ' 48 48)')
  put($('actual'), text('seconds', { n: seconds }))
  for (const b of all('#seconds button')) press(b, Number(b.value) === seconds)
  $('rows').replaceChildren()
  for (const style of styles) {
    const row = make($('rows'), 'section', 'grid data')
    row.dataset.style = style
    const name = make(row, 'div', 'name')
    make(name, 'h2', '', text(style))
    const holder = make(row, 'div', 'face')
    const units = make(holder, 'span', 'units narrow-label')
    units.setAttribute('aria-hidden', 'true')
    make(units, 'span', '', text('minuteLabel'))
    make(units, 'span', '', text('secondLabel'))
    const face = Dial.face(lang, alphabet, seconds, style, space)
    holder.append(face)
    list.push({ row, face, style })
  }
  const summary = [text('remaining') + ' ' + text('seconds', { n: seconds })]
  for (const { row, face, style } of list) {
    const result = reading(face)
    const key = result ? result.key : 'unknown'
    const side = make(row, 'div', 'output')
    const stamp = result ? value(result.shown) : '—'
    make(side, 'strong', 'value', stamp)
    const good = key === 'correct'
    finding(make(side, 'div', 'finding'), key, text(key), good ? 'ok' : 'switch', good ? 'good' : 'warn')
    row.dataset.value = result ? String(result.shown) : '?'
    summary.push(text(style) + ' · ' + stamp + ' · ' + text(key))
  }
  put($('summary'), summary.join('. '))
}
const update = install({
  read: ([s, digit, shell]) => {
    seconds = integer(s, 58, 61, 59)
    alphabet = integer(digit, 0, 2, 1)
    lang = listed(Object.keys(languageKeys), shell, 'ar')
  },
  write: () => seconds === 59 && alphabet === 1 && lang === 'ar' ? [] : [seconds, alphabet, lang],
  translate, draw,
  inspect: () => ({
    seconds, alphabet, paragraph: lang,
    readings: all('#rows .data').map((n) => n.dataset.value),
    fields: all('#rows .finding').map((n) => n.dataset.report),
  }),
})
for (const b of all('#seconds button')) b.onclick = () => { seconds = Number(b.value); update() }
$('digits').onchange = () => { alphabet = Number($('digits').value); update() }
$('lang').onchange = () => { lang = $('lang').value; update() }
