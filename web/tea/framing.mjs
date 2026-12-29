import { dissolve, wide, studio, host, pourView, glaze } from './lens.mjs'
import { length } from './ritual.mjs'
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export function look({ width, height, area = width, portable = false, fixed = false, flow = 0 }) {
  const fraction = area / width
  const aspect = width / height
  const high = [[5, 410, 567], [-29, 58, -11], 49, 8.76, [0, 84, 4]]
  const shot = portable ? [[-46, 476, 442], [-17, 66, -7], 52, 8.2, [0, 80, 4]] : high
  const raised = portable
    ? [[-39, 398, 485], [-29, 131, -28], 50, 9.5, [-10, 95, -11]]
    : dissolve(host, pourView, 0.51)
  const lifting = ease((flow + 0.006) / 0.71) * ease((length + 0.062 - flow) / 0.74)
  const cfg = fixed ? studio : dissolve(shot, raised, lifting)
  const scale = portable ? Math.min(1.104, 1.145 / aspect) : Math.min(fraction * 1.026, 1.151 / aspect)
  const offset = 1 - fraction
  const rise = (portable ? 0.052 : 0.049) + (fixed ? -0.071 : -0.078 * lifting)
  return { shot: cfg, offset, rise, scale }
}
