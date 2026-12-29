/** A silent camera study, captured from the same WebGL code as the playable scene. */
import { mkdir, writeFile } from 'node:fs/promises'
import { reel, cinematicLength } from '../../web/tea/lens.mjs'
import { film } from './studio.mjs'

const full = process.argv.includes('--render')
const folder = new URL('../../.local/tea/movie/' + (full ? 'frames/' : 'proof/'), import.meta.url)
await mkdir(folder, { recursive: true })
const fps = 60,
  width = full ? 1920 : 1280,
  height = (width * 9) / 16
await film(width, height, async (frame) => {
  for (let i = 0; i < cinematicLength * fps; i += full ? 1 : 16) {
    const bytes = await frame(reel(i / fps), 'jpeg', 0.988)
    await writeFile(new URL('frame' + String(i).padStart(4, '0') + '.jpg', folder), bytes)
    if (i % 60 === 0) console.log(i, '/', cinematicLength * fps, new Date().toISOString())
  }
})
