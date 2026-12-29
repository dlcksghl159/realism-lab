import './cost.js'
import './shutter.js'
import { setup, rules, scenes, headline, scenesText, explain } from './probes.js'
import { paintScene } from './scene.js'
import { draw } from './overlay.js'

const q = (id) => document.getElementById(id)
const screen = q('screen'),
  ctx = screen.getContext('2d', { alpha: false })
const base = document.createElement('canvas')
base.width = 1440
base.height = 1080
const layer = base.getContext('2d', { alpha: false })
const bg = new Image()
const tiles = Array.from(document.querySelectorAll('[data-scene]'))
const buttons = Array.from(document.querySelectorAll('[data-rule]'))
const isPressed = (el) => el.getAttribute('aria-pressed') === 'true'
const press = (el, state) => el.setAttribute('aria-pressed', state)
const url = new URL(location.href),
  params = url.searchParams
let key = Object.hasOwn(scenes, params.get('scene')) ? params.get('scene') : 'pins'
let index = Math.max(0, Math.min(4, (+params.get('case') || 1) | 0) - 1)
let entry = setup(key),
  point = entry.cases[index]
let rule = rules.includes(params.get('rule')) ? params.get('rule') : rules[[0, 2, 3, 3][index]]
let reverse = params.get('order') === 'reverse'
const narrow = matchMedia('(max-width:720px)')
const valid = (x, y) => x >= 0 && x < 360 && y >= 0 && y < 270
if (params.has('x') && params.has('y') && valid(+params.get('x'), +params.get('y')))
  point = { x: +params.get('x'), y: +params.get('y') }
press(q('zoom'), params.get('lens') === 'on')
press(q('radius'), params.get('reach') !== 'off')
const pad = (i) => ('0' + i).slice(-2)
function share() {
  const p = new URLSearchParams()
  p.set('scene', key)
  p.set('case', index + 1)
  p.set('rule', rule)
  if (reverse) p.set('order', 'reverse')
  if (isPressed(q('zoom'))) p.set('lens', 'on')
  if (!isPressed(q('radius'))) p.set('reach', 'off')
  if (!point.intent) {
    p.set('x', point.x)
    p.set('y', point.y)
  }
  const u = new URL(location.href)
  u.search = p.toString()
  if (u.href !== location.href) history.replaceState(null, '', u)
}
let pending = 0
function refresh(announce = true) {
  if (pending) {
    cancelAnimationFrame(pending)
    pending = 0
  }
  const hit = (reverse ? entry.reversed : entry.normal)(point.x, point.y)
  const { decisions, pick } = hit
  const chosen = decisions[rule]
  const blank = point.intent === 'blank'
  const coord = point.x.toFixed(2) + ', ' + point.y.toFixed(2)
  const title = headline(point, pick)
  const why = explain(rule, hit, point)
  const hint = 'Example ' + pad(index + 1) + ' / 04'
  q('step').textContent = point.intent ? hint : 'Free probe'
  q('point').textContent = coord
  q('story').textContent = title
  q('why').textContent = why
  q('restore').hidden = !!point.intent
  q('order').textContent = reverse ? 'Last to first' : 'First to last'
  press(q('flip'), reverse)
  const report = []
  for (const button of buttons) {
    const id = button.dataset.rule,
      target = decisions[id]
    const answer = target ?? 'None'
    const result = !point.intent
      ? 'free'
      : (blank ? target === null : point.intent === target)
        ? 'right'
        : target
          ? 'wrong'
          : 'miss'
    const span = button.querySelector('span')
    span.textContent = answer
    const label = button.dataset.label
    const comment =
      result === 'free'
        ? ''
        : { right: 'matches the request', wrong: 'wrong item', miss: 'miss' }[result]
    const full = label + ' picks ' + answer + (comment ? ', ' + comment : '')
    button.setAttribute('aria-label', full)
    button.dataset.result = result
    report.push(full)
    press(button, rule === id)
  }
  draw(
    ctx,
    base,
    entry.list,
    point,
    chosen,
    isPressed(q('radius')),
    isPressed(q('zoom')),
    narrow.matches,
  )
  if (announce) q('reading').textContent = [coord, title, why, ...report].join(' ')
}
function repaint() {
  tiles.forEach((b) => press(b, b.dataset.scene === key))
  screen.setAttribute('aria-label', 'Move the sample point on the ' + scenesText[key])
  paintScene(layer, key, entry.list, bg)
  refresh()
}
function example(move = 0) {
  index = (index + move + 4) % 4
  point = entry.cases[index]
  rule = rules[[0, 2, 3, 3][index]]
  reverse = false
}
function change(fn) {
  if (owner !== null) cancel()
  fn()
  refresh()
  share()
}
for (const t of tiles)
  t.addEventListener('click', () => {
    if (owner !== null) cancel()
    key = t.dataset.scene
    entry = setup(key)
    point = entry.cases[index]
    repaint()
    share()
  })
for (const b of buttons) {
  b.dataset.label = b.textContent.trim()
  b.addEventListener('click', () => change(() => (rule = b.dataset.rule)))
}
for (const name of ['zoom', 'radius'])
  q(name).addEventListener('click', () => change(() => press(q(name), !isPressed(q(name)))))
q('more').addEventListener('click', () => change(() => example(1)))
q('prev').addEventListener('click', () => change(() => example(-1)))
q('flip').addEventListener('click', () => change(() => (reverse = !reverse)))
q('restore').addEventListener('click', () => {
  change(() => (point = entry.cases[index]))
  screen.focus({ preventScroll: true })
})
let owner = null,
  start
function position(e) {
  const r = screen.getBoundingClientRect()
  return { x: ((e.clientX - r.left) * 360) / r.width, y: ((e.clientY - r.top) * 270) / r.height }
}
function cancel(e) {
  if (owner === null || (e?.pointerId !== undefined && e.pointerId !== owner)) return
  const id = owner
  owner = null
  if (screen.hasPointerCapture(id)) screen.releasePointerCapture(id)
  point = start
  refresh()
}
function preview(e) {
  const p = position(e)
  if (!valid(p.x, p.y)) return
  point = p
  if (!pending) pending = requestAnimationFrame(() => refresh(false))
}
screen.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || owner !== null || !e.isPrimary) return
  start = point
  owner = e.pointerId
  screen.setPointerCapture(owner)
  preview(e)
})
screen.addEventListener('pointermove', (e) => {
  if (owner === e.pointerId) preview(e)
})
screen.addEventListener('pointerup', (e) => {
  if (owner !== e.pointerId) return
  const p = position(e)
  if (!valid(p.x, p.y)) return cancel()
  point = p
  owner = null
  refresh()
  share()
})
for (const type of ['lostpointercapture', 'pointercancel']) screen.addEventListener(type, cancel)
window.addEventListener('blur', cancel)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancel()
})
const arrows = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
screen.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.key === 'Escape') {
    e.preventDefault()
    if (owner !== null) cancel()
    else change(() => (point = entry.cases[index]))
    return
  }
  if (!Object.hasOwn(arrows, e.key) || owner !== null) return
  e.preventDefault()
  const [dx, dy] = arrows[e.key],
    step = e.shiftKey ? 10 : 1
  point = {
    x: Math.min(359.999, Math.max(0, point.x + dx * step)),
    y: Math.min(269.999, Math.max(0, point.y + dy * step)),
  }
  refresh()
})
screen.addEventListener('keyup', (e) => {
  if (Object.hasOwn(arrows, e.key)) share()
})
narrow.addEventListener('change', () => refresh())
bg.addEventListener('load', () => {
  if (key === 'pins') repaint()
})
bg.src = 'islands.webp'
repaint()
document.fonts.ready.then(() => {
  repaint()
  document.body.dataset.ready = 'yes'
})
