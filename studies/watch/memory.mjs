/** A stationary observer with a shutter. World truth stays outside the Track controller. */
import { Track } from '../../skills/realism-lab/scripts/track.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const scenarios = ['quiet', 'common', 'step', 'reopen', 'glimpse', 'both', 'reset', 'late']

function observe(name, tick, eye, x) {
  const round = +(name === 'reset' && tick >= 42)
  const open =
    tick < 24 ||
    (name === 'reopen' && tick >= 72) ||
    (name === 'glimpse' && tick === 96) ||
    (name === 'both' && tick === 60)
  const gateAt = 3000 / 6000
  const blocked = !open && Math.abs(eye + (x - eye) * gateAt) <= 1800
  const packets = []
  function noise(at, point) {
    packets.push({ kind: 'noise', at, id: at * 2 + 1, round: 0, point })
  }
  if (!blocked) packets.push({ kind: 'sight', at: tick, id: tick * 2, round, point: [x, 6000] })
  if (name === 'common' && tick === 48) noise(tick, [0, 3500])
  if (name === 'step' && tick === 48) noise(tick, [x, 6000])
  if (name === 'both' && tick === 60) noise(tick, [2000, 5000])
  if (name === 'reset' && tick === 48) noise(39, [1200, 4200])
  if (name === 'late' && tick === 47) noise(18, [1500, 4500])
  if (name === 'late' && tick === 119) noise(70, [1500, 4500])
  return { round, open, packets }
}

function run(script, eye, reach, side) {
  const agent = new Track({ sight: 60, noise: 36 })
  const setup = { script, eye, reach, build: 'shutter-1' }
  const trace = [{ first: 0, last: 239, hz: 60, seed: 0, setup }]
  for (let tick = 0; tick < 240; ++tick) {
    const x = side * (reach / 60) * Math.max(0, 60 - Math.abs(tick - 84))
    const cues = observe(script, tick, eye, x)
    const { mode, goal, source } = agent.step(tick, cues.round, cues.packets)
    const out = { mode, source, goal, aim: goal, marker: goal?.[0] ?? null, request: goal }
    trace.push({ tick, truth: { point: [x, 6000] }, cues, out })
  }
  return trace
}

const dest = process.argv[2]
if (dest) mkdirSync(dest, { recursive: true })
for (const script of scenarios) {
  for (const eye of [-900, 0, 900]) {
    for (const reach of [1200, 2400]) {
      for (const side of [-1, 1]) {
        const trace = run(script, eye, reach, side)
        if (dest) {
          const name = [script, eye, reach, side === -1 ? 'left' : 'right'].join('_')
          writeFileSync(
            join(dest, name + '.jsonl'),
            trace.map((row) => JSON.stringify(row)).join('\n') + '\n',
          )
        } else process.stdout.write(JSON.stringify(trace) + '\n')
      }
    }
  }
}
