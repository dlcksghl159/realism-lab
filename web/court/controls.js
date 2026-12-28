import { focusMap, MenuStick } from '../../skills/realism-lab/scripts/focus.mjs'
import { commands } from './options.js'
import { all, el, focus, items } from './elements.js'

const arrows = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }
const pressed = (pad, i) => pad.buttons[i]?.pressed || pad.buttons[i]?.value > 0.55
function unit(x, y, dead) {
  const length = Math.hypot(x, y)
  if (length <= dead) return [0, 0]
  const r = Math.min(1, (length - dead) / (1 - dead)) / length
  return [x * r, y * r]
}
const movement = () => [0, 0]
export function connect(ui) {
  const keys = new Map(),
    hands = new Map()
  const { values, mapping } = ui.options
  const cursor = new MenuStick()
  const active = () => ui.page === 'play'
  let padMove = movement(),
    touchMove = movement(),
    last = movement(),
    keyDevice = 'keys',
    pointer,
    previous,
    controller,
    ready = false
  let buttons = []
  const stick = el('stick'),
    tip = stick.querySelector('b')
  function select(dev) {
    keyDevice = dev
    document.body.toggleAttribute('data-pad', dev === 'pad')
    ui.device(dev)
  }
  function axes() {
    let x = padMove[0] + touchMove[0],
      y = padMove[1] + touchMove[1]
    for (const a of keys.values()) {
      if (a === 'right') x++
      if (a === 'left') x--
      if (a === 'up') y++
      if (a === 'down') y--
    }
    return unit(x, y, 0)
  }
  function emit(edges = [], time = performance.now()) {
    if (!active()) return
    const [side, forward] = axes()
    if (!edges.length && last[0] === side && last[1] === forward) return
    last = [side, forward]
    ui.send(time, { side, forward, edges })
  }
  function reset() {
    keys.clear()
    hands.clear()
    pointer = null
    tip.style.transform = ''
    padMove = movement()
    touchMove = movement()
    last = movement()
    previous = null
    ready = false
    cursor.reset()
    for (const btn of all('#actions button')) btn.classList.remove('held')
  }
  function walk(dir) {
    const nodes = items(el(ui.page))
    if (!nodes.length) return
    const selected = nodes.indexOf(document.activeElement)
    if (selected < 0) {
      focus(nodes[0])
      return
    }
    const here = nodes[selected]
    if (ui.page === 'sheet' && (dir === 'up' || dir === 'down')) {
      const area = el('scroll')
      const interactive = items(area)
      const up = dir === 'up'
      const border = up ? interactive[0] : interactive.at(-1)
      const more = up ? area.scrollTop > 1 : area.scrollTop + area.clientHeight < area.scrollHeight - 1
      if (more && (here === area || here === border)) {
        area.scrollBy({
          top: (up ? -1 : 1) * Math.max(36, area.clientHeight * 0.65),
          behavior: 'instant',
        })
        return
      }
    }
    const forward = dir === 'right' ? 1 : dir === 'left' ? -1 : 0
    if (forward) {
      if (here.dataset.option) {
        ui.perform('option', here, forward)
        return
      }
      if (here.type === 'range') {
        const n = here.id === 'cursor' ? 6 : 1
        if (forward > 0) here.stepUp(n)
        else here.stepDown(n)
        here.dispatchEvent(new Event('input'))
        return
      }
    }
    if (dir === 'up' || dir === 'down' || dir === 'right' || dir === 'left') {
      const net = focusMap(
        nodes.map((b, i) => {
          const { x, y, width, height } = b.getBoundingClientRect()
          return { id: String(i), x, y, width, height }
        }),
      )
      const next = net.walk(String(selected), dir, previous)
      previous = next
      const target = nodes[next.to]
      if (target !== here) {
        focus(target)
        return
      }
    }
    const step = dir === 'up' || dir === 'left' ? -1 : 1
    previous = null
    focus(nodes[(selected + step + nodes.length) % nodes.length])
  }
  function press(e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
    if (e.code === 'Escape') {
      e.preventDefault()
      if (!e.repeat) ui.back()
      return
    }
    if (ui.binding && e.code !== 'Tab' && e.code !== 'Enter') {
      e.preventDefault()
      if (!e.repeat) ui.bind('keys', e.code)
      return
    }
    if (e.code === 'Tab') {
      previous = null
      select('keys')
      const links = items(el(ui.page))
      const i = links.indexOf(document.activeElement)
      if (
        ui.page !== 'title' &&
        links.length &&
        (i < 0 || (e.shiftKey ? i === 0 : i === links.length - 1))
      ) {
        e.preventDefault()
        focus(e.shiftKey ? links.at(-1) : links[0])
      }
      return
    }
    const arrow = arrows[e.code]
    if (active()) {
      const cmd = arrow || mapping.keys.action(e.code)
      // Space belongs to the assigned combat action. Enter always selects a focused control.
      if (cmd) {
        e.preventDefault()
        if (!e.repeat && !keys.has(e.code)) {
          select('keys')
          keys.set(e.code, cmd)
          emit(commands[cmd] ? [cmd] : [], e.timeStamp)
        }
        return
      }
      if (e.code === 'Enter' && document.activeElement === el('play')) {
        e.preventDefault()
        if (!e.repeat) ui.back()
      }
      return
    }
    if (arrow) {
      e.preventDefault()
      select('keys')
      if (ui.page === 'photo' && document.activeElement.type !== 'range') {
        ui.arena.pan(arrow)
      } else walk(arrow)
      return
    }
    if (e.code === 'Enter' || e.code === 'Space') {
      select('keys')
      if (e.repeat) {
        e.preventDefault()
        return
      }
      if (ui.page === 'title' && document.activeElement === document.body) {
        e.preventDefault()
        document.querySelector('button.current').click()
      }
    }
  }
  window.addEventListener('keydown', press)
  window.addEventListener('keyup', (e) => {
    if (keys.delete(e.code)) emit([], e.timeStamp)
  })
  function rest(e) {
    if (e.pointerId === pointer) {
      tip.style.transform = ''
      pointer = null
      touchMove = movement()
      emit([], e.timeStamp)
    }
    const btn = hands.get(e.pointerId)
    if (btn) {
      hands.delete(e.pointerId)
      btn.classList.remove('held')
    }
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    window.addEventListener(name, rest)
  window.addEventListener(
    'pointerdown',
    (e) => {
      previous = null
      if (!e.target.closest('button[data-key],#stick') && active() && e.pointerType !== 'touch') return
      if (e.pointerType === 'touch' || e.pointerType === 'pen') select('touch')
      else if (keyDevice === 'pad') select('keys')
    },
    true,
  )
  for (const btn of all('#actions button')) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || btn.disabled || !active()) return
      e.preventDefault()
      btn.setPointerCapture(e.pointerId)
      btn.classList.add('held')
      hands.set(e.pointerId, btn)
      emit([btn.dataset.key], e.timeStamp)
    })
    btn.addEventListener('click', (e) => {
      if (!e.detail) emit([btn.dataset.key], e.timeStamp)
    })
  }
  const slide = (e) => {
    if (pointer !== e.pointerId) return
    const box = stick.getBoundingClientRect(),
      r = box.width * 0.38
    const offset = [
      (e.clientX - box.x - box.width * 0.5) / r,
      (box.y + box.height * 0.5 - e.clientY) / r,
    ]
    touchMove = unit(...offset, 0.118)
    const [x, y] = unit(...offset, 0)
    tip.style.transform = `translate(${r * x}px,${-r * y}px)`
    emit([], e.timeStamp)
  }
  stick.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointer != null) return
    e.preventDefault()
    pointer = e.pointerId
    stick.setPointerCapture(pointer)
    slide(e)
  })
  stick.addEventListener('pointermove', slide)
  const act = () => {
    const current = document.activeElement
    const links = items(el(ui.page))
    if (links.includes(current)) current.click()
    else (document.querySelector('#title:not([hidden]) button.current') || links[0])?.click()
  }
  function poll(time) {
    if (!navigator.getGamepads || document.hidden) return
    let list
    try {
      list = Array.from(navigator.getGamepads()).filter(
        (p) => p && p.connected && p.mapping === 'standard',
      )
    } catch {
      return
    }
    const pad = list.find((p) => p.index === controller) ?? list[0]
    if (!pad || pad.index !== controller) {
      const lost = controller != null && keyDevice === 'pad'
      controller = pad?.index
      buttons = []
      ready = false
      if (lost) {
        select('keys')
        ui.blur()
      }
      // The first sample can already establish neutral. Ignore an inherited press
      // until we have seen all buttons up and the movement stick centred.
      if (!pad) return
    }
    const next = Array.from(pad.buttons, (_, i) => !!pressed(pad, i))
    const newly = (i) => next[i] && !buttons[i]
    const down = next.flatMap((v, i) => (v && newly(i) ? [i] : []))
    const u = values.stick === 'Right stick' ? 2 : 0
    const x = pad.axes[u] || 0,
      y = pad.axes[u + 1] || 0
    const dx = Number(!!next[15]) - Number(!!next[14]),
      dy = Number(!!next[13]) - Number(!!next[12])
    buttons = next
    if (!ready) {
      if (!next.some(Boolean) && Math.hypot(x, y) < 0.34) {
        ready = true
        cursor.step(0, 0, time)
      }
      return
    }
    if (down.length || Math.hypot(x, y) > 0.34) select('pad')
    if (ui.binding) {
      if (down.includes(9) || down.includes(8)) ui.back()
      else if (down.length) ui.bind('pad', String(down[0]))
      return
    }
    if (active()) {
      if (down.includes(9) || down.includes(8)) {
        ui.back()
        return
      }
      if (ui.arena.round.automatic) {
        if (down.includes(0)) ui.perform('take')
        else if (down.includes(2)) ui.perform('review')
        return
      }
      padMove = unit(dx || x, -dy || -y, 0.22)
      emit(down.map((i) => mapping.pad.action(String(i))).filter(Boolean), time)
      return
    }
    if (down.includes(1) || down.includes(8) || down.includes(9)) {
      ui.back()
    } else if (down.includes(0)) {
      act()
    } else {
      if (ui.page === 'photo') {
        const [a, b] = unit(pad.axes[2] || 0, pad.axes[3] || 0, 0.22)
        if (a || b) ui.arena.rotate(a * 0.031, b * 0.018)
      }
      const d = cursor.step(dx || pad.axes[0] || 0, dy || pad.axes[1] || 0, time)
      if (d) walk(d)
    }
  }
  return { poll, reset, walk }
}
