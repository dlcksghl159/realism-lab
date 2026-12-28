/** From six saved clips to the rigid geometry moved by the game's pose function. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { Clockwork, present, snapshot } from '../../web/moon/clockwork.js'
import { makeWalker } from '../../web/moon/drive.js'
import { legs } from './tripod.mjs'
import { walk } from './actor.mjs'
import { schedule } from './paths.mjs'
import { sequence } from './strip.mjs'
import { fixtureModel, pairings } from './surface.mjs'

export function motion(seed, cadence = 15, tuck = 0.14) {
  if (!seed) return sequence(0, legs)
  const pose = { x: 0, z: 0, yaw: schedule(seed, 1, 120).yaw }
  const cfg = { seed, cadence, tuck, hz: 120 }
  const first = makeWalker(legs, pose, { cadence, tuck, first: seed % 2 })
  const poses = [snapshot(pose, first.feet)]
  walk(cfg, [], (_, r, g) => poses.push(snapshot(r, g.feet)))
  return poses
}

export function captureSteps(rig, poses, check) {
  const series = []
  for (let i = 0; i <= 2 * (poses.length - 1); i++) {
    const tick = i >> 1
    const here = i % 2 ? present(legs, poses[tick], poses[tick + 1], 0.5) : poses[tick]
    const t = i / 240
    rig.pose(here, { time: t, wind: t }).updateMatrixWorld(true)
    series.push(check(rig.parts))
  }
  return series
}

async function main() {
  const runs = []
  function append(level, action, style, seed, hits) {
    runs.push({ level, action, style, seed, hits })
    const any = hits.filter((u) => u.length)
    console.log(level, action, style, seed, any.length, any.length ? pairings[any[0][0]].name : '')
  }
  for (let level = 0; level < 3; level++) {
    for (const action of ['Sweep', 'Ease']) {
      const { model, check, pivots } = await fixtureModel(level, action)
      append(
        level,
        action,
        'bind',
        0,
        Array.from({ length: 241 }, (_, i) => check(model.sample(i / 240), 100)),
      )
      if (action === 'Sweep') continue
      const rig = new Clockwork(pivots, legs)
      for (const tuck of [0, 0.14]) {
        const rest = { x: 0, z: 0, yaw: 0 }
        const neutral = snapshot(rest, makeWalker(legs, rest, { tuck }).feet)
        append(
          level,
          'Open',
          tuck ? 'compact' : 'bind',
          0,
          Array.from({ length: 241 }, (_, i) => {
            const t = i / 240
            rig.pose(neutral, { time: t, wind: t, open: t }).updateMatrixWorld(true)
            return check(rig.parts)
          }),
        )
      }
      append(level, 'Walk', 'compact', 0, captureSteps(rig, motion(0), check))
      if (level === 2)
        for (let seed = 985; seed <= 996; seed++)
          for (const [c, t] of [
            [15, 0.14],
            [20, 0],
          ]) {
            append(
              level,
              'Walk',
              t ? 'compact' : 'bind',
              seed,
              captureSteps(rig, motion(seed, c, t), check),
            )
          }
    }
  }
  const file = new URL('self-runs.json.gz', import.meta.url)
  const bytes = Buffer.from(JSON.stringify({ pairings, runs }) + '\n')
  if (process.argv.includes('--write')) writeFileSync(file, gzipSync(bytes, { level: 9 }))
  else if (!gunzipSync(readFileSync(file)).equals(bytes)) throw Error('Surface check changed')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
