import { Bindings } from '../../skills/realism-lab/scripts/bindings.mjs'
import { hintKeys, q, write } from './panel.js'
import { Waypoint } from './marker.js'

const keyboard = {
  KeyW: 'Forward',
  KeyS: 'Back',
  KeyA: 'Left',
  KeyD: 'Right',
  Space: 'Jump',
  KeyE: 'Handle parcel',
  KeyC: 'Face target',
  ShiftLeft: 'Drive slowly',
  KeyJ: 'Turn left',
  KeyL: 'Turn right',
  KeyI: 'Tilt up',
  KeyK: 'Tilt down',
  KeyP: 'Pause',
  KeyR: 'Restart',
  KeyB: 'Compare lighting',
  KeyG: 'Race previous run',
  KeyH: 'Toggle guide',
  KeyF: 'Fullscreen',
}
const buttons = { jump: 'Jump', action: 'Handle parcel', center: 'Face target' }
const gamepad = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', null, null, 'LS', 'RS']
const numbers = Array.from({ length: 10 }, (_, i) => String(i))
const allowed = [
  ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (x) => 'Key' + x),
  ...numbers.map((n) => 'Digit' + n),
  ...numbers.map((n) => 'Numpad' + n),
  'Space',
  'ShiftLeft',
  'Comma',
  'Period',
  'Slash',
  'Semicolon',
  'Quote',
  'BracketLeft',
  'BracketRight',
  'Minus',
  'Equal',
  'Backslash',
  'NumpadAdd',
  'NumpadSubtract',
  'NumpadMultiply',
  'NumpadDivide',
]
const fixed = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'ShiftRight', 'Escape']
const names = {
  Space: 'Space',
  ShiftLeft: 'L Shift',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '-',
  Equal: '=',
  Backslash: '\\',
  NumpadAdd: 'N+',
  NumpadSubtract: 'N−',
  NumpadMultiply: 'N×',
  NumpadDivide: 'N÷',
}
const cap = (code) => names[code] || code.replace(/^Numpad/, 'N').replace(/^(Key|Digit)/, '')
function element(tag, label = '', id = '') {
  const el = document.createElement(tag)
  if (id) el.id = id
  if (label) el.textContent = label
  return el
}

export function mapping(data, save) {
  const keys = new Bindings(
    Object.fromEntries(Object.keys(keyboard).map((k) => [k, k])),
    allowed,
    data?.keyboard,
  )
  const pad = new Bindings(
    { jump: '0', action: '2', center: '5' },
    gamepad.flatMap((v, i) => (v ? [String(i)] : [])),
    data?.gamepad,
  )
  const axes = {
    invertX: data?.invertX === true,
    invertY: data?.invertY === true,
    sticks: data?.sticks === true,
  }
  const current = () => document.body.dataset.input
  const snapshot = () => ({ keyboard: keys.snapshot(), gamepad: pad.snapshot(), ...axes })
  const label = (action) => cap(keys.code(action))
  const mark = (action) => gamepad[Number(pad.code(action))]
  const print = (which, id) => (which === 'keyboard' ? label(id) : mark(id))
  function legend(which = current()) {
    hintKeys(which)
    q('expandBtn').title =
      (document.fullscreenElement ? 'Exit' : 'Enter') + ' fullscreen (' + label('KeyF') + ')'
    q('pauseBtn').title = 'Pause (' + label('KeyP') + ')'
    write(q('compare').firstElementChild, label('KeyB'))
    q('prompt').firstElementChild.removeAttribute('data-long')
    if (which === 'touch') return
    const direction = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(label)
    const drive = direction.join(direction.every((c) => c.length === 1) ? '' : ' ')
    const lines =
      which === 'gamepad'
        ? [
            axes.sticks ? 'Right stick' : 'Left stick',
            mark('jump'),
            mark('action'),
            axes.sticks ? 'Left stick' : 'Right stick',
            mark('center'),
          ]
        : [
            drive,
            label('Space'),
            label('KeyE'),
            'Drag',
            label('KeyC'),
            'Arrows',
            label('KeyJ') + ' / ' + label('KeyL'),
            label('KeyI') + ' / ' + label('KeyK'),
            label('ShiftLeft') + ' / R Shift',
            label('KeyP') + ' / Esc',
            ...['KeyR', 'KeyB', 'KeyG', 'KeyH', 'KeyF'].map(label),
          ]
    for (const selector of ['#learn kbd', '#shortcuts kbd', '#controls dd'])
      document.querySelectorAll(selector).forEach((item, i) => {
        if (i < lines.length) {
          write(item, lines[i])
          item.toggleAttribute('data-long', i === 0 && which === 'keyboard' && drive.length > 6)
        }
      })
    write(q('prompt').firstElementChild, lines[2])
    q('prompt').firstElementChild.toggleAttribute('data-long', lines[2].length > 2)
  }
  function adapt() {
    const text = q('hint')
    if (current() === 'gamepad') {
      if (text.textContent === 'Move the left stick to start' && axes.sticks)
        write(text, 'Move the right stick to start')
      if (text.textContent === 'Press A to jump') write(text, 'Press ' + mark('jump') + ' to jump')
    }
    if (current() === 'keyboard' && text.textContent === 'Press Space to jump')
      write(text, 'Press ' + label('Space') + ' to jump')
  }
  // Labels must have their final dimensions before the waypoint avoids them.
  class Guide extends Waypoint {
    place(...args) {
      adapt()
      return super.place(...args)
    }
  }
  let pending = null
  const sheet = q('settings')
  const help = sheet.querySelector('.help')
  const editor = element('div', '', 'mapEditor')
  const list = element('div', '', 'bindings')
  list.hidden = true
  const toggle = element('button', 'Change controls', 'mapOpen')
  toggle.setAttribute('aria-controls', list.id)
  toggle.setAttribute('aria-expanded', 'false')
  const message = element('p', '', 'bindMessage')
  message.setAttribute('role', 'status')
  const cards = []
  const editorNote = element(
    'p',
    'Select an action, then press a key or controller button. Esc or Menu cancels. Keyboard labels show US key positions.',
  )
  editorNote.className = 'note'
  list.append(editorNote)
  const clear = element('button', 'Reset controls', 'bindReset')
  const notice = element('div', '', 'bindNotice')
  notice.hidden = true
  const prompt = element('p', '', 'mapPrompt')
  prompt.setAttribute('role', 'status')
  const confirm = element('button', 'Swap', 'mapSwap'),
    cancel = element('button', 'Cancel', 'mapCancel')
  notice.append(prompt, confirm, cancel)
  function refresh() {
    for (const card of cards) {
      const s = print(card.which, card.id)
      write(card.btn.lastChild, s)
      card.btn.setAttribute('aria-label', card.title + ', ' + s)
    }
    legend()
  }
  function stop(text = '', focus = true) {
    if (!pending) return
    const card = pending.card
    pending = null
    notice.hidden = true
    card.btn.removeAttribute('aria-pressed')
    card.btn.after(message)
    write(message, text)
    if (focus && sheet.open) card.btn.focus({ preventScroll: true })
  }
  function assign(code, owner) {
    const { card } = pending
    const map = card.which === 'keyboard' ? keys : pad
    const result = map.assign(card.id, code, owner)
    if (result.ok) {
      refresh()
      if (result.changed) save()
      stop(card.title + ' · ' + print(card.which, card.id) + (owner ? ' · Swapped' : ''))
    } else if (result.reason === 'occupied') {
      const other = card.which === 'keyboard' ? keyboard[result.owner] : buttons[result.owner]
      pending.swap = { code, owner: result.owner }
      write(prompt, 'Swap ' + card.title + ' and ' + other + '?')
      confirm.hidden = false
      confirm.focus()
    } else write(prompt, 'Reserved or unavailable. Choose another control.')
  }
  confirm.onclick = () => {
    const next = pending?.swap
    if (next) assign(next.code, next.owner)
  }
  cancel.onclick = () => stop('Cancelled')
  function begin(card) {
    if (pending?.card === card) {
      stop('Cancelled')
      return
    }
    stop('', false)
    pending = { card }
    write(message, '')
    card.btn.after(notice)
    card.btn.setAttribute('aria-pressed', 'true')
    confirm.hidden = true
    notice.hidden = false
    write(
      prompt,
      card.which === 'keyboard' ? 'Press a key. Esc cancels.' : 'Press a button. Menu cancels.',
    )
    card.btn.focus({ preventScroll: true })
    notice.scrollIntoView({ block: 'nearest' })
  }
  for (const [which, title, rows] of [
    ['keyboard', 'Keyboard', keyboard],
    ['gamepad', 'Gamepad', buttons],
  ]) {
    list.append(element('h3', title))
    for (const [id, title] of Object.entries(rows)) {
      const btn = element('button', '', 'bind-' + id)
      btn.className = 'bindKey'
      btn.append(element('span', title), element('kbd'))
      const card = { btn, which, id, title }
      btn.onclick = () => begin(card)
      cards.push(card)
      list.append(btn)
    }
    const text =
      which === 'keyboard'
        ? 'Arrow keys, Enter, right Shift and Esc remain available for driving, handling, slow speed and pause.'
        : 'Standard layout. Menu pauses. Use the D-pad to navigate menus, A to select and B to go back.'
    const note = element('p', text)
    note.className = 'note'
    list.append(note)
  }
  list.append(clear)
  toggle.onclick = () => {
    stop('', false)
    list.hidden = !list.hidden
    toggle.setAttribute('aria-expanded', String(!list.hidden))
    write(toggle, list.hidden ? 'Change controls' : 'Close controls')
    if (list.hidden) toggle.focus()
  }
  editor.append(toggle, list)
  for (const [id, name] of [
    ['invertX', 'Invert horizontal look'],
    ['invertY', 'Invert vertical look'],
    ['sticks', 'Swap gamepad sticks'],
  ]) {
    const check = element('input', '', id)
    check.type = 'checkbox'
    check.checked = axes[id]
    const row = element('label', name)
    row.append(check)
    editor.append(row)
    check.onchange = () => {
      axes[id] = check.checked
      legend()
      save()
    }
  }
  clear.onclick = () => {
    stop('', false)
    keys.reset()
    pad.reset()
    for (const id of Object.keys(axes)) axes[id] = q(id).checked = false
    clear.after(message)
    write(message, 'Controls restored')
    refresh()
    save()
  }
  help.after(editor)
  sheet.addEventListener('close', () => stop('', false))
  window.addEventListener('blur', () => stop('', false))
  document.addEventListener('pointerdown', (e) => {
    if (pending && !notice.contains(e.target) && !pending.card.btn.contains(e.target)) stop('', false)
  })
  document.addEventListener('focusin', (e) => {
    if (pending && !notice.contains(e.target) && !pending.card.btn.contains(e.target)) stop('', false)
  })
  function capture(e) {
    if (!pending || !sheet.open) return false
    if (e.code === 'Tab') {
      stop('', false)
      return false
    }
    if (e.metaKey || e.altKey || e.ctrlKey) {
      stop('', false)
      return true
    }
    e.preventDefault()
    if (e.repeat || e.isComposing) return true
    if (e.code === 'Escape') {
      stop('Cancelled')
      return true
    }
    if (pending.swap) {
      if (e.code === 'Enter' || e.code === 'Space') confirm.click()
      return true
    }
    if (pending.card.which === 'keyboard') assign(e.code)
    return true
  }
  function capturePad(edge) {
    if (!pending || !sheet.open) return false
    if (edge(9)) {
      stop('Cancelled')
      return true
    }
    if (pending.swap) {
      if (edge(0)) confirm.click()
      else if (edge(1)) stop('Cancelled')
      return true
    }
    if (pending.card.which === 'gamepad') {
      for (let i = 0; i < gamepad.length; i++)
        if (gamepad[i] && edge(i)) {
          assign(String(i))
          break
        }
    } else if (edge(1)) stop('Cancelled')
    return true
  }
  refresh()
  return {
    snapshot,
    legend,
    capture,
    capturePad,
    axes,
    guide: new Guide(),
    code(raw) {
      const value = fixed.includes(raw) ? raw : keys.action(raw)
      if (axes.invertX && ['KeyJ', 'KeyL'].includes(value)) return value === 'KeyJ' ? 'KeyL' : 'KeyJ'
      if (axes.invertY && ['KeyI', 'KeyK'].includes(value)) return value === 'KeyI' ? 'KeyK' : 'KeyI'
      return value
    },
    button: (action) => Number(pad.code(action)),
    look: (x, y) => [axes.invertX ? -x : x, axes.invertY ? -y : y],
  }
}
