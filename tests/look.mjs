/** Run with GODOT and/or CSC set to local console executables for native parity. */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync, copyFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { PerspectiveCamera, Vector3 } from 'three'
import { Look, radial, span, gain } from '../skills/realism-lab/scripts/look.mjs'

const root = dirname(fileURLToPath(new URL('../package.json', import.meta.url)))
const rows = [],
  expected = []
function test(method, args, pair) {
  rows.push([method, ...args].join(' '))
  expected.push(pair)
}
const near = (a, b, t = 1e-10) => assert.ok(Math.abs(a - b) <= t, a + ' vs ' + b)
const deg = Math.PI / 180
let seed = 199986
function next() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}

for (const arg of [NaN, Infinity, -Infinity, '1', true, null, {}, []]) {
  for (let i = 0; i < 5; i++) {
    const args = [0.4, -0.4, 0.18, 0.98, 1.4]
    args[i] = arg
    assert.throws(() => radial(...args))
  }
  for (const task of [
    () => span(arg, 1),
    () => span(65, arg),
    () => gain(arg, 44),
    () => gain(65, arg),
    () => new Look(arg),
    () => new Look(0, 0, arg),
  ]) {
    assert.throws(task)
  }
  if (arg !== null) assert.throws(() => gain(65, 44, arg))
}
for (const args of [
  [-2, 0, 0, 1],
  [0, 2, 0, 1],
  [0, 0, -1, 1],
  [0, 0, 0.5, 0.5],
  [0, 0, 0.2, 1.01],
  [0, 0, 0.2, 0.9, 0],
])
  assert.throws(() => radial(...args))
for (const args of [
  [0, 180],
  [180, 30],
  [90, 30, -0.01],
  [90, 30, 1.01],
])
  assert.throws(() => gain(...args))
assert.throws(() => span(60, 0))
for (const f of [1, 35, 90, 155, 179]) {
  near(gain(f, 95), 1)
  near(span(span(f, 1 / 4), 4), f)
  near(gain(f, span(f, 0.25), 0), 0.25)
}
for (const args of [
  [0, 0, 0, 1, 1],
  [1, 1, 0.12, 0.88, 1.3],
  [0.18, 0, 0.18, 0.91, 1],
  [0.99, 0, 0.2, 0.91, 1],
  [-1, -1, 0.12, 0.88, 0.7],
]) {
  test('stick', args, radial(...args))
}
for (let i = 0; i < 4096; i++) {
  const x = 2 * next() - 1,
    y = 2 * next() - 1,
    inner = next() * 0.4,
    outer = next() * 0.4 + 0.6,
    exponent = next() * 3 + 0.5
  const args = [x, y, inner, outer, exponent]
  const [a, b] = radial(...args),
    r = Math.hypot(x, y),
    speed = Math.hypot(a, b)
  assert.ok(speed <= 1 + 1e-12)
  near(x * b - y * a, 0)
  if (r <= inner) assert.equal(speed, 0)
  else {
    assert.ok(a * x + b * y > 0)
    if (r >= outer) near(speed, 1)
    else near(speed ** (1 / exponent) * (outer - inner) + inner, r)
  }
  test('stick', args, [a, b])
}

// A world-space ray under the chosen screen fraction, before and after
// rotating the actual Three.js camera to center it. Include a non-unit zoom.
let projections = 0
for (const [w, h] of [
  [360, 800],
  [1280, 720],
  [2100, 900],
  [2048, 576],
]) {
  for (const f of [24, 55, 85])
    for (const zoom of [1, 1.5, 4, 8])
      for (const d of [0, 0.01, 0.5, 1]) {
        const wide = span(f, w / h),
          active = span(wide, 1 / zoom),
          k = gain(wide, active, d)
        test('lens', [f, w, h, zoom, d], [active, k])
        const c = new PerspectiveCamera(f, w / h, 0.01, 100)
        c.zoom = zoom
        c.updateProjectionMatrix()
        near(c.getEffectiveFOV(), span(f, 1 / zoom))
        const turn = d === 0 ? 0 : (span(wide, d) / 2) * k
        const world = new Vector3(Math.sin(turn * deg), 0, -Math.cos(turn * deg))
        near(world.clone().project(c).x, d)
        c.rotation.y = -turn * deg
        c.updateMatrixWorld()
        near(world.clone().project(c).x, 0)
        projections += 2
      }
}

for (let i = 0; i < 64; i++) {
  const init = [i, next() * 1000 - 500, next() * 80 - 40, -60, 70]
  const a = new Look(...init)
  test('reset', init, init.slice(1, 3))
  let t = i
  for (let j = 0; j < 128; j++) {
    t += j % 9 === 0 ? 0 : next() * 55
    const x = next() * 2 - 1,
      y = next() * 2 - 1
    const op =
      j % 20 === 8
        ? 'pause'
        : j % 20 === 11
          ? 'resume'
          : j % 13 === 0
            ? 'scale'
            : j % 5 === 2
              ? 'at'
              : j % 2 === 1
                ? 'rate'
                : 'drag'
    const args =
      op === 'scale'
        ? [t, 1 + x / 2, 1 + y / 2]
        : op === 'rate'
          ? [t, x * 360, y * 180]
          : op === 'drag'
            ? [t, x * 30, y * 30]
            : [t]
    const sample = op === 'resume' ? a.pause(t, false) : a[op](...args)
    assert.ok(sample.pitch >= -60 && sample.pitch <= 70)
    assert.deepEqual(a.at(t), sample)
    test(op, args, [sample.yaw, sample.pitch])
  }
}

const a = new Look(100, 0, 0, -20, 30)
a.rate(100, 90, 500)
const snapshot = a.at(1000)
assert.deepEqual(snapshot, { yaw: 81, pitch: 30 })
assert.deepEqual(a.drag(200, 0, -10), { yaw: 9, pitch: 20 })
a.pause(200)
a.rate(201, 90, -80)
a.drag(202, 50, -80)
a.pause(8000, false)
assert.deepEqual(a.at(9000), { yaw: 9, pitch: 20 })
assert.deepEqual(a.rate(8010, 90, -80), { yaw: 9, pitch: 20 })
for (const fn of [
  () => a.rate(8000, 0, 0),
  () => a.at(0),
  () => a.pause(9000, 1),
  () => a.drag(9000, NaN, 2),
  () => a.scale(9000, -1),
  () => a.scale(9000, 1, 0),
])
  assert.throws(fn)
assert.deepEqual(a.at(8110), { yaw: 18, pitch: 12 })
console.log('Look', rows.length, 'fixtures,', projections, 'Three.js projections')
function check(file, kind) {
  const raw = readFileSync(file)
  assert.equal(raw.length, expected.length * 16)
  const worst = { stick: 0, lens: 0, pose: 0 }
  for (let i = 0; i < expected.length; i++) {
    const group = ['stick', 'lens'].includes(rows[i].split(' ')[0]) ? rows[i].split(' ')[0] : 'pose'
    const limit = kind === 'csharp' ? 1e-9 : group === 'stick' ? 1e-7 : group === 'lens' ? 1e-9 : 1e-4
    for (let j = 0; j < 2; j++) {
      const delta = Math.abs(expected[i][j] - raw.readDoubleLE(i * 16 + j * 8))
      assert.ok(delta <= limit, [i, rows[i], j, delta, limit].join(' / '))
      worst[group] = Math.max(worst[group], delta)
    }
  }
  console.log(kind, rows.length, JSON.stringify(worst))
}
if (process.env.CSC || process.env.GODOT) {
  const scratch = mkdtempSync(join(tmpdir(), 'realism-look-'))
  try {
    const run = (cmd, args) =>
      execFileSync(cmd, args, { cwd: scratch, encoding: 'utf8', timeout: 65000 })
    writeFileSync(join(scratch, 'cases.txt'), rows.join('\n') + '\n')
    if (process.env.CSC) {
      const exe = join(scratch, 'compare.exe')
      run(resolve(process.env.CSC), [
        '/nologo',
        '/warnaserror+',
        '/out:' + exe,
        join(root, 'skills/realism-lab/scripts/Look.cs'),
        join(root, 'tests/LookCases.cs'),
      ])
      if (process.env.MONO) run(resolve(process.env.MONO), [exe])
      else run(exe, [])
      check(join(scratch, 'cs.bin'), 'csharp')
    }
    if (process.env.GODOT) {
      copyFileSync(join(root, 'skills/realism-lab/scripts/look.gd'), join(scratch, 'look.gd'))
      copyFileSync(join(root, 'tests/look.gd'), join(scratch, 'test.gd'))
      writeFileSync(join(scratch, 'project.godot'), 'config_version=5\n')
      const result = run(resolve(process.env.GODOT), [
        '--headless',
        '--path',
        scratch,
        '--script',
        'res://test.gd',
      ])
      assert.ok(result.includes('LOOK ' + rows.length + ' 384'), result)
      assert.ok(result.includes('AXES 2160'), result)
      console.log(result.trim())
      check(join(scratch, 'gd.bin'), 'godot')
    }
  } finally {
    // This directory was created by mkdtempSync for this run.
    rmSync(scratch, { recursive: true, force: true })
  }
}
