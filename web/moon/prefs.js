import { Bindings } from '../../skills/realism-lab/scripts/bindings.mjs'

export const actions = {
  up: 'Move up',
  left: 'Move left',
  down: 'Move down',
  right: 'Move right',
  use: 'Wind',
  quiet: 'Walk quietly',
  bell: 'Leave a bell',
  map: 'Desk map',
  photo: 'Photo mode',
}
const keys = {
  up: 'KeyW',
  left: 'KeyA',
  down: 'KeyS',
  right: 'KeyD',
  use: 'KeyE',
  quiet: 'ShiftLeft',
  bell: 'KeyQ',
  map: 'KeyM',
  photo: 'KeyP',
}
const pad = { use: '0', quiet: '4', bell: '2', map: '3', photo: '5' }
const letters = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (c) => 'Key' + c)
const keypad = Array.from('1234567890').flatMap((c) => ['Digit' + c, 'Numpad' + c])
const special = {
  ShiftLeft: 'Shift',
  ShiftRight: 'R Shift',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '−',
  Equal: '=',
  Backslash: '\\',
}
const fixed = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Space: 'use',
  Enter: 'use',
}
const labels = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', null, null, 'LS', 'RS']
export const padCodes = labels.flatMap((v, i) => (v ? [String(i)] : []))
export function cap(device, code) {
  if (device === 'pad') return labels[Number(code)]
  return special[code] || code.replace(/^Numpad/, 'N').replace(/^(Key|Digit)/, '')
}
export function keyAction(table, raw) {
  return (
    fixed[raw] ||
    table.action(raw) ||
    (raw === 'ShiftRight' && table.code('quiet') === 'ShiftLeft' ? 'quiet' : undefined)
  )
}

export const settings = {
  sound: ['Sound effects', false],
  motion: ['Motion', 'System', 'Reduced', 'Full'],
  captions: ['Sound captions', true],
  contrast: ['Solid HUD', false],
  large: ['Large text', false],
  guide: ['Control hints', true],
  toggle: ['Toggle quiet walk', false],
  stick: ['Move with', 'Left stick', 'Right stick'],
  quality: ['Graphics', 'Auto', 'Detail', 'Balanced', 'Light'],
}
export function configure(data) {
  const mapping = {
    keys: new Bindings(keys, [...letters, ...keypad, ...Object.keys(special)], data?.keys),
    pad: new Bindings(pad, padCodes, data?.pad),
  }
  const prefs = {}
  for (const [name, [, base, ...choices]] of Object.entries(settings)) {
    const v = data?.prefs?.[name]
    prefs[name] = (typeof base === 'boolean' ? typeof v === 'boolean' : [base, ...choices].includes(v))
      ? v
      : base
  }
  const label = (dev, action) => cap(dev, mapping[dev].code(action))
  const move = (name, dir = 1) => {
    const [, base, ...choices] = settings[name]
    const options = [base, ...choices]
    const i = options.indexOf(prefs[name])
    prefs[name] =
      typeof base === 'boolean' ? !prefs[name] : options[(i + dir + options.length) % options.length]
  }
  const mode = ['drift', 'play', 'rush'].includes(data?.mode) ? data.mode : 'play'
  const plan = {
    mode,
    mapping,
    prefs,
    label,
    move,
    snapshot: () => ({
      mode: plan.mode,
      prefs: { ...prefs },
      keys: mapping.keys.snapshot(),
      pad: mapping.pad.snapshot(),
    }),
  }
  return plan
}

export function preferences() {
  const store = 'moonwinder-options-v1'
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(store))
  } catch {}
  const plan = configure(saved)
  plan.save = () => {
    try {
      localStorage.setItem(store, JSON.stringify(plan.snapshot()))
      return true
    } catch {
      return false
    }
  }
  return plan
}
