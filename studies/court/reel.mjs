/** Offscreen lens renders. First use --proof, then --render. */
import { shots } from './cut.mjs'
import { studio } from './studio.mjs'
import { access, mkdir, writeFile } from 'node:fs/promises'
const proof = process.argv.includes('--proof')
const run = process.argv.includes('--render')
if (proof === run) throw Error('Choose --proof or --render')
const keep = process.argv.includes('--resume')
const selected = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const folder = new URL(proof ? '../../.local/court/rush/' : '../../.local/court/reel/', import.meta.url)
const picks = [0, 0.16, 0.36, 0.5, 0.7, 0.9, 1]
for (const kit of ['wrap', 'original']) {
  const list = shots.filter((s) => s.kit === kit && (!selected.length || selected.includes(s.id)))
  if (!list.length) continue
  await studio(
    async (p) => {
      for (const shot of list) {
        const dir = new URL(shot.id + '/', folder)
        await mkdir(dir, { recursive: true })
        const n = proof ? picks.length : shot.count
        const height = proof ? 432 : 1080
        const width = (height * (shot.pair ? 8 : 16)) / 9
        const start = performance.now()
        for (let i = 0; i < n; i++) {
          const path = new URL(String(i).padStart(4, '0') + '.jpg', dir)
          if (
            keep &&
            (await access(path).then(
              () => true,
              () => false,
            ))
          )
            continue
          const frames = proof
            ? [shot.sample(picks[i])]
            : [-0.1875, -0.0625, 0.0625, 0.1875].map((dt) => shot.sample((i + dt + 0.5) / n))
          const data = await p.evaluate((args) => window.studio.draw(...args), [width, height, frames])
          await writeFile(path, Buffer.from(data, 'base64'))
          if (i && i % 90 === 0) console.log(shot.id, i)
        }
        console.log(shot.id, n, Math.round(performance.now() - start) + 'ms')
      }
    },
    'studies/court/reel-entry.mjs',
    undefined,
    kit,
  )
}
