import { MenuStick } from '../../skills/realism-lab/scripts/focus.mjs'
import { keyAction } from './prefs.js'
import { byId, all, aim, focus, announce } from './ui.js'

const dirs = { ArrowDown: 'down', ArrowUp: 'up', ArrowRight: 'right', ArrowLeft: 'left' }
const radial = (x, y, min, max) => {
  const length = Math.hypot(x, y)
  const scale = length <= min ? 0 : Math.min(1, (length - min) / (max - min)) / length
  return [x * scale, y * scale]
}
const dpad = (held) => [Number(held(15)) - Number(held(14)), Number(held(13)) - Number(held(12))]
export function readPad(index) {
  try {
    const pads = Array.from(navigator.getGamepads?.() ?? []).filter(
      (p) => p?.connected && p.mapping === 'standard',
    )
    if (index !== null) return pads.find((p) => p.index === index)
    return (
      pads.find((p) => p.buttons.some((b) => b.pressed) || p.axes.some((v) => Math.abs(v) > 0.55)) ??
      pads[0]
    )
  } catch {
    return null
  }
}

// A single action sink. The scene controller owns the current context and flushes it on change.
export function driver(api, plan) {
  const { stage, command, device } = api
  const { prefs, mapping } = plan
  const nav = new MenuStick()
  const keys = new Map(),
    touches = new Map()
  let previous = new Set(),
    padIndex = null,
    neutral = false
  let stick = [0, 0],
    thumb = [0, 0],
    padQuiet = false
  let toggle = false,
    wind = false,
    bell = false
  const base = byId('stick'),
    nub = byId('nub')
  const quiet = () =>
    toggle || (!prefs.toggle && (padQuiet || Array.from(keys.values()).includes('quiet')))
  function clear(keep = false) {
    const old = toggle
    thumb = stick = [0, 0]
    padQuiet = toggle = wind = bell = false
    keys.clear()
    touches.clear()
    nav.reset()
    neutral = false
    nub.style.transform = ''
    if (keep) toggle = old
  }
  function action(value, touch = false) {
    if (!value) return
    if (value === 'map' || value === 'photo') command(value)
    if (stage() !== 'play') return
    if (value === 'use') wind = true
    if (value === 'bell') bell = true
    if (value === 'quiet' && (touch || prefs.toggle)) toggle = !toggle
  }
  function sample() {
    const held = new Set(keys.values())
    const x = Number(held.has('right')) - Number(held.has('left')) + stick[0] + thumb[0]
    const z = Number(held.has('down')) - Number(held.has('up')) + stick[1] + thumb[1]
    const move = { x, z, quiet: quiet(), use: wind, bell }
    wind = bell = false
    return move
  }
  function record(stamp) {
    if (stage() === 'play') api.record(stamp, sample())
  }
  function keyboard(e) {
    if (e.defaultPrevented || e.isComposing) return
    if (api.capture(e)) return
    if (e.ctrlKey || e.altKey || e.metaKey) return
    const code = e.code
    if (code === 'Tab') {
      device('keys')
      if (stage() === 'play' || stage() === 'tour') {
        e.preventDefault()
        command('pause')
      }
      return
    }
    const place = stage()
    // Do not let a held action skip through the next screen.
    if (e.repeat && (!dirs[code] || place === 'play' || place === 'tour')) {
      e.preventDefault()
      return
    }
    if (code === 'Escape') {
      e.preventDefault()
      device('keys')
      command('back')
      return
    }
    if (place === 'panel' || place === 'title' || place === 'failed' || place === 'photo') {
      const root = api.scope()
      const arrow = dirs[code]
      if (arrow) {
        e.preventDefault()
        device('keys')
        aim(root, arrow, api.first())
      } else if (code === 'Enter' || code === 'Space') {
        device('keys')
        if (!root.contains(document.activeElement)) {
          e.preventDefault()
          api.first()?.click()
        }
      } else if (place === 'photo' && code === 'KeyH') {
        e.preventDefault()
        command('show')
      } else if (place === 'photo' && mapping.keys.action(code) === 'photo') {
        e.preventDefault()
        command('back')
      } else if (place === 'panel' && keyAction(mapping.keys, code) === 'map' && api.mapOpen()) {
        e.preventDefault()
        command('back')
      }
      return
    }
    const mapped = keyAction(mapping.keys, code)
    if (!mapped) return
    e.preventDefault()
    device('keys')
    keys.set(code, mapped)
    action(mapped)
    record(e.timeStamp)
  }
  window.addEventListener('keydown', keyboard)
  window.addEventListener('keyup', (e) => {
    if (keys.delete(e.code)) record(e.timeStamp)
  })
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') device('touch')
    },
    true,
  )
  function drag(e) {
    const q = base.getBoundingClientRect()
    const dx = e.clientX - q.x - q.width / 2,
      dy = e.clientY - q.y - q.height / 2
    thumb = radial(dx, dy, q.width * 0.065, q.width * 0.33)
    nub.style.transform =
      'translate(' + thumb[0] * q.width * 0.33 + 'px,' + thumb[1] * q.height * 0.33 + 'px)'
  }
  function attach(el, type) {
    el.addEventListener('pointerdown', (e) => {
      if (stage() !== 'play' || e.button !== 0 || [...touches.values()].includes(type)) return
      e.preventDefault()
      device('touch')
      touches.set(e.pointerId, type)
      el.setPointerCapture(e.pointerId)
      if (type === 'stick') drag(e)
      else action(type, true)
      record(e.timeStamp)
    })
    el.addEventListener('pointermove', (e) => {
      if (touches.get(e.pointerId) === 'stick') {
        drag(e)
        record(e.timeStamp)
      }
    })
    for (const event of ['pointercancel', 'lostpointercapture', 'pointerup'])
      el.addEventListener(event, (e) => {
        if (touches.get(e.pointerId) === 'stick') {
          thumb = [0, 0]
          nub.style.transform = ''
        }
        if (touches.delete(e.pointerId)) record(e.timeStamp)
      })
    el.addEventListener('click', (e) => {
      if (
        e.detail === 0 &&
        !(e.pointerId > 0) &&
        !e.sourceCapabilities?.firesTouchEvents &&
        stage() === 'play'
      ) {
        action(type, true)
        record(e.timeStamp)
      }
    })
  }
  attach(base, 'stick')
  for (const el of all('[data-touch]')) attach(el, el.dataset.touch)
  function lostPad() {
    padIndex = null
    previous.clear()
    clear()
    if (stage() === 'play' || stage() === 'tour') command('pause')
    announce('Controller disconnected')
  }

  function poll(time) {
    if (document.hidden || !document.hasFocus()) return
    const pad = readPad(padIndex)
    if (!pad) {
      if (padIndex !== null) lostPad()
      return
    }
    const held = (i) => pad.buttons[i]?.pressed ?? false
    const now = new Set(pad.buttons.flatMap((b, i) => (b.pressed ? [i] : [])))
    const before = previous
    const edge = (i) => now.has(i) && !before.has(i)
    previous = now
    if (padIndex !== pad.index) {
      padIndex = pad.index
      neutral = false
    }
    const i = prefs.stick === 'Right stick' ? 2 : 0
    const x = pad.axes[i] ?? 0,
      y = pad.axes[i + 1] ?? 0
    const [dx, dy] = dpad(held)
    const moving = Math.hypot(x, y) > 0.21
    if (!neutral) {
      if (!now.size && !moving) {
        neutral = true
        nav.step(0, 0, time)
      }
      return
    }
    if (now.size || moving) device('pad')
    if (api.capturePad(edge)) return
    const place = stage()
    if (place === 'play' || place === 'tour') {
      if (edge(9)) {
        command('pause')
        return
      }
      const last = stick,
        slow = padQuiet
      stick = dx || dy ? [dx, dy] : radial(x, y, 0.21, 0.94)
      padQuiet = held(Number(mapping.pad.code('quiet')))
      for (const [key, button] of Object.entries(mapping.pad.snapshot())) {
        if (edge(Number(button))) action(key)
        if (stage() !== place) return
      }
      if (now.size || before.size || last[0] !== stick[0] || last[1] !== stick[1] || slow !== padQuiet)
        record(time)
      return
    }
    if (edge(1) || edge(9)) {
      command('back')
      return
    }
    const root = api.scope()
    const first = api.first()
    if (edge(0)) {
      const control = root.contains(document.activeElement) ? document.activeElement : first
      control?.click()
      return
    }
    if (place === 'photo' && edge(3)) {
      command('show')
      return
    }
    const go = edge(4) ? 'previous' : edge(5) ? 'next' : nav.step(dx || x, dy || y, time)
    if (go) aim(root, go, first)
    else if ((moving || now.size) && !root.contains(document.activeElement)) focus(first)
  }
  return { clear, sample, poll, quiet }
}
