/** Trial inputs and an in-memory check of the typed tracks, using Three interpolants. */
import { trials, source, writeModel } from './build.mjs'
import { measure, evaluate, intervals, times, probes } from './measure.mjs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
export const scratch = new URL('../sweep/', trials)
export const pretty = (x) =>
  JSON.stringify(x, (_, v) => (typeof v === 'number' ? Number(v.toPrecision(10)) : v), 2) + '\n'
export async function run() {
  const trace = { timeCount: times.length, seeks: probes.length - times.length, models: {} }
  for (const name of ['engine', 'engine-s', 'wagon', 'wagon-s']) {
    const m = await source(name),
      rows = (trace.models[name] = [])
    for (const [n, spin] of [...intervals.map((n) => [n, n]), [60, 4]]) {
      const data = evaluate(m, n, spin)
      const { position, meeting, wrap, seek } = measure(m, data.values)
      assert(peakOK(wrap) && peakOK(seek))
      rows.push({
        rate: n,
        rotation: spin,
        keys: data.keys,
        surface: position.mm,
        joint: meeting.mm,
        part: position.part,
      })
    }
    console.log(name, rows.map((x) => x.surface.toPrecision(4)).join(' '))
  }
  return trace
}
const peakOK = (x) => x.mm < 1e-5

export async function stage() {
  await mkdir(scratch, { recursive: true })
  const models = {}
  for (const [key, n] of Object.entries({
    large: 'engine',
    small: 'engine-s',
    cart: 'wagon',
    compact: 'wagon-s',
  })) {
    const data = await source(n)
    const build = async (file, representation, spin = 60) => {
      const result = await writeModel(scratch, file, [data], {
        representation,
        spin,
        label: n.startsWith('engine') ? 'No27' : 'Flatbed',
      })
      assert.equal(result.validator.information, 0)
      models[file] = { ...result, input: n, parts: data.names }
      console.log(file, result.primitives, result.bytes)
    }
    await build(key, 'rows')
    if (key !== 'compact') {
      await build(key + '-split', 'split')
      await build(key + '-separate', 'separate')
      await build(key + '-factors', 'factors')
    }
    if (key === 'large') await build('sparse', 'rows', 4)
  }
  await writeFile(new URL('assets.json', scratch), pretty(models))
  return models
}
if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const output = new URL('sweep.json', import.meta.url)
  if (process.argv.includes('--stage')) await stage()
  const summary = pretty(await run())
  if (process.argv.includes('--write')) await writeFile(output, summary)
  else assert.equal(await readFile(output, 'utf8'), summary)
}
