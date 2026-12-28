import * as T from 'three'
export function original(v, ids) {
  const geometry = new T.BufferGeometry()
  const bytes = new T.InterleavedBuffer(new Uint8Array(v), 24)
  const shorts = new T.InterleavedBuffer(new Int16Array(v), 12)
  function attribute(name, g, n, start, normalized = false) {
    geometry.setAttribute(name, new T.InterleavedBufferAttribute(g, n, start, normalized))
  }
  attribute('position', shorts, 3, 0)
  attribute('normal', new T.InterleavedBuffer(new Int8Array(v), 24), 3, 6, true)
  attribute('links', bytes, 3, 9)
  attribute('paint', bytes, 4, 12, true)
  attribute('surface', bytes, 4, 16, true)
  attribute('uv', shorts, 2, 10)
  geometry.setIndex(new T.BufferAttribute(ids, 1))

  return geometry
}
