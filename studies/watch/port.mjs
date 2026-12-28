import { readFileSync, writeFileSync } from 'node:fs'
import { Track } from '../../skills/realism-lab/scripts/track.mjs'
const modes = ['idle', 'track', 'search', 'investigate']
let track
const results = []
for (const row of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const [sight, noise, tick, round, n, ...raw] = row.split(' ').map(Number)
  if (sight > 0) track = new Track({ sight, noise })
  const inputs = []
  for (let i = 0; i < n; i++) {
    const [round, at, id, seen, x, z] = raw.slice(i * 6, i * 6 + 6)
    inputs.push({ round, at, id, kind: seen ? 'sight' : 'noise', point: [x, z] })
  }
  const { mode, goal, source } = track.step(tick, round, inputs)
  if (goal)
    results.push(
      [
        modes.indexOf(mode),
        source.round,
        source.at,
        source.id,
        Number(source.kind === 'sight'),
        ...goal,
      ].join(' '),
    )
  else if (mode === 'idle' && !source) results.push('0 0 0 0 0 0 0')
  else throw Error('Invalid idle')
}
writeFileSync(process.argv[3], results.join('\n') + '\n')
