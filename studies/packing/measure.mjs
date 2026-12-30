// Read-only replay. Measurements go to stdout, encode intervals to stderr.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { pack } from './deflate.mjs'
import { predict } from './predict.mjs'
import { decode, digest, packPNG, png, webp } from './formats.mjs'

const folder = fileURLToPath(new URL('.', import.meta.url))
export const columns = {
  png: 'path width height rgb_sha256 sharp idats phys joined same signed_rows entropy_rows sub signed entropy sub_sha256 signed_sha256 entropy_sha256',
  webp: 'path width height rgb_sha256 sharp q90 sharp_sha256 q90_sha256',
}

function table(name) {
  const lines = readFileSync(join(folder, name + '.tsv'), 'ascii').trim().split(/\r?\n/)
  const keys = lines.shift().split('\t')
  return lines.map(line => Object.fromEntries(line.split('\t').map((v, i) => [keys[i], v])))
}

export const inputs = table('inputs')
function history(kind, path) {
  const entry = table(kind).find(r => r.path === path)
  assert(entry, 'missing record for ' + path)
  return entry
}

async function load(row, root, verify) {
  const { path } = row
  assert(/^(light\/[a-z]+\/[a-z0-9-]+\.png|lens\/[a-z0-9-]+\.webp)$/.test(path))
  const kind = path.split('.').at(-1)
  const file = readFileSync(join(root, path))
  const original = digest(file) === row.sha256
  const shape = kind === 'png' ? png(file) : webp(file)
  const rgb = await decode(file, kind, shape)
  const sha = digest(rgb)
  const { width, height } = shape
  if (original) {
    assert.equal(file.length, Number(row.bytes))
    if (kind === 'png') assert.equal(shape.histogram[1], height, 'expected Sub on every row')
  }
  if (verify || !original) {
    // Also support replay after these sheets have been repacked. A changed
    // source must match the historic RGB hash at the same dimensions.
    const entry = history(kind, path)
    assert.deepEqual([width, height, sha], [Number(entry.width), Number(entry.height), entry.rgb_sha256], path)
  }
  return { path, kind, file, original, shape, rgb, sha, raw: { width, height, channels: 3 } }
}

export async function compare(row, root) {
  const { path, kind, file, original, shape, rgb, raw, sha } = await load(row, root, false)
  const { width, height } = raw
  const fields = [path, width, height, sha]
  const times = {}
  const variants = { current: file }
  async function timed(name, fn) {
    const start = performance.now()
    const value = await fn()
    times[name] = Math.round(performance.now() - start)
    return value
  }
  async function test(label, data) {
    const info = kind === 'png' ? png(data, label === 'sharp') : webp(data)
    assert.equal(info.width, width)
    assert.equal(info.height, height)
    assert(rgb.equals(await decode(data, kind, info)), path + ' differs at ' + label)
    variants[label] = data
    return info
  }
  function encode() { return sharp(rgb, { raw }) }

  if (kind === 'webp') {
    const sharpBytes = await timed('sharp', () =>
      encode().webp({ lossless: true, effort: 6 }).toBuffer())
    const q90 = await timed('q90', () =>
      encode().webp({ lossless: true, effort: 6, quality: 90 }).toBuffer())
    await test('sharp', sharpBytes)
    await test('q90', q90)
    fields.push(sharpBytes.length, q90.length, digest(sharpBytes), digest(q90))
  } else {
    const sharpBytes = await timed('sharp', () =>
      encode().png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer())
    const pilot = await test('sharp', sharpBytes)
    const joined = packPNG(shape.header, pilot.compressed)
    await test('joined', joined)
    const rows = await timed('predict', () => predict(rgb, width, height))
    if (original) assert(rows.sub.equals(shape.filtered), 'changed Sub sequence')
    fields.push(sharpBytes.length, pilot.idats, pilot.phys, joined.length,
      Number(rows.signed.equals(pilot.filtered)))
    const info = {}
    for (const name of ['sub', 'signed', 'entropy']) {
      const bytes = await timed(name, () => packPNG(shape.header, pack(rows[name])))
      info[name] = await test(name, bytes)
      assert(rows[name].equals(info[name].filtered))
    }
    fields.push(info.signed.histogram.join(','), info.entropy.histogram.join(','))
    for (const name of ['sub', 'signed', 'entropy']) fields.push(variants[name].length)
    for (const name of ['sub', 'signed', 'entropy']) fields.push(digest(variants[name]))
  }
  assert.equal(fields.length, columns[kind].split(' ').length)
  return { fields, times, variants }
}

async function main(mode, root = join(folder, '../../docs/media')) {
  assert(['png', 'webp', 'verify'].includes(mode), 'Choose png, webp or verify and optionally a media root')
  if (mode !== 'verify') console.log(columns[mode].split(' ').join('\t'))
  for (const row of inputs) {
    if (mode === 'verify') {
      await load(row, root, true)
    } else if (row.path.endsWith('.' + mode)) {
      const { fields, times } = await compare(row, root)
      console.log(fields.join('\t'))
      console.error(row.path, 'ms', JSON.stringify(times))
    }
  }
  if (mode === 'verify') console.log(inputs.length, 'RGB sheets verified with Sharp and FFmpeg')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(...process.argv.slice(2))
}
