/** Decode compact placement records into ordinary Three instance matrices. */
import { Matrix4, Vector3, Euler, Quaternion, Color } from 'three'

export function placements(buffer) {
  const view = new DataView(buffer)
  const offset = 4 + view.getUint32(0, true)
  const count = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, offset - 4)))
  const groups = new Map()
  let pos = offset
  for (const [key, n] of Object.entries(count)) {
    if (!/^[a-z0-9-]+$/.test(key) || !Number.isInteger(n) || n <= 0 || n > 150000)
      throw Error('Invalid scatter group')
    const begin = pos
    pos += 16 * n
    const each = (callback) => {
      const p = new Vector3(),
        e = new Euler(),
        q = new Quaternion(),
        s = new Vector3(),
        c = new Color(),
        m = new Matrix4()
      for (let i = 0; i < n; i++) {
        const j = begin + 16 * i
        p.set(
          view.getInt16(j, true),
          view.getInt16(j + 2, true),
          view.getInt16(j + 4, true),
        ).multiplyScalar(0.02)
        e.set(
          view.getInt8(j + 14) * 0.01,
          (view.getUint16(j + 6, true) / 65536) * Math.PI * 2,
          view.getInt8(j + 15) * 0.01,
          'YXZ',
        )
        q.setFromEuler(e)
        s.set(view.getUint8(j + 8), view.getUint8(j + 9), view.getUint8(j + 10)).multiplyScalar(1 / 64)
        c.setRGB(view.getUint8(j + 11) / 160, view.getUint8(j + 12) / 160, view.getUint8(j + 13) / 160)
        callback(i, m.compose(p, q, s), c)
      }
    }
    groups.set(key, { n, each })
  }
  if (pos !== buffer.byteLength) throw Error('Incomplete scatter')
  return groups
}
export async function scatter(lab, base, filename) {
  const { shop, scene } = lab
  const r = await fetch(new URL(filename + '.bin', new URL(base, location.href)))
  if (!r.ok) throw Error('Missing planting layout')
  const groups = placements(await r.arrayBuffer())
  const meshes = {}
  await Promise.all(
    [...groups].map(async ([key, group]) => {
      const raw = await shop.load(key, base)
      const obj = shop.figure(raw, group.n, key === 'grit')
      obj.name = key
      group.each((i, m, c) => {
        obj.setMatrixAt(i, m)
        obj.setColorAt(i, c)
      })
      obj.computeBoundingSphere()
      scene.add(obj)
      meshes[key] = obj
    }),
  )
  return meshes
}
