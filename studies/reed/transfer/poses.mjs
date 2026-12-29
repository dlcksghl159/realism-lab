import { endianness } from 'node:os'
import { closeSync, openSync, writeSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { kingfisher } from '../../../web/reed/actor.mjs'
import { stations } from '../../../web/reed/wing.mjs'
import { behavior, LOOP } from '../../../web/reed/track.mjs'
import assert from 'node:assert/strict'

export const wings = ['left', 'right']
export function samples(begin, end, hz, shift = 0) {
  const steps = Math.round((end - begin) * hz)
  assert(Number.isSafeInteger(steps) && steps > 0 && hz > 0 && shift >= 0 && shift < 1)
  return Array.from({ length: steps + (shift === 0 ? 1 : 0) }, (_, i) => begin + (i + shift) / hz)
}

export function save(folder, times) {
  assert.equal(endianness(), 'LE')
  mkdirSync(folder, { recursive: true })
  const bird = kingfisher(undefined, 1, false, true)
  const streams = wings.map((name) => openSync(join(folder, name + '.bin'), 'w'))
  const info = { count: times.length, loop: LOOP, times, angles: [], spread: [] }
  for (const [j, key] of wings.entries()) {
    const g = bird.pose[key].geometry
    const { ink, uv, position } = g.attributes
    info[key] = {
      count: position.count,
      ids: Array.from({ length: ink.count }, (_, i) => ink.getY(i)),
      code: Array.from({ length: ink.count }, (_, i) => ink.getX(i)),
      uv: Array.from(uv.array),
      indices: Array.from(g.index.array),
      tip: bird.wings[j].marker,
      span: Array.from(bird.wings[j].span()),
    }
  }
  try {
    for (const seconds of times) {
      const b = behavior(seconds)
      bird.step(seconds)
      info.spread.push(b.spread)
      info.angles.push([1, -1].map((side) => stations(side, b.pulse, b.spread, b.flare).angle))
      for (const [j, key] of wings.entries()) {
        const { position, normal } = bird.pose[key].geometry.attributes
        for (const input of [position.array, normal.array]) {
          const bytes = Buffer.from(input.buffer, input.byteOffset, input.byteLength)
          assert.equal(writeSync(streams[j], bytes), bytes.length)
        }
      }
    }
  } finally {
    for (const file of streams) closeSync(file)
  }
  writeFileSync(join(folder, 'poses.json'), JSON.stringify(info) + '\n')
  console.log(times.length, 'poses, vertices per side', info.left.count, info.right.count)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const folder = process.argv[2]
  if (!folder) throw Error('Provide a scratch folder for the raw data')
  save(folder, samples(7.4, 10, Number(process.argv[3] || 240), Number(process.argv[4] || 0)))
}
