import { limitStick } from './courier.js'

const move = new Set([
  'KeyW',
  'KeyS',
  'KeyA',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyJ',
  'KeyL',
  'KeyI',
  'KeyK',
  'ShiftLeft',
  'ShiftRight',
])
const actions = { Space: 'jump', KeyE: 'action', Enter: 'action', KeyC: 'center' }
const front = (root) =>
  [...root.querySelectorAll('button,a,input,select')].filter((b) => !b.disabled && b.offsetWidth)
const stop = (e) => e.preventDefault()
export function controls(callbacks) {
  const { map, playing, send, toggle, kind, home, panel, halt } = callbacks
  const keys = new Set()
  const q = (id) => document.getElementById(id)
  const pad = q('stick'),
    knob = q('nub'),
    camera = q('canvas')
  let steering = null,
    orbit = null,
    device = null,
    previous = null,
    wasConnected = false
  function release() {
    keys.clear()
    steering = null
    orbit = null
    device = null
    knob.style.transform = ''
    camera.classList.remove('looking')
  }
  function keydown(e) {
    if (map.capture(e) || e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return
    if (panel()) {
      if (!e.repeat && (e.code === 'Escape' || (map.code(e.code) === 'KeyP' && e.code !== 'Space'))) {
        stop(e)
        toggle('pause')
      }
      return
    }
    const key = !playing() && ['Space', 'Enter'].includes(e.code) ? e.code : map.code(e.code)
    if (!e.repeat) kind('keyboard')
    if ((e.code === 'Space' || e.code === 'Enter') && e.target.closest('button,a,input,select')) return
    if (key === 'Escape' || key === 'KeyP') {
      if (!e.repeat) {
        stop(e)
        toggle('pause')
      }
      return
    }
    if (key === 'KeyF' && !e.repeat) {
      stop(e)
      toggle('full')
      return
    }
    if (!playing()) {
      if (
        !panel() &&
        home() &&
        (key === 'Enter' || key === 'Space') &&
        !e.repeat &&
        !e.target.closest('a,button,input,select')
      ) {
        stop(e)
        toggle('start')
      }
      return
    }
    if (move.has(key)) {
      stop(e)
      if (!e.repeat && !keys.has(key)) {
        keys.add(key)
        send({ key, down: true }, e)
      }
    } else if (actions[key]) {
      stop(e)
      if (!e.repeat) send({ tap: actions[key] }, e)
    } else if (!e.repeat && ['KeyR', 'KeyB', 'KeyG', 'KeyH'].includes(key)) {
      stop(e)
      toggle({ KeyR: 'restart', KeyB: 'lighting', KeyG: 'ghost', KeyH: 'guidance' }[key])
    }
  }
  function keyup(e) {
    const key = map.code(e.code)
    if (!keys.has(key)) return
    keys.delete(key)
    if (playing()) send({ key, down: false }, e)
  }
  window.addEventListener('keydown', keydown)
  window.addEventListener('keyup', keyup)
  window.addEventListener('blur', () => halt('blur'))
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) halt('hidden')
  })
  document.addEventListener('contextmenu', (e) => {
    if (e.target === camera && playing()) stop(e)
  })
  function stylus(e) {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') kind('touch')
  }
  document.addEventListener('pointerdown', stylus, { passive: true })
  function axis(e) {
    if (!steering || steering.id !== e.pointerId || !playing()) return
    const dx = (e.clientX - steering.x) / steering.r,
      dy = (e.clientY - steering.y) / steering.r
    const [x, z] = limitStick(dx, dy, 0.068, 0.945)
    knob.style.transform = 'translate(' + x * steering.r + 'px,' + z * steering.r + 'px)'
    send({ axis: 'touch', vector: [x, z] }, e)
  }
  pad.addEventListener('pointerdown', (e) => {
    if (!playing() || steering || e.button !== 0) return
    const b = pad.getBoundingClientRect()
    steering = {
      x: b.left + b.width * 0.5,
      y: b.top + b.height * 0.5,
      r: b.width * 0.347,
      id: e.pointerId,
    }
    pad.setPointerCapture(e.pointerId)
    stop(e)
    axis(e)
  })
  pad.addEventListener('pointermove', axis)
  function releaseAxis(e) {
    if (steering?.id !== e.pointerId) return
    steering = null
    knob.style.transform = ''
    if (playing()) send({ axis: 'touch', vector: [0, 0] }, e)
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(event, releaseAxis)
  camera.addEventListener('pointerdown', (e) => {
    if (!playing() || orbit || e.button !== 0) return
    camera.focus({ preventScroll: true })
    camera.setPointerCapture(e.pointerId)
    stop(e)
    orbit = { x: e.clientX, y: e.clientY, id: e.pointerId }
    camera.classList.add('looking')
  })
  camera.addEventListener('pointermove', (e) => {
    if (!playing() || orbit?.id !== e.pointerId) return
    const dx = e.clientX - orbit.x,
      dy = e.clientY - orbit.y
    orbit.x = e.clientX
    orbit.y = e.clientY
    // Grab the view and drag the environment. Preserve the same turn per screen.
    const scale = 2.866 / Math.max(365, Math.min(innerWidth, innerHeight))
    send({ look: map.look(dx * scale, -dy * scale * 0.82) }, e)
  })
  function releaseView(e) {
    if (e.pointerId === orbit?.id) {
      orbit = null
      camera.classList.remove('looking')
    }
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    camera.addEventListener(event, releaseView)
  for (const [node, tap] of [
    [q('jump'), 'jump'],
    [q('use'), 'action'],
    [q('center'), 'center'],
    [q('prompt'), 'action'],
  ]) {
    node.addEventListener('pointerdown', (e) => {
      if (!playing() || e.button !== 0) return
      stop(e)
      send({ tap }, e)
    })
    node.addEventListener('click', (e) => {
      if (playing() && e.detail === 0) send({ tap }, e)
    })
  }
  function ui(keys, root, back) {
    const options = Array.isArray(root) ? root : front(root),
      focus = document.activeElement
    const n = options.length
    if (keys(1) || keys(9)) return back()
    if (!n) return
    if (keys(0)) {
      if (focus?.matches('select') && options.includes(focus)) return
      if (options.includes(focus)) focus.click()
      else options[0].click()
      return
    }
    const step = keys(12) ? -1 : keys(13) ? 1 : 0
    if (step) {
      const pos = options.indexOf(focus)
      options[pos === -1 ? (step > 0 ? 0 : n - 1) : (pos + step + n) % n].focus()
    }
    const hor = keys(14) ? -1 : keys(15) ? 1 : 0
    if (hor && focus?.matches('input[type=range],select')) {
      if (focus.tagName === 'SELECT')
        focus.selectedIndex = Math.max(0, Math.min(focus.length - 1, focus.selectedIndex + hor))
      else focus.stepUp(hor)
      focus.dispatchEvent(new Event('input', { bubbles: true }))
      focus.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }
  function poll() {
    let gamepad
    try {
      gamepad = [...(navigator.getGamepads?.() || [])].find(
        (g) => g?.connected && g.mapping === 'standard',
      )
    } catch {}
    if (!gamepad) {
      if (wasConnected && playing()) {
        send({ axis: 'pad', vector: [0, 0] })
        send({ axis: 'orbit', vector: [0, 0] })
        if (device === 'pad') halt('disconnect')
      }
      wasConnected = false
      previous = null
      return
    }
    const [lx = 0, ly = 0, rx = 0, ry = 0] = gamepad.axes
    const a = map.axes.sticks ? limitStick(rx, ry) : limitStick(lx, ly)
    const b = map.look(...(map.axes.sticks ? limitStick(lx, ly, 0.177) : limitStick(rx, ry, 0.177)))
    const pressed = gamepad.buttons.map((b) => b.pressed)
    const edge = (i) => !!pressed[i] && !previous?.pressed?.[i]
    const didPress = pressed.some((_, i) => edge(i))
    const active = didPress || a.some(Boolean) || b.some(Boolean)
    wasConnected = true
    if (active) {
      kind('gamepad')
      device = 'pad'
    }
    if (playing()) {
      for (const [axis, vector, prior] of [
        ['pad', a, previous?.a],
        ['orbit', b, previous?.b],
      ]) {
        if (!previous?.playing || !prior || vector.some((v, i) => v !== prior[i])) send({ axis, vector })
      }
      for (const tap of ['jump', 'action', 'center']) if (edge(map.button(tap))) send({ tap })
      if (edge(9)) toggle('pause')
    } else if (!didPress) {
      // Avoid reading all menu bounds on idle controller frames.
    } else if (panel()) {
      if (!map.capturePad(edge)) ui(edge, panel(), () => toggle('pause'))
    } else if (home()) {
      if (edge(9)) toggle('start')
      else
        ui(
          edge,
          [q('start'), q('demo'), q('prefs'), q('audio'), q('expandBtn')].filter(
            (b) => !b.disabled && b.offsetWidth,
          ),
          () => q('start').focus(),
        )
    } else if (!q('receipt').hidden) ui(edge, q('receipt'), () => q('menu').click())
    else if (edge(0) || edge(9) || edge(1)) toggle('new')
    previous = { a, b, pressed, playing: playing() }
  }
  return { release, poll }
}
