import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fingerprints, prepare, fixed } from './lists.mjs'
import { tags } from '../../skills/realism-lab/scripts/find.mjs'

const lock = new URL('freeze.json', import.meta.url)
const values = await fingerprints()
if (process.argv.includes('--write'))
  await writeFile(lock, JSON.stringify(values, null, 2) + '\n', { flag: 'wx' })
assert.deepEqual(JSON.parse(await readFile(lock, 'utf8')), values)
assert.deepEqual([...fixed].sort(), [...tags].sort())
const search = await prepare('ko')
assert.equal(search('before', '스틱 하나')[0].id, 'surface')
assert.deepEqual(search('before', '블루투스'), [])
for (const method of ['stable', 'ranked', 'wide']) {
  assert.equal(search(method, '스틱 하나')[0].id, method === 'wide' ? 'test/stick' : 't-stick')
  assert.equal(search(method, '블루투스')[0].id, method === 'wide' ? 'test/lag' : 't-lag')
}
console.log('Frozen reader lists, previous edition, all guide texts and nine full catalogues verified.')
