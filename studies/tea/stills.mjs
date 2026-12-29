/** Six camera plates for no-WebGL and reduced-motion play. */
import { mkdir, writeFile } from 'node:fs/promises'
import { look } from '../../web/tea/framing.mjs'
import { art, film } from './studio.mjs'

const folder = process.argv.includes('--save')
  ? art
  : new URL('../../.local/tea/posters/', import.meta.url)
await mkdir(folder, { recursive: true })
const width = 1600,
  height = 900
const setup = { ...look({ width, height, area: 1123, flow: 0 }), flow: 0, mist: 0.57 }
await film(width, height, async (frame) => {
  for (const [name, view] of Object.entries({
    house: setup,
    'house-bloom': { ...setup, choice: 'bloom' },
    'house-mint': { ...setup, choice: 'mint' },
    daylight: { view: 'eye', choice: 'bloom', mist: 0.6 },
    receipt: { view: 'counter', mist: 0.48 },
    end: { view: 'detail', mist: 0.52 },
  })) {
    const bytes = await frame(view)
    await writeFile(new URL(name + '.webp', folder), bytes)
    console.log(name, bytes.length)
  }
})
