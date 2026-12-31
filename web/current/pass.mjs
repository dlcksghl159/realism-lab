// Time is stored as an integer at 60 Hz. The two passes cross at frame 360.
export const total = 720,
  anchor = 360
export const clamp = (x, l, h) => Math.min(Math.max(x, l), h)
export function route(hash, tags) {
  const values = hash.replace(/^#/, '').split('/')
  const [tag, mode, ride, tenths, travel, blur, detail, frame] = values
  const read = (token, lo, hi, fallback) =>
    /^(?:0|[1-9]\d{0,2})$/.test(token) && +token >= lo && +token <= hi ? +token : fallback
  return {
    tag: tags.includes(tag) ? tag : 'en',
    cut: mode === 'cut',
    moving: ride !== 'still' && mode !== 'still',
    tenths: read(tenths, 1, 90, 70),
    short: travel === 'L' || mode === 'cross' ? -1 : 1,
    blur: ['2', '12'].includes(blur) ? +blur : 0,
    detail: detail !== '0',
    tick: read(frame, 0, total, anchor),
  }
}
export function address(s) {
  return (
    '#' +
    [
      s.tag,
      s.cut ? 'cut' : 'sea',
      s.moving ? 'ride' : 'still',
      s.tenths,
      s.short < 0 ? 'L' : 'R',
      s.blur,
      +s.detail,
      s.tick,
    ].join('/')
  )
}
export const speed = (s) => (s.moving ? s.tenths / 10 : 0)
export function pose(s) {
  const time = s.tick / 60,
    v = speed(s)
  return { time, speed: v, cameraX: v * (time - 6), blur: s.blur, short: s.short, detail: s.detail }
}
export function advance(job, base, ticks) {
  const n = Math.max(0, Math.round(ticks))
  if (job === 'pair') {
    if (n < 240) return { tick: 240 + n, moving: false, done: false }
    return { tick: clamp(n, 240, 480), moving: true, done: n >= 480 }
  }
  return { tick: Math.min(total, base + n), done: base + n >= total }
}
export function cue(s, blur, fn) {
  const rows = [
    { length: 128, amplitude: 1 },
    { length: 16, amplitude: 0.5, direction: [s.short, 0] },
  ]
  const values = fn(rows, { sigma: blur, velocity: [speed(s), 0] })
  return { score: values.moving, heading: values.movingSign, zero: values.zeroSpeed }
}
