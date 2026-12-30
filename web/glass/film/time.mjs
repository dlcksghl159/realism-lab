import { frames, fps, pose as framePose, attempts } from '../../../studies/threshold/film/edit.mjs'
import { timing, share } from '../session.mjs'
export { frames, fps }
export const chapters = ['trolley', 'turn', 'early37', 'line', 'early38', 'through']
export const starts = [0, 126, 276, 372, 510, 594]
export const subtitles = [0, 60, 126, 189, 276, 372, 420, 510, 594, 672, 780]
export const slot = (items, n) => items.findLastIndex((v) => n >= v)
export function frameAt(seconds, presentation = false) {
  const frame = presentation ? Math.round(seconds * fps) : Math.floor(seconds * fps)
  return Math.min(frames - 1, Math.max(0, Number.isFinite(frame) ? frame : 0))
}
export const stamp = (f) =>
  '00:' +
  String(Math.floor(f / fps)).padStart(2, '0') +
  '.' +
  String(Math.round(((f % fps) * 100) / fps)).padStart(2, '0')
export const seekTime = (frame) => (frame + 0.48) / fps
export function position(frame) {
  const p = framePose(frame + 0.5)
  // The drawing approaches each extremum on its own time axis.
  if (p.i === 5) {
    const t = Math.min(p.u / 0.348, 1)
    const delta = 0.003 * (1 - t * t * (3 - 2 * t))
    return attempts.map((a) => ({ ...timing(a.ticks), t: a.at - delta }))
  }
  const row = timing(p.i > 5 ? 38 : 37, p.eye ? 'ride' : 'plan')
  return [{ ...row, t: p.t }]
}
export function link(s, tag) {
  return './' + share(s, tag)
}
export function parse(hash, editions) {
  const [lang, f] = hash.replace(/^#/, '').split('/')
  const tag = Object.hasOwn(editions, lang) ? lang : 'en'
  return { tag, frame: /^\d{1,3}$/.test(f) && Number(f) < frames ? Number(f) : 0 }
}
