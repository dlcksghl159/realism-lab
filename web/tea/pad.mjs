/** Convert standard mapped pads to neutral-gated commands. Never inherit held input. */
export function gamepad() {
  let held = new Set(),
    device = null
  const buttons = {
    0: 'confirm',
    1: 'cancel',
    2: 'undo',
    3: 'hint',
    4: 'book',
    5: 'sound',
    8: 'camera',
    9: 'start',
    12: 'up',
    13: 'down',
    14: 'left',
    15: 'right',
  }
  function clear() {
    held = new Set()
    device = null
  }
  function poll(pads) {
    let p = pads.find((p) => p?.mapping === 'standard' && p.index === device)
    if (!p) p = pads.find((p) => p?.mapping === 'standard' && p.connected !== false)
    if (!p || p.connected === false) {
      clear()
      return []
    }
    const next = new Set()
    for (const [i, name] of Object.entries(buttons)) if (p.buttons[i]?.pressed) next.add(name)
    const [x = 0, y = 0] = p.axes
    for (const [v, name] of [
      [x, 'right'],
      [-x, 'left'],
      [y, 'down'],
      [-y, 'up'],
    ]) {
      if (v > (held.has(name) ? 0.37 : 0.61)) next.add(name)
    }
    const commands = device === p.index ? [...next].filter((k) => !held.has(k)) : []
    device = p.index
    held = next
    if (commands.includes('cancel') || commands.includes('start'))
      return [commands.includes('cancel') ? 'cancel' : 'start']
    // A simultaneous press should never close a menu and spend stock beneath it.
    if (commands.length > 1) return []
    return commands
  }
  return {
    poll,
    clear,
    get selecting() {
      return held.has('confirm')
    },
  }
}
