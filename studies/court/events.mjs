/** Compare triangle distances after one skin refit with queries in bind space. */
import { strict as assert } from 'node:assert'
import { readFileSync, writeFileSync } from 'node:fs'
import { distances, articulated } from './separation.mjs'
import { playthrough } from './live-armour.mjs'

const rows = []
for (const play of [true, false])
  for (const target of ['end', 'rim']) {
    const { events, frames } = playthrough({ target, resist: target === 'rim' ? 'firm' : false }, play)
    for (const e of events) {
      const f = frames[e.wall - 1]
      const data = distances(f, e)
      const parry = e.key === 'parry'
      const contact = parry ? data.steel : data.core
      if (!parry) {
        const v = articulated(f[e.attacker], f[1 - e.attacker], true, e.at)
        for (const k of ['gap', 'marker', 'blade']) assert(Math.abs(v[k] - contact[k]) < 0.005)
      }
      rows.push({
        route: play ? 'play' : 'idle',
        target,
        event: e.key,
        at: e.wall,
        part: contact.part,
        gap: contact.gap.toFixed(3),
        marker: contact.marker.toFixed(3),
        steel: contact.blade.toFixed(3),
        suit: parry ? '-' : data.suit.gap.toFixed(3),
      })
    }
  }
const fields = Object.keys(rows[0])
const csv = [fields.join(','), ...rows.map((r) => fields.map((k) => r[k]).join(','))].join('\n') + '\n'
const path = new URL('armour-events.csv', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(path, csv)
else assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
console.log(csv)
