import { guard } from '../../skills/realism-lab/scripts/strike.mjs'
import { setup, rates } from './replay.js'

const $ = (id) => document.getElementById(id)
const row = 8320
const tests = new Map(rates.map((rate) => [rate, setup(row, rate, 0.23, 'pose')]))
const e = tests.get(24)
const buttons = document.querySelectorAll('[data-guard]')
const presets = { early: 80, equal: e.actual, split: 110 }
const slider = $('opens')
const card = $('guardRate')
const toMs = (x) => x.toFixed(4) + ' ms'
const where = (x) => x - 60 + '%'
// One first-contact bracket, with the response changing at guard opening.
// A one-nanosecond tie grant is a numerical policy for this constructed case.
const tie = 0.000001 / e.total
const refined = e.model.trace({ tolerance: tie / 2, budget: 1024 })
let opening = 110,
  hz = 24
function show(node, outcome) {
  const wins = outcome.state === 'parry'
  node.textContent = wins ? 'Parry' : outcome.state === 'body' ? 'Hit' : 'Open'
  node.dataset.parry = String(wins)
}
function render() {
  const pose = tests.get(hz)
  const value = pose.marked / e.total
  const a = guard(refined, opening / e.total, tie)
  const b = guard({ state: 'hit', window: [value, value] }, opening / e.total)
  slider.value = String(opening)
  card.value = String(hz)
  $('decisionBlade').textContent = toMs(e.actual)
  $('decisionPose').textContent = toMs(pose.marked)
  show($('guardTrue'), a)
  show($('guardPose'), b)
  $('trueLine').style.left = where(e.actual)
  $('poseLine').style.left = where(pose.marked)
  $('guardBand').style.width = 160 - opening + '%'
  $('when').textContent = opening === presets.equal ? 'On contact' : opening.toFixed(2) + ' ms'
  slider.setAttribute(
    'aria-valuetext',
    toMs(opening) +
      '. Blade ' +
      $('guardTrue').textContent +
      '. Test ' +
      $('guardPose').textContent +
      '.',
  )
  for (const button of buttons)
    button.setAttribute('aria-pressed', String(presets[button.dataset.guard] === opening))
  $('openGuard').href = '?case=' + row + '&test=pose&hz=' + hz + '&offset=.23&at=' + opening.toFixed(9)
  $('whyGuard').textContent = a.tie
    ? 'The guard opens at contact. This example gives the defender a tie within a one-nanosecond bracket.'
    : a.state === b.state
      ? a.state === 'parry'
        ? 'The guard is already up when the blade arrives. Both checks award a parry.'
        : 'Both checks register damage before the guard goes up.'
      : 'The test sees contact ' +
        (pose.marked - e.actual).toFixed(2) +
        ' ms late. Only that delay saves you.'
}
export function addGuard(url) {
  if (opening !== 110)
    url.searchParams.set('guard', opening === presets.equal ? 'equal' : String(opening))
  if (hz !== 24) url.searchParams.set('rate', String(hz))
  if (location.hash === '#parry') url.hash = 'parry'
}
export function readGuard() {
  const q = new URLSearchParams(location.search)
  const rate = Number(q.get('rate'))
  const g = q.get('guard')
  opening =
    g === 'equal'
      ? presets.equal
      : typeof g === 'string' && /^\d+(\.\d+)?$/.test(g) && Number(g) >= 60 && Number(g) <= 160
        ? Math.round(Number(g) * 100) / 100
        : 110
  hz = rates.includes(rate) ? rate : 24
  render()
}
export function timing(onChange) {
  const update = () => {
    const u = new URL(location.href)
    u.searchParams.delete('guard')
    u.searchParams.delete('rate')
    addGuard(u)
    u.hash = 'parry'
    try {
      history.replaceState(null, '', u)
    } catch {}
    onChange()
  }
  const move = (x) => {
    opening = Math.min(160, Math.max(60, Math.round(x * 100) / 100))
    render()
  }
  slider.oninput = () => move(Number(slider.value))
  slider.onchange = update
  slider.onkeydown = (event) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
    if (typeof step !== 'number' || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    move(opening + step * (event.shiftKey ? 0.01 : 1))
    update()
  }
  for (const button of buttons)
    button.onclick = () => {
      opening = presets[button.dataset.guard]
      render()
      update()
    }
  card.onchange = () => {
    hz = Number(card.value)
    render()
    update()
  }
  readGuard()
}
