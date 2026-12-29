import { states, layers, rays, uncut, focal, width, height } from '../../studies/window/set.mjs'
import { visibleID } from '../../skills/realism-lab/scripts/visible.mjs'
const { now, prior } = states.find((s) => s.speed === 4 && s.heading === -1 && s.pan === 12)
const current = rays(width, height, now)
const previous = rays(width, height, prior)
const half = rays(width / 2, height / 2, now)
const small = current.map((_, i) => half[(((i / width) | 0) >> 1) * (width / 2) + (i % width >> 1)])
const hidden = layers.find((r) => r.id === 9)
// Reveal the uncut rectangle solely in the diagram of the incorrect policy.
const show = current.slice()
for (let j = 0; j < height; j++)
  for (let i = 0; i < width; i++) {
    const [l, b, r, t] = hidden.box
    const x = now.x + ((i + 0.5 - width / 2) * hidden.depth) / focal
    const y = now.y - ((j + 0.5 - height / 2) * hidden.depth) / focal
    if (x >= l && x < r && y >= b && y < t) show[j * width + i] = hidden.id
  }
const inputs = [
  {
    x: 106,
    y: 117,
    buf: previous,
    title: 'Previous frame',
    why: 'Item 9 has slipped behind the shutter. The earlier image still puts it under the pointer. Keep the view that belongs to the input, even if the result arrives later.',
  },
  {
    x: 87,
    y: 95,
    buf: small,
    title: '128 × 72 enlarged',
    why: 'At full size the point is on a dark slat. At half width and height the sample falls on item 2. Enlarging the answer restores the dimensions, but loses the edge.',
  },
  {
    x: 110,
    y: 116,
    buf: show,
    title: 'Unclipped item',
    why: 'The tap hits a gap. A four-pixel search against whole rectangles can find the orange box of item 9, even though none of it is visible. Comparing the visible edges gives no clear winner.',
  },
]
const palette = [
  '#1f3134',
  '#e5d8b7',
  '#8aac73',
  '#549998',
  '#d99b56',
  '#5d849d',
  '#d7b645',
  '#aa5d42',
  '#936199',
  '#577665',
  '#f65028',
]
function grid(c, data, x, y) {
  const buffer = document.createElement('canvas')
  buffer.width = width
  buffer.height = height
  const px = buffer.getContext('2d')
  for (let j = 0; j < height; j++) {
    let i = 0
    while (i < width) {
      const value = data[j * width + i]
      let k = i + 1
      while (k < width && data[j * width + k] === value) k++
      px.fillStyle = palette[value + 1]
      px.fillRect(i, j, k - i, 1)
      i = k
    }
  }
  c.save()
  c.imageSmoothingEnabled = false
  c.scale(4, 4)
  c.drawImage(buffer, 0, 0)
  const halo = (p, stroke = 1, bright = '#ffda59') => {
    c.lineCap = 'round'
    c.strokeStyle = '#1c1b16'
    c.lineWidth = stroke + 1.8
    c.stroke(p)
    c.strokeStyle = bright
    c.lineWidth = stroke
    c.stroke(p)
  }
  const mx = 197,
    my = 70,
    r = 44
  const circle = new Path2D()
  circle.arc(mx, my, r, 0, Math.PI * 2)
  c.save()
  c.strokeStyle = '#172622'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(x + 6, y)
  c.lineTo(mx - r + 10, my + 9)
  c.stroke()
  c.strokeStyle = '#ffd051'
  c.lineWidth = 0.88
  c.stroke()
  c.restore()
  const a = new Path2D()
  a.rect(x - 5, y - 5, 11, 11)
  halo(a)
  c.fillStyle = '#fff'
  c.fillRect(x, y, 1, 1)
  c.save()
  c.clip(circle)
  c.drawImage(buffer, x - 5, y - 5, 11, 11, mx - r, my - r, 2 * r, 2 * r)
  c.strokeStyle = '#15232a72'
  c.lineWidth = 0.44
  c.beginPath()
  for (let i = -r + 8; i < r; i += 8) {
    c.moveTo(mx + i, my - r)
    c.lineTo(mx + i, my + r)
    c.moveTo(mx - r, my + i)
    c.lineTo(mx + r, my + i)
  }
  c.stroke()
  const focus = new Path2D()
  focus.rect(mx - 4, my - 4, 8, 8)
  halo(focus, 1.25)
  const cross = new Path2D()
  cross.moveTo(mx - 16, my)
  cross.lineTo(mx - 8, my)
  cross.moveTo(mx + 16, my)
  cross.lineTo(mx + 8, my)
  cross.moveTo(mx, my - 16)
  cross.lineTo(mx, my - 8)
  cross.moveTo(mx, my + 16)
  cross.lineTo(mx, my + 8)
  halo(cross, 0.96, '#fff7db')
  c.restore()
  halo(circle, 1.6, '#fff7db')
  c.restore()
}
const get = (k) => document.getElementById(k)
const identity = (i) => (i === -1 ? 'Blocked' : i === 0 ? 'Gap' : i === -2 ? 'Undecided' : 'Item ' + i)
const tabs = [...document.querySelectorAll('[data-fault]')]
function compare(index) {
  const { x, y, buf, title, why } = inputs[index]
  const read = visibleID(current, width, height, width, x, y, 0, 0, 10, 10)
  const incorrect = index === 2 ? uncut(now, x, y, 4) : buf[y * width + x]
  grid(get('live').getContext('2d'), current, x, y)
  grid(get('fault').getContext('2d'), buf, x, y)
  get('ref').textContent = identity(read)
  get('err').textContent = identity(incorrect)
  get('cause').textContent = title
  get('compare').textContent =
    `At (${x}, ${y}) the screen reads “${identity(read)}”. The other rule gives “${identity(incorrect)}”. ${why}`
  for (const [i, el] of tabs.entries()) el.setAttribute('aria-pressed', i === index)
}
for (const [i, el] of tabs.entries()) el.addEventListener('click', () => compare(i))
compare(0)
