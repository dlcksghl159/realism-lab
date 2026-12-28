import { Bindings } from '../../skills/realism-lab/scripts/bindings.mjs'

export const commands = { ward: 'Parry', slip: 'Step', slash: 'Cut' }
export const directions = {
  up: 'Approach',
  down: 'Back away',
  left: 'Circle left',
  right: 'Circle right',
}
export const controls = { ...commands, ...directions }
const keys = {
  ward: 'KeyK',
  slip: 'Space',
  slash: 'KeyJ',
  up: 'KeyW',
  down: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
}
const pad = { ward: '4', slip: '0', slash: '2' }
const names = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', null, null, 'LS', 'RS']
const more = {
  Space: 'Space',
  ShiftLeft: 'Shift',
  ShiftRight: 'R Shift',
  Comma: ',',
  Period: '.',
  Slash: '/',
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '−',
  Equal: '=',
  Semicolon: ';',
  Backslash: '\\',
  Quote: "'",
}
const allowed = [
  ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (v) => 'Key' + v),
  ...Array.from('0123456789').flatMap((v) => ['Digit' + v, 'Numpad' + v]),
  ...Object.keys(more),
]
export function cap(device, code) {
  return device === 'pad'
    ? names[+code]
    : more[code] || code?.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'N')
}
export const speed = { Slow: 0.45, Steady: 0.7, Full: 1 }
export const options = {
  pace: ['Game speed', 'Steady', 'Full', 'Slow'],
  advice: ['Action hints', true],
  sound: ['Sound effects', true],
  guide: ['Audio signals', false],
  captions: ['Sound captions', true],
  outline: ['Blade outline', false],
  flash: ['Contact sparks', 'Auto', 'Off', 'On'],
  motion: ['Scenery motion', 'Auto', 'Reduced', 'Full'],
  large: ['Large text', false],
  solid: ['Solid panels', false],
  stick: ['Move with', 'Left stick', 'Right stick'],
  touch: ['Move pad', 'Auto', 'On', 'Off'],
  scenery: ['Scenery', 'Auto', 'Small', 'Full'],
  level: ['Graphics', 'Auto', 'Detail', 'Balanced', 'Light'],
}
export function optionsFor(data) {
  const values = {}
  for (const [k, [, base, ...list]] of Object.entries(options)) {
    const v = data?.values?.[k]
    values[k] = (typeof base === 'boolean' ? typeof v === 'boolean' : [base, ...list].includes(v))
      ? v
      : base
  }
  const mapping = {
    keys: new Bindings(keys, allowed, data?.keys),
    pad: new Bindings(
      pad,
      names.flatMap((v, i) => (v ? [String(i)] : [])),
      data?.pad,
    ),
  }
  return {
    values,
    mapping,
    adjust(k, dir = 1) {
      const [, base, ...list] = options[k]
      const arr = [base, ...list]
      values[k] =
        typeof base === 'boolean'
          ? !values[k]
          : arr[(arr.indexOf(values[k]) + dir + arr.length) % arr.length]
    },
    label: (device, action) => cap(device, mapping[device].code(action)),
    snapshot: () => ({
      values: { ...values },
      keys: mapping.keys.snapshot(),
      pad: mapping.pad.snapshot(),
    }),
  }
}
const local = 'lacquer-court-1'
export function preferences() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(local))
  } catch {}
  const pack = optionsFor(saved)
  pack.save = () => {
    try {
      localStorage.setItem(local, JSON.stringify(pack.snapshot()))
      return true
    } catch {
      return false
    }
  }
  return pack
}
