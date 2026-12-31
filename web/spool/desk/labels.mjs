import { side } from './carry.mjs'

export const $ = id => document.getElementById(id)
export const all = sel => [...document.querySelectorAll(sel)]
const catalog = __SPOOL_WORDS__
export const languages = Object.keys(catalog)
let words, decimal, integer
export const tr = (key, slots = {}) => words[key].replace(/\{(\w+)\}/g, (_, k) => String(slots[k]))
const number = (n, digits) => (digits ? decimal : integer).format(n)
function measure(n, unit = 'mm', digits = 1) {
  if (digits && n > 1e-8 && n < .05) return '<' + number(.1, 1) + ' ' + unit
  return number(Math.abs(n) < 1e-8 ? 0 : n, digits) + ' ' + unit
}
export function set(id, text) {
  const node = $(id)
  if (node.textContent !== text) node.textContent = text
}
const pressed = (id, state) => $(id).setAttribute('aria-pressed', String(state))
const tip = (node, key) => {
  node.title = tr(key)
  node.setAttribute('aria-label', node.title)
}
export function icon(id, name) {
  const use = $(id).querySelector('use')
  if (use.getAttribute('href') !== '#i-' + name) use.setAttribute('href', '#i-' + name)
}
export function translate(tag) {
  words = catalog[tag]
  integer = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 })
  decimal = new Intl.NumberFormat(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  document.documentElement.lang = tag
  document.title = tr('title') + ' · Realism Lab'
  document.querySelector('meta[name="description"]').content = tr('description')
  for (const e of all('[data-t]')) e.textContent = tr(e.dataset.t)
  for (const e of all('[data-label]')) e.setAttribute('aria-label', tr(e.dataset.label))
  for (const e of all('[data-tip]')) tip(e, e.dataset.tip)
  $('lang').value = tag
  set('name', tr('name'))
}

export function controls(game, scene, reduced) {
  const q = game.options
  pressed('volume', q.view === '3d')
  pressed('flat', q.view === '2d')
  pressed('grip', q.mode === 'grip')
  pressed('center', q.mode === 'center')
  $('volume').disabled = scene.unavailable
  $('offline').hidden = !scene.unavailable
  $('fullscreen').hidden = !document.fullscreenEnabled
  icon('fullscreen', document.fullscreenElement ? 'exit' : 'full')
  tip($('fullscreen'), document.fullscreenElement ? 'exit' : 'fullscreen')
  for (const id of ['lift', 'angle', 'method', 'approach']) $(id).value = q[id]
  for (const id of ['method', 'approach']) set(id + 'Name', $(id).selectedOptions[0].textContent)
  for (const id of ['contact', 'cast', 'guides']) $(id).checked = q[id]
  const lift = measure(q.lift, 'mm', 0)
  const angle = tr('turnValue', { deg: number(q.angle) })
  $('lift').style.setProperty('--p', q.lift * 5 + '%')
  $('angle').style.setProperty('--p', (q.angle + 180) / 3.6 + '%')
  $('lift').setAttribute('aria-valuetext', lift)
  $('angle').setAttribute('aria-valuetext', angle)
  set('liftValue', lift)
  set('turnValue', angle)
  set('note', tr(q.approach + 'Note'))
  $('reduced').hidden = !reduced
}

let reading
function report(game, text) {
  // Report the final reading after a turn or a sequence of key presses.
  // Replacing the live region on every animation frame would mask the cue.
  clearTimeout(reading)
  if (game.press || game.wantsFrame) return
  if (game.motion) reading = setTimeout(() => set('spoken', text), 250)
  else set('spoken', text)
}

export function status(game) {
  const { options, press, result, carry, motion, foot } = game
  const { method, guides, mode } = options
  const ring = tr(side(foot) < 0 ? 'left' : 'right')
  let hand = result?.id || 'rest', hint = method + 'Hint', badge = 'hand'
  if (result?.id === 'placed') badge = 'check'
  if (press?.phase === 'blocked') hand = 'blocked'
  else if (carry) {
    const keys = carry.kind === 'keys' || (game.keyFocus && carry.kind !== 'drag')
    const held = carry.kind === 'tap'
    hand = held ? (method === 'drag' ? 'heldDrag' : 'held') : (guides ? 'dragging' : 'blind')
    hint = guides ? mode + 'Hint' : 'plainHint'
    badge = 'dot'
    if (keys) {
      hand = 'keyAim'
      hint = motion.fits ? 'keyReady' : 'keyAway'
    } else if (motion.fits) {
      hand = 'ready'
      badge = 'check'
    } else if (motion.pose.limited) {
      hand = 'limit'
      hint = 'recover'
    }
  } else if (press?.begin) hand = method === 'tap' ? 'tapPress' : 'press'
  else if (game.keyFocus) {
    if (!result) {
      hand = 'keyStart'
      const [x, z] = game.spot
      hint = x < 0 ? 'spotLeft' : x > 0 ? 'spotRight' : z < 0 ? 'spotFar' : 'spotNear'
    } else hint = 'keyStart'
  }
  set('hand', tr(hand, { side: ring, distance: measure(result?.distance || 0) }))
  set('hint', tr(hint))
  icon('action', badge)
  pressed('stage', Boolean(carry))
  $('trial').toggleAttribute('data-active', Boolean(carry))
  set('trialText', tr(carry ? 'cancel' : 'trial'))
  icon('trial', carry ? 'close' : 'trial')
  const gap = motion ? measure(motion.pose.gap, 'px') : '—'
  const height = measure(game.pose.h)
  const distance = measure(motion ? motion.distance : game.seatOffset)
  set('gap', gap)
  set('height', height)
  set('distanceLabel', tr(motion ? 'distance' : 'offset'))
  set('distance', distance)
  report(game, motion ? tr('report', { gap, height, distance }) :
    [tr('at', { side: ring }), tr('offset'), distance].join(' '))
  document.body.dataset.state = carry?.kind || press?.phase || result?.id || 'rest'
  document.body.dataset.view = options.view
}
