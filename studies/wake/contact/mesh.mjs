// CPU cross-check against Wake's current indexed arrays. No WebGL context.
// esbuild loads the production shader imports as text without writing a bundle.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { endianness } from 'node:os'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { sampleStrip, sectionScale } from '../../../web/wake/strip.mjs'

const write = process.argv[2] === '--write'
assert.deepEqual(process.argv.slice(2), write ? ['--write'] : [])
const file = (name) => new URL(name, import.meta.url)
const source = await readFile(file('../probe.mjs'), 'utf8')
// Expose the measurement functions inside this in-memory build. The probe
// itself would request a browser context. This script never calls it.
const bundle = await build({
  stdin: {
    contents:
      source +
      '\nexport { mesh, atTriangle, section, seaGrid, createTrial, lens, phases, seaVertex, original, W, H }\n',
    resolveDir: fileURLToPath(file('../')),
  },
  platform: 'node',
  format: 'esm',
  bundle: true,
  write: false,
  loader: { '.glsl': 'text' },
})
const url = 'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
const api = await import(url)
const { W, H } = api
assert.deepEqual([W, H], [1152, 728])
const { px, mid } = sectionScale(W, H)
const shader = await readFile(file('../../../web/wake/water.vert.glsl'), 'utf8')
assert.equal(api.seaVertex, shader)
assert.notEqual(api.original, shader)
assert.equal(api.original, shader.replace('1.-outside*smoothstep(10.', '1.-smoothstep(10.'))
const compact = shader.replace(/\s/g, '')
for (const token of [
  'vec2p=grid.xz;',
  'floatdist=length(p-eye.xz);',
  'vec2at=p;',
  'floatoutside=smoothstep(1.12,5.7,max(abs(p.y),abs(p.x)-2.3));',
  'floatwind=outside*(1.-smoothstep(18.,82.,dist));',
  'floatu=k*dot(d,p)+w.w;',
  'floatr=cos(u),f=sin(u);',
  'floatfade=1.-outside*smoothstep(10.,72.,dist*max(1.,k*.56));',
  'floats=w.z*fade*(1.-.73*outside);',
  'floatheight=w.y*fade*(1.-.67*outside);',
  'at-=d*(s/k*f);',
  'y+=height*r;',
  'pointV=vec3(at.x,y,at.y);',
])
  assert.ok(compact.includes(token), token)

const rows = gunzipSync(await readFile(file('readings.tsv.gz'))).toString('ascii').trimEnd().split('\n')
const shots = []
for (const [s, angle] of api.phases) {
  const trial = api.createTrial({ trial: 'camera', rate: 120, s, angle })
  for (let i = 0; i < 96; i++) {
    const scene = trial.sample(((i + 0.371) * 8) / 96)
    const { body, sea, t } = scene
    assert.equal(t, (10 * i + 4) / 120)
    const { vertices } = sampleStrip(scene, W, H, 'coarse')
    // Only the first two were recorded. Check both extra interventions
    // against the same real lens, including its aspect-dependent behavior.
    const turn = { azimuth: -1.37, elevation: 0.49 }
    const poses = [{}, { ...turn, distance: 6.7 }, { distance: 6.7 }, turn]
    const eyes = poses.flatMap((pose) => {
      const cam = api.lens(W, H, scene.camera, pose)
      assert.deepEqual(cam.look, [scene.camera + 0.27, 0.675, 0])
      assert.equal(cam.vertical, 27)
      assert.equal(cam.sy, Math.tan((27 * Math.PI) / 360))
      assert.equal(cam.sx, (cam.sy * W) / H)
      const r = Math.hypot(...cam.p.map((v, i) => v - cam.look[i]))
      assert.ok(Math.abs(r - (pose.distance ?? 4.95)) < 1e-12)
      return cam.p
    })
    for (const cm of [0, -34, 34]) {
      const x = body.p[0] + cm / 100
      const q = sea.at(x, 0, t, { tolerance: 1e-13, steps: 48 })
      assert.ok(q.ok)
      const line = api.section(scene, x)
      const held = rows[shots.length + 1].split('\t')
      assert.deepEqual(held.slice(0, 7), ['shared', 'pilot', '15', ...[s, angle, i, cm].map(String)])
      assert.equal(held[7], (Math.abs(line - q.y) * 1000).toFixed(8))
      const u = mid + px * (x - scene.camera)
      const j = Math.floor(u / 2)
      const p = vertices[j],
        r = vertices[j + 1]
      assert.equal(p[0], j * 2)
      assert.equal(r[0], p[0] + 2)
      assert.ok(Math.abs(line - p[1] - ((u - p[0]) * (r[1] - p[1])) / 2) < 1e-12)
      shots.push({ x, q, t, sea, eyes })
    }
  }
}
assert.equal(shots.length, 2304)

function bytes(array) {
  const b = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  return endianness() === 'LE' ? b : Buffer.from(b).swap32()
}

function test(density) {
  const selected = api.mesh(density)
  const { vertices, indices } = api.seaGrid(density)
  const n = Math.sqrt(vertices.length / 3)
  assert.ok(Number.isSafeInteger(n))
  assert.equal(indices.length, 6 * (n - 1) ** 2)
  const grid = createHash('sha256').update(bytes(vertices)).update(bytes(indices))
  const rows = createHash('sha256')
  const axis = Array.from({ length: n }, (_, i) => vertices[3 * i])
  // Index the real pair of faces by its bottom-left corner. Deliberately
  // do not use the probe's formula for the order of the grid rows.
  const face = new Int32Array(n * n).fill(-1)
  for (let j = 0; j < indices.length; j += 6) {
    const a = indices[j]
    assert.equal(face[a], -1)
    assert.ok(a % n < n - 1 && a < n * (n - 1))
    const expected = [a, a + n, a + n + 1, a, a + n + 1, a + 1]
    for (let k = 0; k < 6; k++) assert.equal(indices[j + k], expected[k])
    face[a] = j
  }
  let maxU = 0,
    maxV = 0,
    faces = 0
  for (const { x, q, t, sea, eyes } of shots) {
    const input = []
    selected(input, q.u, q.v)
    assert.equal(input.length, 49 * 6 * 3)
    const i = axis.findIndex((u) => u > q.u) - 1
    const j = axis.findIndex((v) => v > q.v) - 1
    const pos = []
    const cache = new Map()
    for (let z = j - 3; z <= j + 3; z++)
      for (let u = i - 3; u <= i + 3; u++) {
        assert.ok(u >= 0 && u + 1 < n && z >= 0 && z + 1 < n)
        const block = face[z * n + u]
        assert.ok(block >= 0)
        for (let k = 0; k < 6; k++) {
          const vertex = indices[block + k]
          const at = vertex * 3
          for (let m = 0; m < 3; m++) assert.equal(input[pos.length + m], vertices[at + m])
          if (!cache.has(vertex)) {
            const a = vertices[at],
              b = vertices[at + 2]
            maxU = Math.max(maxU, Math.abs(a))
            maxV = Math.max(maxV, Math.abs(b))
            assert.ok(Math.max(Math.abs(b), Math.abs(a) - 2.3) <= 1.12)
            cache.set(vertex, sea.label(a, b, t))
          }
          const p = cache.get(vertex)
          pos.push(p.x, p.y, p.z)
        }
        faces += 2
      }
    // With outside=0 the current position law is exactly the label law in
    // real arithmetic. Check the probe's own barycentric operation on it.
    let height
    for (let k = 0; k < pos.length; k += 9) {
      const h = api.atTriangle(pos, k, x)
      if (h === undefined) continue
      if (height !== undefined) assert.ok(Math.abs(h - height) < 1e-10)
      height = h
    }
    assert.ok(Number.isFinite(height))
    const values = [x, q.u, q.v, q.y, height, ...eyes]
    rows.update([i, j, ...values.map((v) => Math.round(v * 1e7))].join('\t') + '\n')
  }
  return [
    density,
    n,
    vertices.length / 3,
    indices.length / 3,
    faces,
    maxU.toFixed(8),
    maxV.toFixed(8),
    grid.digest('hex'),
    rows.digest('hex'),
  ]
}

const header = 'density axis vertices faces checked_faces max_u_m max_v_m grid_sha256 points_sha256'
const out = [header.split(' '), test(15), test(64)].map((r) => r.join('\t')).join('\n') + '\n'
if (write) await writeFile(file('mesh.tsv'), out, 'utf8')
assert.equal((await readFile(file('mesh.tsv'), 'utf8')).replaceAll('\r\n', '\n'), out)
console.log('Wake mesh verified, 2,304 landmarks per grid, 98 triangle occurrences per landmark')
