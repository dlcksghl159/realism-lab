import { readFile, writeFile } from 'node:fs/promises'
import { catalogue } from '../../skills/realism-lab/scripts/find.mjs'
import { historical } from '../first-route/snapshot.mjs'
import { join } from 'node:path'
const folder = process.argv[2]
if (!folder) throw Error('Provide a prepared local folder')
const before = await historical('en', new URL('baseline.json', import.meta.url))
const tests = catalogue(before, 'en').map(({ key, title, test, terms }) =>
  [key, title, test, terms].join('\t'),
)
const raw = await readFile(new URL('questions.tsv', import.meta.url), 'utf8')
const [header, ...lines] = raw.trimEnd().split(/\r?\n/)
const keys = header.split('\t')
const cases = lines
  .map((s) => Object.fromEntries(s.split('\t').map((x, i) => [keys[i], x])))
  .filter((r) => r.url)
const tasks = cases.map(({ id, request, observe, control }) =>
  [id, request, observe, control].join('\t'),
)
for (const [name, cols, rows] of [
  ['shelf', 'key\ttitle\ttest\tterms', tests],
  ['problems', 'id\trequest\tobserve\tcontrol', tasks],
]) {
  await writeFile(join(folder, name + '.tsv'), [cols, ...rows, ''].join('\n'), { flag: 'wx' })
  console.log(name, rows.length)
}
