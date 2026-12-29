import { focusMap, MenuStick } from '../../skills/realism-lab/scripts/focus.mjs'

const choices = 'button:not(:disabled),input,a[href],summary'
export function input({ root, primary, undo, back }) {
  let controller = null,
    held = null,
    previous = null
  const stick = new MenuStick()
  function reset() {
    controller = null
    held = null
    previous = null
    stick.reset()
  }
  function walk(direction, pad = false) {
    const scope = root()
    const nodes = [...scope.querySelectorAll(choices)].filter(
      (el) => el.getClientRects().length && el.getBoundingClientRect().height > 0,
    )
    const focused = document.activeElement
    if (pad && focused.type === 'range' && ['left', 'right'].includes(direction)) {
      focused[direction === 'left' ? 'stepDown' : 'stepUp'](5)
      focused.dispatchEvent(new Event('input'))
      return
    }
    const origin = nodes.indexOf(focused)
    let to = primary()
    if (origin >= 0) {
      const graph = focusMap(
        nodes.map((node, i) => {
          const { x, y, width, height } = node.getBoundingClientRect()
          return { id: String(i), x, y, width, height }
        }),
      )
      const step = graph.walk(String(origin), direction, previous)
      previous = step
      to = nodes[Number(step.to)]
    }
    if (!nodes.includes(to)) to = nodes[0]
    to?.focus({ preventScroll: true })
    to?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function poll(time) {
    if (!navigator.getGamepads || document.hidden || !document.hasFocus()) return
    let pad
    try {
      const pads = Array.from(navigator.getGamepads()).filter(
        (p) => p && p.connected && p.mapping === 'standard',
      )
      pad = pads.find((p) => p.index === controller) ?? pads[0]
    } catch {
      return
    }
    if (!pad) {
      if (controller !== null) reset()
      return
    }
    if (pad.index !== controller) {
      reset()
      controller = pad.index
    }
    const next = pad.buttons.map((b) => b?.pressed || b?.value > 0.55)
    const x = pad.axes[0] || 0,
      y = pad.axes[1] || 0
    if (!held) {
      if (!next.some(Boolean) && Math.hypot(x, y) < 0.33) {
        held = next
        stick.step(0, 0, time)
      }
      return
    }
    const down = next.map((v, i) => v && !held[i])
    held = next
    const u = +!!next[15] - +!!next[14],
      v = +!!next[13] - +!!next[12]
    const direction = stick.step(u || x, v || y, time)
    if (!direction && !down.some(Boolean)) return
    document.body.classList.add('using-pad')
    if (down[1] || down[8] || down[9]) back()
    else if (down[4]) undo()
    else if (down[0]) {
      const el = document.activeElement
      if (root().contains(el) && el.matches(choices)) el.click()
      else primary()?.click()
    } else if (down[5]) walk('next', true)
    else if (direction) walk(direction, true)
  }
  const release = () => {
    previous = null
    document.body.classList.remove('using-pad')
  }
  window.addEventListener('pointerdown', release, true)
  window.addEventListener('keydown', release, true)
  return { poll, reset, walk }
}
