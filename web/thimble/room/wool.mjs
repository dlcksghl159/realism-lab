// Short raised loops and occasional uncombed ends, anchored to the painted GLB.
// Keep the seed in object space so an exact pose can be revisited.
import {
  DataTexture, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry,
  LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Vector3
} from 'three'

export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function repeatingTexture(bytes, w, h) {
  const map = new DataTexture(bytes, w, h)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// A little square of teased yarn for the thinner felt between the raised strands.
// The red channel is the dye bath. Green is relief and BA are its slopes.
export function nap() {
  const rand = randomFrom(613)
  const side = 512
  const size = side * side
  const dye = new Float32Array(size)
  const pile = new Float32Array(size)
  const bytes = new Uint8ClampedArray(size * 4)
  const index = (x, y) => ((y & 511) << 9) + (x & 511)
  const cell = new Uint16Array(side)
  const t = new Float32Array(side)
  for (let cells = 8; cells <= side; cells *= 2) {
    const field = Float32Array.from({ length: cells * cells }, () => rand() - 0.5)
    const pitch = cells / side
    const weight = cells === 8 ? 55 : cells > 64 ? 66 : 87
    for (let i = 0; i < side; i++) {
      cell[i] = Math.floor(i * pitch)
      const u = i * pitch - cell[i]
      t[i] = u * u * (3 - 2 * u)
    }
    for (let y = 0; y < side; y++) {
      const a = cell[y] * cells
      const b = (cell[y] + 1) % cells * cells
      const r = t[y]
      for (let x = 0; x < side; x++) {
        const i = cell[x]
        const j = (i + 1) & (cells - 1)
        const q = t[x]
        dye[index(x, y)] += weight * (
          ((1 - q) * field[a + i] + q * field[a + j]) * (1 - r) +
          ((1 - q) * field[b + i] + q * field[b + j]) * r
        )
      }
    }
  }
  for (let i = 0; i < 13200; i++) {
    let x = rand() * side
    let y = rand() * side
    let angle = 6.283 * rand()
    const bend = (rand() - 0.5) * 0.17
    const twist = 8 + rand() * 26
    const ink = (rand() - 0.42) * 83
    for (let s = 0; s < twist; s++) {
      angle += bend + (rand() - 0.5) * 0.29
      x += Math.cos(angle)
      y += Math.sin(angle)
      const a = Math.floor(x)
      const b = Math.floor(y)
      const u = x - a
      const v = y - b
      const h = ink * Math.sin(s / twist * Math.PI)
      pile[index(a, b)] += h * (1 - u) * (1 - v)
      pile[index(a + 1, b)] += h * u * (1 - v)
      pile[index(a, b + 1)] += h * (1 - u) * v
      pile[index(a + 1, b + 1)] += h * u * v
    }
  }
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const k = index(x, y)
      bytes[4 * k] = 128 + dye[k]
      bytes[4 * k + 1] = 112 + 2.4 * pile[k]
      bytes[4 * k + 2] = 128 + 1.8 * (pile[index(x - 1, y)] - pile[index(x + 1, y)])
      bytes[4 * k + 3] = 128 + 1.8 * (pile[index(x, y - 1)] - pile[index(x, y + 1)])
    }
  }
  return repeatingTexture(new Uint8Array(bytes.buffer), side, side)
}

// Select triangles by area, with more samples for the face and the inner ears.
// The GLB carries an average length per material. The lay changes by body part.
export function strands({ geometry, index }) {
  const rand = randomFrom(117)
  const ids = geometry.index.array
  const { position, normal, paint, surface } = geometry.attributes
  const area = new Float64Array(ids.length / 3)
  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const head = index.Head
  const ear = id => id === index['Ear Near'] || id === index['Ear Far']
  let total = 0
  for (let i = 0; i < ids.length; i += 3) {
    const id = surface.getX(ids[i])
    const length = surface.getW(ids[i])
    if (length > 0) {
      a.fromBufferAttribute(position, ids[i])
      b.fromBufferAttribute(position, ids[i + 1]).sub(a)
      c.fromBufferAttribute(position, ids[i + 2]).sub(a)
      const density = id === head ? 10.6 : ear(id) ? 6.5 : 4.1
      total += b.cross(c).length() * 0.5 * density
    }
    area[i / 3] = total
  }
  const count = Math.round(total * 0.35)
  const tuft = new InstancedBufferGeometry()
  const anchor = new Float32Array(count * 4)
  const outward = new Float32Array(count * 4)
  const sweep = new Float32Array(count * 4)
  const dye = new Float32Array(count * 4)
  const n = new Vector3()
  const d = new Vector3()
  const p = new Vector3()
  const ink = new Vector3()
  for (let j = 0; j < count; j++) {
    const value = rand() * total
    let lo = 0
    let hi = area.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (area[mid] <= value) lo = mid + 1
      else hi = mid
    }
    const first = lo * 3
    const root = ids[first]
    const id = surface.getX(root)
    let u = rand()
    let v = rand()
    if (u + v > 1) {
      u = 1 - u
      v = 1 - v
    }
    const mix = (out, attr) => out.fromBufferAttribute(attr, root).multiplyScalar(u)
      .addScaledVector(b.fromBufferAttribute(attr, ids[first + 1]), v)
      .addScaledVector(c.fromBufferAttribute(attr, ids[first + 2]), 1 - u - v)
    mix(p, position)
    mix(n, normal).normalize()
    mix(ink, paint)
    const tint = 0.54 + rand() * 0.7 + rand() ** 5 * 0.87
    ink.multiplyScalar(tint)
    d.set(rand() * 2 - 1, rand() * 2 - 1.5, rand() * 2 - 1)
    if (id === head) d.x += p.x > 19 ? 0.7 : -1.05
    if (ear(id)) d.x -= 0.53
    d.addScaledVector(n, -n.dot(d)).normalize()
    const free = rand() < 0.102
    let length = surface.getW(root) * (0.63 + rand() * 0.96) * (free ? 1.69 : 1)
    if (id === head) {
      // Comb the wool close around the bead without hiding the painted eyelid.
      const distance = Math.hypot(p.x - 11.97, p.y - 0.52, Math.abs(p.z) - 12.24)
      length *= Math.max(0.07, Math.min(1, (distance - 2.66) * 0.62))
    }
    const k = j * 4
    p.toArray(anchor, k)
    anchor[k + 3] = id
    n.toArray(outward, k)
    outward[k + 3] = length * (0.13 + rand() * 0.28) * (free ? 1.68 : 1)
    d.multiplyScalar(length).toArray(sweep, k)
    sweep[k + 3] = 0.022 + 0.023 * rand()
    ink.toArray(dye, k)
    dye[k + 3] = (free ? -1 : 1) * (0.13 + rand() * 0.4)
  }
  const vertices = []
  const cells = []
  for (let k = 0; k < 5; k++) {
    vertices.push(-1, k, 0, 1, k, 0)
    if (k) {
      const l = (k - 1) * 2
      cells.push(l, l + 1, l + 2, l + 2, l + 1, l + 3)
    }
  }
  tuft.setIndex(cells)
  tuft.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  tuft.setAttribute('anchor', new InstancedBufferAttribute(anchor, 4))
  tuft.setAttribute('outward', new InstancedBufferAttribute(outward, 4))
  tuft.setAttribute('sweep', new InstancedBufferAttribute(sweep, 4))
  tuft.setAttribute('dye', new InstancedBufferAttribute(dye, 4))
  tuft.instanceCount = count
  return tuft
}
