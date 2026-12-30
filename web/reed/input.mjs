import { explain, columns } from './language.mjs'
const by = (id) => document.getElementById(id)
const dialog = () =>
  by('languages').open ? by('languages') : document.querySelector('dialog[open]')
const hotkeys = {
  l: 'language',
  f: 'find',
  p: 'pause',
  t: 'jump',
  s: 'slow',
  r: 'home',
  g: 'guides',
  m: 'audio',
  j: 'album',
  '?': 'help',
  '/': 'help',
  '+': 'in',
  '=': 'in',
  '-': 'out',
  _: 'out',
  ',': 'prev',
  '.': 'next',
  ' ': 'snap',
}
const arrows = ['arrowup', 'arrowleft', 'arrowdown', 'arrowright']
const face = {
  0: 'snap',
  1: 'slow',
  2: 'find',
  3: 'pause',
  4: 'prev',
  5: 'next',
  9: 'album',
  8: 'help',
  10: 'home',
  11: 'jump',
}
function dialogCommand(modal, index) {
  if (index === 0) {
    if (modal.contains(document.activeElement)) document.activeElement.click()
    return
  }
  if ([1, 8, 9].includes(index)) {
    if (modal.id === 'languages') by('cancel').click()
    else modal.close()
    return
  }
  if (index < 12 || index > 15) return
  if (modal.id === 'languages') {
    const links = [...modal.querySelectorAll('a')]
    const i = links.indexOf(document.activeElement)
    const n = columns(modal)
    const delta = [-n, n, -1, 1][index - 12]
    links[(i + links.length + delta) % links.length]?.focus()
    return
  }
  const buttons = [...modal.querySelectorAll('button:enabled,input,a[href]')].filter(
    (el) => el.getClientRects().length,
  )
  const step = index === 12 || index === 14 ? -1 : 1
  const k = buttons.indexOf(document.activeElement)
  buttons[(k + step + buttons.length) % buttons.length]?.focus()
}
function pad() {
  try {
    return Array.from(navigator.getGamepads?.() || []).find(
      (p) => p?.connected && p.mapping === 'standard',
    )
  } catch {
    return null
  }
}
export function input({ controls, clock, zoom, blocked, dirty, frozen }) {
  const lens = by('lens'),
    scene = by('scene')
  let stick = [0, 0],
    device = -1,
    held = [],
    armed = false,
    mode = '',
    pointerFamily = 'mouse'
  const pressed = new Set(),
    contacts = new Map()
  const use = (family) => {
    if (mode === family) return
    mode = family
    explain(mode)
  }
  const rate = () => {
    const x = Number(pressed.has('arrowright')) - Number(pressed.has('arrowleft'))
    const y = Number(pressed.has('arrowdown')) - Number(pressed.has('arrowup'))
    controls.rate(clock(), x, y, ...stick, pressed.has('shift') ? 0.33 : 1)
    dirty()
  }
  const neutral = () => {
    pressed.clear()
    contacts.clear()
    stick = [0, 0]
    held = []
    armed = false
    controls.neutral(clock())
    dirty()
  }
  const go = (key) => {
    if (['prev', 'next', 'jump'].includes(key) && !frozen()) return
    by(key).click()
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      pointerFamily = e.pointerType === 'touch' ? 'touch' : 'mouse'
      use(pointerFamily)
    },
    true,
  )
  for (const b of document.querySelectorAll('#app button')) {
    b.addEventListener('click', (e) => {
      if (e.detail > 0 && b === document.activeElement) b.blur()
    })
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || blocked()) return
    const key = e.key.toLowerCase(),
      modal = dialog()
    if (modal) {
      if (modal.id === 'languages') {
        if (key === 'escape' || key === 'l') {
          e.preventDefault()
          if (!e.repeat) by('cancel').click()
        }
        return
      }
      if (key === 'l') {
        e.preventDefault()
        if (!e.repeat) modal.querySelector('[data-language]').click()
        return
      }
      if (
        !e.repeat &&
        (key === 'escape' ||
          (modal.id === 'book' && key === 'j') ||
          (modal.id === 'manual' && ['?', '/'].includes(key)))
      ) {
        e.preventDefault()
        modal.close()
      }
      return
    }
    if (e.target instanceof HTMLInputElement && arrows.includes(key)) return
    if (key === ' ' && e.target instanceof HTMLButtonElement) return
    if (arrows.includes(key) || key === 'shift') {
      if (key !== 'shift') e.preventDefault()
      if (!e.repeat && !pressed.has(key)) {
        pressed.add(key)
        use('keyboard')
        rate()
      }
      return
    }
    if (Object.hasOwn(hotkeys, key)) {
      const action = hotkeys[key]
      e.preventDefault()
      if (!e.repeat || ['in', 'out', 'prev', 'next'].includes(action)) {
        use('keyboard')
        go(action)
      }
    }
  })
  document.addEventListener('keyup', (e) => {
    if (pressed.delete(e.key.toLowerCase())) rate()
  })
  scene.onpointerdown = (e) => {
    if (e.button !== 0 || blocked() || contacts.size >= 2) return
    scene.setPointerCapture(e.pointerId)
    contacts.set(e.pointerId, [e.clientX, e.clientY])
  }
  function pinch() {
    const [a, b] = [...contacts.values()]
    const rect = scene.getBoundingClientRect()
    return {
      span: Math.hypot(a[0] - b[0], a[1] - b[1]),
      x: (a[0] + b[0] - rect.width) * 0.5 - rect.left,
      y: (a[1] + b[1] - rect.height) * 0.5 - rect.top,
    }
  }
  scene.onpointermove = (e) => {
    if (!contacts.has(e.pointerId)) return
    const [x, y] = contacts.get(e.pointerId)
    const pair = contacts.size === 2 ? pinch() : null
    contacts.set(e.pointerId, [e.clientX, e.clientY])
    const size = scene.clientHeight
    if (size < 1) return
    if (pair) {
      // Scale the old offset into the new lens before moving the center.
      // This also cancels artificial drift from two sequential move events.
      const next = pinch(),
        was = controls.lens
      if (pair.span > 5 && next.span > 5) zoom((was * next.span) / pair.span)
      const k = controls.lens / was
      controls.move(clock(), (next.x - pair.x * k) / size, (next.y - pair.y * k) / size)
    } else controls.move(clock(), (e.clientX - x) / size, (e.clientY - y) / size)
    dirty()
  }
  scene.onlostpointercapture =
    scene.onpointercancel =
    scene.onpointerup =
      (e) => contacts.delete(e.pointerId)
  scene.addEventListener(
    'wheel',
    (e) => {
      if (blocked() || e.ctrlKey || e.metaKey) return
      e.preventDefault()
      use('mouse')
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 340 : 1
      zoom(controls.lens * Math.exp(-Math.max(-0.5, Math.min(0.5, e.deltaY * scale * 0.0013))))
    },
    { passive: false },
  )
  lens.oninput = () => zoom(lens.valueAsNumber)
  by('out').onclick = () => zoom(controls.lens / 1.17)
  by('in').onclick = () => zoom(controls.lens * 1.17)
  function poll(delta) {
    const p = pad()
    if (!p) {
      if (device !== -1) {
        stick = [0, 0]
        device = -1
        armed = false
        held = []
        rate()
        if (mode === 'pad') use(pointerFamily)
      }
      return
    }
    if (device !== p.index) {
      device = p.index
      armed = false
      held = []
      stick = [0, 0]
      rate()
    }
    const axis = (i) => Math.min(1, Math.max(-1, p.axes[i] || 0))
    const pair = [axis(2), axis(3)],
      busy = Math.hypot(...pair) > 0.15
    const trigger = (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0)
    const down = p.buttons.map((b) => b.pressed)
    if (!armed) {
      if (!busy && Math.abs(trigger) < 0.08 && !down.some(Boolean)) armed = true
      return
    }
    const changed = down.findIndex((v, i) => v && !held[i])
    held = down
    const modal = dialog()
    if (changed !== -1) {
      use('pad')
      if (modal) {
        dialogCommand(modal, changed)
        if (!modal.open) neutral()
      } else if (face[changed]) go(face[changed])
      if (!armed) return
    }
    if (modal) return
    if (busy || Math.abs(trigger) > 0.08) use('pad')
    if ((busy || Math.hypot(...stick) > 0.15) && (pair[0] !== stick[0] || pair[1] !== stick[1])) {
      stick = pair
      rate()
    }
    if (Math.abs(trigger) > 0.08) zoom(controls.lens * Math.exp(trigger * delta * 0.00113))
  }
  use(matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse')
  return {
    neutral,
    poll,
    moving: () => pressed.size > 0 || Math.hypot(...stick) > 0.15,
    get mode() {
      return mode
    },
  }
}
