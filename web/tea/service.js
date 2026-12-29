import * as T from 'three'
import { MeshoptDecoder as codec } from 'meshoptimizer/decoder'

const files = {
  herbs: 'herbs.png',
  outside: 'plum.webp',
  celadon: 'celadon.webp',
  glaze: 'plum-grain.png',
  orange: 'peel.webp',
  pith: 'peel-grain.webp',
  herb: 'mint.webp',
  veins: 'mint-grain.webp',
  oak: 'oak.webp',
  grain: 'oak-grain.webp',
  tray: 'walnut.webp',
  polish: 'walnut-grain.webp',
  cloth: 'cloth-grain.webp',
  studio: 'room.webp',
  visibility: 'light.png',
}
const pathname = (n) => new URL('./art/' + n, import.meta.url).href
export function decode(buffer) {
  const head = new DataView(buffer).getUint32(0, true)
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head)))
  if (meta.stride !== 20 || meta.version !== 1) throw Error('Unexpected tea service')
  let start = 4 + head
  const parts = {}
  for (const part of meta.groups) {
    const { count, tri: faces, bytes, scale, key } = part
    if (bytes[0] + bytes[1] + start > buffer.byteLength || count > 240000 || faces > 400000)
      throw Error('Invalid group')
    const file = new ArrayBuffer(count * 20)
    codec.decodeVertexBuffer(new Uint8Array(file), count, 20, new Uint8Array(buffer, start, bytes[0]))
    start += bytes[0]
    const index = new Uint32Array(faces * 3)
    codec.decodeIndexBuffer(
      new Uint8Array(index.buffer),
      index.length,
      4,
      new Uint8Array(buffer, start, bytes[1]),
    )
    start += bytes[1]
    const w = new Int16Array(file),
      source = new Uint8Array(file)
    const p = new Float32Array(count * 3),
      n = new Float32Array(count * 3),
      uv = new Float32Array(count * 2)
    const tone = new Uint8Array(count),
      light = new Uint8Array(count * 4)
    for (let i = 0; i < count; i++) {
      const j = i * 10
      p.set([w[j] * scale, w[j + 1] * scale, w[j + 2] * scale], i * 3)
      tone[i] = w[j + 3]
      const x = w[j + 4] / 32767,
        y = w[j + 5] / 32767,
        z = 1 - Math.abs(x) - Math.abs(y)
      const a = Math.max(-z, 0)
      const u = x - (x >= 0 ? a : -a),
        v = y - (y >= 0 ? a : -a)
      const d = 1 / Math.hypot(u, v, z)
      n.set([u * d, v * d, z * d], i * 3)
      uv.set([w[j + 6] / 12288, w[j + 7] / 12288], 2 * i)
      for (let k = 0; k < 4; k++) light[i * 4 + k] = source[20 * i + 16 + k]
    }
    const g = new T.BufferGeometry()
    g.setIndex(new T.BufferAttribute(count < 65536 ? new Uint16Array(index) : index, 1))
    g.setAttribute('position', new T.BufferAttribute(p, 3))
    g.setAttribute('normal', new T.BufferAttribute(n, 3))
    g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    g.setAttribute('pigment', new T.BufferAttribute(tone, 1))
    g.setAttribute('baked', new T.BufferAttribute(light, 4, true))
    parts[key] = g
  }
  if (start !== buffer.byteLength) throw Error('Unexpected trailing bytes')
  return { meta, parts }
}

export async function load(progress) {
  const texture = new T.TextureLoader()
  const layers = {}
  let done = 0
  const step = () => progress(++done / (Object.keys(files).length + 1))
  const table = async () => {
    const res = await fetch(pathname('service.bin'))
    if (!res.ok) throw Error('Missing service')
    const [buf] = await Promise.all([res.arrayBuffer(), codec.ready])
    const scene = decode(buf)
    step()
    return scene
  }
  const jobs = Object.entries(files).map(async ([key, file]) => {
    const t = await texture.loadAsync(pathname(file))
    if (['celadon', 'outside', 'orange', 'herb', 'tray', 'oak'].includes(key))
      t.colorSpace = T.SRGBColorSpace
    if (['oak', 'grain', 'tray', 'polish', 'cloth', 'studio'].includes(key)) t.wrapS = T.RepeatWrapping
    if (['oak', 'grain', 'tray', 'polish', 'cloth'].includes(key)) t.wrapT = T.RepeatWrapping
    t.anisotropy = key === 'studio' || key === 'visibility' ? 1 : 4
    layers[key] = { value: t }
    step()
  })
  const [scene, ...others] = await Promise.allSettled([table(), ...jobs])
  const failed = [scene, ...others].find((r) => r.status === 'rejected')
  if (failed) {
    for (const t of Object.values(layers)) t.value.dispose()
    if (scene.value) Object.values(scene.value.parts).forEach((g) => g.dispose())
    throw failed.reason
  }
  return { ...scene.value, layers }
}

export function pigments(materials) {
  let declares = '',
    body = ''
  const f = (x) => Number(x).toFixed(6)
  for (const [i, [name, m]] of Object.entries(materials).entries()) {
    declares += '#define MAT_' + name.toUpperCase() + ' ' + i + '\n'
    body +=
      'if(id==MAT_' +
      name.toUpperCase() +
      '){tint=vec3(' +
      m.tint.map(f).join(',') +
      ');rough=' +
      f(m.rough) +
      ';metal=' +
      f(m.metal) +
      ';return;}\n'
  }
  return (
    declares +
    'void pigmentAt(int id,out vec3 tint,out float rough,out float metal){\n' +
    body +
    'tint=vec3(0.4);rough=0.4;metal=0.;}\n'
  )
}
