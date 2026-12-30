/** Draw in the miniature view. A displayed pixel (a,b) covers a square beginning at
 * (phaseX + a * step, phaseY + b * step) in the original 384 × 216 illustration.
 */
import { W, H, copyInGray } from './paint.mjs'
import { render, plants } from './hedge.mjs'

const diamond = ['...#...', '..#a#..', '.#asa#.', '#asssa#', '.#asa#.', '..#a#..', '...#...']
const ribbon = ['#######', '#sssss#', '#bbbbb#', '.#sss#.', '..#s#..', '...#...']
const short = ['#######', '#sssss#', '#bbbbb#', '.#sss#.', '..###..']
const color = { '#': 0x102731, s: 0xfff7ce, a: 0xffdc69, b: 0x2476a2 }

export function reduce(src, step, u = 0, v = 0) {
  if (step === 1) return new Uint32Array(src)
  const w = W / step,
    h = H / step
  const output = new Uint32Array(w * h)
  let k = 0
  for (let y = v; y < H; y += step) for (let x = u; x < W; x += step) output[k++] = src[y * W + x]
  return output
}

export function badge(i, kind, step, u, v, layout) {
  const { x, y } = plants[i]
  const pattern = kind === 'ripe' ? diamond : layout === 'reserve' ? short : ribbon
  const ox = Math.floor((x + (kind === 'ripe' ? 10 : 0) - u) / step)
  const oy = Math.floor((y + (kind === 'ripe' ? -14 : 9) - v) / step)
  let left = ox - 3,
    top = oy - 3
  if (layout !== 'stamp') {
    // Every pixel of the badge must fit in the original 50 × 52 plant region.
    left = Math.max(Math.ceil((x - 25 - u) / step), Math.min(left, Math.floor((x + 25 - u) / step) - 7))
    top = Math.max(
      Math.ceil((y - 30 - v) / step),
      Math.min(top, Math.floor((y + 22 - v) / step) - pattern.length),
    )
  }
  if (layout === 'reserve') {
    const first = Math.ceil((y - 30 - v) / step)
    const last = Math.floor((y + 22 - v) / step)
    if (last - first < diamond.length + short.length) throw Error('Choose a larger view')
    top = kind === 'ripe' ? first : last - short.length
  }
  const entries = []
  pattern.forEach((line, j) => {
    for (let k = 0; k < line.length; k++)
      if (line[k] !== '.') entries.push([(top + j) * (W / step) + left + k, color[line[k]]])
  })
  return entries
}

export function overlay(pixels, { ripe, marks }, layout, step, u, v) {
  for (let i = 0; i < 6; i++) {
    if ((ripe >> i) & 1) {
      for (const [k, c] of badge(i, 'ripe', step, u, v, layout)) pixels[k] = c
    }
  }
  if (layout !== 'stamp') {
    for (let i = 0; i < 6; i++)
      if ((marks >> i) & 1) {
        for (const [k, c] of badge(i, 'selected', step, u, v, layout)) pixels[k] = c
      }
  }
  return pixels
}

export function frame(params) {
  const { step = 1, policy = 'star', layout = 'original', u = 0, v = 0, bw = false } = params
  const adapt = layout !== 'original' && step >= 3 && policy === 'star'
  const marks = adapt && layout !== 'stamp' ? 0 : params.marks
  const src = render({ ...params, policy: adapt ? 'hue' : policy, marks, bw: false })
  const pixels = reduce(src, step, u, v)
  if (adapt) overlay(pixels, params, layout, step, u, v)
  return bw ? copyInGray(pixels) : pixels
}
