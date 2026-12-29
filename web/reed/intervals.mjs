import { BufferGeometry, Mesh } from 'three'

// One seed per blade. Keep each whole stem on one side of the split.
// The field camera rotates about the same point throughout play.
export function divide(front, origin, boundary = 1360) {
  const g = front.geometry
  const { ink, position: p } = g.attributes
  const far = new Uint8Array(p.count)
  let first = 0
  while (first < p.count) {
    let k = first,
      x = 0,
      y = 0,
      z = 0
    const id = ink.getY(first)
    do {
      x += p.getX(k)
      y += p.getY(k)
      z += p.getZ(k)
      k++
    } while (k < p.count && ink.getY(k) === id)
    const n = k - first
    const distance = Math.hypot(x / n - origin.x, y / n - origin.y, z / n - origin.z)
    if (distance >= boundary) far.fill(1, first, k)
    first = k
  }
  const other = new BufferGeometry()
  for (const [key, attribute] of Object.entries(g.attributes)) other.setAttribute(key, attribute)
  const halves = [[], []]
  const idx = g.index.array
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2]
    if (far[a] !== far[b] || far[a] !== far[c]) throw Error('A stem spans both draws')
    halves[far[a]].push(a, b, c)
  }
  g.setIndex(halves[0])
  other.setIndex(halves[1])
  const mesh = new Mesh(other, front.material)
  mesh.name = 'Outer reeds'
  return mesh
}
