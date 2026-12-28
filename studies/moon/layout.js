/** Loaded in a browser by visit.mjs. Reuse the menus, style and HUD without a GPU. */
import { configure } from '../../web/moon/prefs.js'
import { booth } from '../../web/moon/photo.js'
import { menu } from '../../web/moon/menu.js'
import { indicators } from '../../web/moon/hud.js'
import { glyphs, candidates, byId, all, focus } from '../../web/moon/ui.js'
import { Night } from '../../web/moon/night.js'
glyphs()
const plan = configure()
const n = new Night()
const front = byId('front'),
  sheet = byId('panel'),
  live = byId('play')
for (const b of all('button', front)) b.disabled = false
byId('load').textContent = 'Play'
const api = {
  clear() {},
  dirty() {},
  canScreen: () => true,
  found: () => 'West',
  tour: () => false,
  target: () => 0,
  game: () => n,
}
const panels = menu(api, plan),
  photo = booth(api),
  hud = indicators(plan)
function rect(el, shift = 0) {
  const { x, y, width, height } = el.getBoundingClientRect()
  return [x, y + shift, width, height].map((k) => Math.round(k * 64))
}
function name(t) {
  return t.id || t.dataset.cmd || t.dataset.touch || t.className || t.localName
}

function controls(key) {
  let scope = sheet,
    entry
  if (key === 'front') {
    front.hidden = false
    scope = front
    focus(byId('begin'))
  } else if (key === 'photo') {
    photo.open('beetle')
    scope = byId('photo')
  } else if (key === 'swap') {
    panels.handle('layout')
    panels.handle('bind-use')
    panels.capturePad((i) => i === 2)
  } else panels.handle(key)
  const targets = candidates(scope)
  entry = targets.indexOf(document.activeElement)
  const scroll = scope === sheet ? byId('contents') : null
  const items = targets.map((t) => [name(t), ...rect(t, scroll?.contains(t) ? scroll.scrollTop : 0)])
  const hidden = []
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i]
    focus(target)
    const b = target.getBoundingClientRect()
    const p = scroll?.contains(target)
      ? scroll.getBoundingClientRect()
      : { top: 0, left: 0, right: innerWidth, bottom: innerHeight }
    if (b.left < p.left - 1 || b.top < p.top - 1 || b.right > p.right + 1 || b.bottom > p.bottom + 1)
      hidden.push(i)
  }
  panels.reset()
  photo.close()
  front.hidden = true
  return { key, entry, items, hidden }
}
const menus = [
  'front',
  'start',
  'watch',
  'pause',
  'settings',
  'layout',
  'swap',
  'help',
  'map',
  'resetRun',
  'caught',
  'win',
  'photo',
]
window.menus = () => {
  document.body.dataset.input = 'pad'
  const rows = []
  for (const large of [false, true]) {
    document.body.classList.toggle('large', large)
    for (const key of menus) rows.push({ size: [innerWidth, innerHeight], large, ...controls(key) })
  }
  return rows
}
function targets(selector) {
  return all(selector)
    .filter((e) => e.getClientRects().length > 0)
    .map((e) => [name(e), ...rect(e)])
}
window.hudCases = () => {
  const game = new Night()
  live.hidden = false
  const cases = []
  for (const large of [false, true])
    for (const device of ['keys', 'touch', 'pad']) {
      document.body.classList.toggle('large', large)
      document.body.dataset.input = device
      for (const kind of ['start', 'warn', 'both', 'lock', 'grace', 'tour']) {
        const tour = kind === 'tour' ? 'late' : null
        const active = ['warn', 'both', 'tour'].includes(kind)
        game.clock = 0
        game.travel = active ? 14 : 0
        game.eyes[0].level = game.alert = active ? 0.526 : 0
        game.eyes[0].fraction = active ? 0.65 : 0
        game.next = 1
        game.reach = kind === 'both' || kind === 'lock'
        game.lock = kind === 'lock' ? 1 : null
        game.wind = kind === 'lock' ? 100 : 0
        game.grace = kind === 'grace' ? 80 : 0
        hud.reset(tour)
        if (kind !== 'start') hud.handle(game, { type: 'heard', eye: 'West', decoy: true })
        if (kind === 'grace') hud.handle(game, { type: 'phase', index: 1 })
        hud.render(game, 1, true, tour)
        cases.push({
          size: [innerWidth, innerHeight],
          device,
          large,
          kind,
          items: targets(
            '#play .top button,#cue,#warning,#pace,#caption,#action,#keys,#watch,#stick,#touch button',
          ),
        })
      }
    }
  live.hidden = true
  return cases
}
