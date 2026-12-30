// Read once from the pinned working tree. Replay on this directory with the frozen TSV.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'
import { extract } from './passages.mjs'

const here = (file) => new URL(file, import.meta.url)
export const referenceRoot = here('../../skills/realism-lab/references/')
export function prepare(dir = referenceRoot) {
  const path = typeof dir === 'string' ? dir : fileURLToPath(dir)
  const results = []
  for (const name of readdirSync(path)
    .filter((x) => x.endsWith('.md'))
    .sort()) {
    const md = readFileSync(join(path, name), 'utf8')
    for (const p of extract(name.slice(0, -3), md)) {
      results.push({ key: 'P' + String(results.length + 1).padStart(4, '0'), ...p })
    }
  }
  return results
}
export function encode(rows) {
  if (!rows.length) throw Error('Empty table')
  const keys = Object.keys(rows[0])
  return (
    [
      keys,
      ...rows.map((row) =>
        keys.map((k) => {
          const value = String(row[k] ?? '')
          if (!value || /[\r\n\t]/.test(value)) throw Error('Invalid value for ' + k)
          return value
        }),
      ),
    ]
      .map((line) => line.join('\t'))
      .join('\n') + '\n'
  )
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const update = process.argv[2] === '--write'
  const original = here('passages.tsv')
  const records = prepare()
  const body = encode(records)
  if (update) writeFileSync(original, body, { flag: 'wx' })
  else if (readFileSync(original, 'utf8').replace(/\r\n/g, '\n') !== body)
    throw Error('Use the reference revision in plan.md for extraction.')
  console.log(records.length, 'passages from', new Set(records.map((p) => p.route)).size, 'guides')
}
