/** Paired dispatch, independent of the task contents. */
import { readFileSync, writeFileSync } from 'node:fs'
const ids = Array.from('ABC').flatMap((c) => ['1', '2', '3'].map((n) => c + n))
let v = 159236
const u = () => {
  v = (Math.imul(1664525, v) + 1013904223) >>> 0
  return v / 4294967296
}
function shuffled(order) {
  const list = [...order]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor((i + 1) * u())
    const tmp = list[i]
    list[i] = list[j]
    list[j] = tmp
  }
  return list
}
const methods = ['project', 'guided']
const first = Object.fromEntries(ids.map((id) => [id, u() > 0.5 ? 1 : 0]))
const names = shuffled(Array.from({ length: 36 }, (_, i) => 'R' + (i + 1).toString().padStart(2, '0')))
const out = ['order\titem\tblock\tcase\tcondition']
for (let block = 1; block <= 2; block++) {
  for (const id of shuffled(ids)) {
    for (let pos = 0; pos < 2; pos++)
      out.push(
        [out.length, names.shift(), block, id, methods[(first[id] + block - 1 + pos) % 2]].join('\t'),
      )
  }
}
const plan = out.join('\n') + '\n'
const file = new URL('dispatch.tsv', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, plan, { flag: 'wx' })
else if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== plan) throw Error('Dispatch differs')
console.log(plan)
