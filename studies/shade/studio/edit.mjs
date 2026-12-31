/** Export continuous camera and crease coordinates to Cycles without resampling rounded angles. */
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { meridian, cylinders } from '../../../web/shade/profile.mjs'
import { photograph, count, rate } from '../../../web/shade/score.mjs'
const dir = resolve(process.argv[2] || '.local/shade')
const frames = Array.from({ length: count }, (_, i) => {
  const f = photograph(i)
  return { ...f, profile: meridian(f.fold, 'chord', cylinders) }
})
await mkdir(dir, { recursive: true })
await writeFile(resolve(dir, 'edit.json'), JSON.stringify({ rate, frames }) + '\n')
console.log(frames.length, 'camera views with 29 contour points per view')
