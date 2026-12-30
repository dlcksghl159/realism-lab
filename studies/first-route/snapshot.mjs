/** Restore just the text, routes and ordering used for lookup at a past release.
 * Verify the full search catalogue in the requested edition after restoring.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { data } from '../../skills/realism-lab/scripts/start.mjs'
import { tags, catalogue } from '../../skills/realism-lab/scripts/find.mjs'

const hash = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex')
function restore(set, patch) {
  const result = { ...set }
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete result[k]
    else result[k] = v
  }
  return result
}

export async function historical(tag, record = new URL('baseline.json', import.meta.url)) {
  const saved = JSON.parse(await readFile(record, 'utf8'))
  const source = await data(tag)
  const { map, routes, editions } = source.guide
  const revised = {
    map: restore(map, saved.map),
    routes: restore(routes, saved.routes),
    editions: Object.fromEntries(
      tags.map((t) => {
        const r = saved.editions[t]
        return [
          t,
          {
            sections: restore(editions[t].sections, r.sections),
            checks: restore(editions[t].checks, r.checks),
            items: restore(editions[t].items, r.items),
          },
        ]
      }),
    ),
  }
  assert.equal(hash(revised), saved.guide, 'Changed titles or routing since ' + saved.ref)
  const snapshot = { ...source, guide: revised }
  assert.equal(
    hash(catalogue(snapshot, tag)),
    saved.editions[tag].catalogue,
    'Changed ' + tag + ' catalogue at ' + saved.ref,
  )
  return snapshot
}
