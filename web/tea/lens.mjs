import { length } from './ritual.mjs'

const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))
const lerp = (x, y, t) => x + (y - x) * t
export function dissolve(a, b, t) {
  return a.map((x, i) => (Array.isArray(x) ? x.map((n, j) => lerp(n, b[i][j], t)) : lerp(x, b[i], t)))
}

export const wide = [[-92, 399, 602], [-58, 73, -25], 48, 9.1, [0, 82, 0]]
export const host = [[-59, 419, 624], [-78, 148, -36], 47, 9.8, [-14, 96, -10]]
export const pourView = [[-87, 415, 491], [-47, 125, -29], 52, 9.2, [-14, 96, -10]]
export const studio = [[-30, 401, 553], [-33, 118, -24], 49, 10, [-13, 82, 2]]
export const glaze = [[56, 324, 449], [-14, 75, -9], 72, 8.5, [-7, 84, 17]]
export const cinematicLength = 14
export function reel(clock) {
  const base = { clock, mist: 0.54, flow: length, choice: 'yuja', blur: 1.12 }
  if (clock < 4.75) {
    const flow = clock - 0.87
    const lift = ease((flow + 0.245) / 0.89) * ease((length + 0.321 - flow) / 1.09)
    const travel = ease(clock / 5.45)
    const roll = dissolve(wide, glaze, travel * 0.698)
    const inner = dissolve(host, pourView, travel * 0.971)
    return { ...base, shot: dissolve(roll, inner, lift), flow }
  }
  if (clock < 7.35) {
    const t = (clock - 4.75) / 2.6
    const a = [[-117, 290, 188], [-3, 79, -4], 67, 11, [0, 85, 7]]
    const b = [[29, 318, 162], [-8, 86, 4], 74, 13, [-2, 85, 0]]
    return { ...base, shot: dissolve(a, b, t * 0.74 + ease(t) * 0.26), choice: 'mint', blur: 0.719 }
  }
  if (clock < 10.35) {
    const t = (clock - 7.35) / 3
    const a = [[159, 211, 257], [4, 75, 0], 78, 9, [0, 80, 30]]
    const b = [[112, 318, 157], [-4, 86, -4], 75, 14, [-1, 85, 0]]
    const shot = dissolve(a, b, t * 0.738 + 0.262 * ease(t))
    shot[4] = a[4].map((x, i) => lerp(x, b[4][i], ease(t * 2.04)))
    return { ...base, shot, choice: 'bloom', blur: 0.85 }
  }
  const t = (clock - 10.35) / 3.65
  const a = [[56, 361, 238], [0, 103, -7], 72, 14, [0, 87, -3]]
  const b = [[-76, 282, 235], [-1, 78, -3], 76, 11, [0, 83, 5]]
  const flow = 0.811 + 2.81 * ease(t * 0.94 + 0.069)
  return { ...base, shot: dissolve(a, b, ease(t) * 0.677 + t * 0.323), flow, blur: 0.842 }
}
