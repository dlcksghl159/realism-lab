/** Measure actual imported vertices in Chromium. */
import { studio } from './studio.mjs'
import { kit } from './skin-source.mjs'
import { json } from './skin-poses.mjs'
import { fileURLToPath } from 'node:url'
import { writeFile } from 'node:fs/promises'
export async function inspect(main) {
  return studio(
    async (p) => {
      await p.route('**/kit/*.glb', (r) => {
        const name = new URL(r.request().url()).pathname.split('/').at(-1)
        if (!/^[a-z][a-z0-9-]*\.glb$/.test(name)) return r.abort()
        return r.fulfill({ path: fileURLToPath(new URL(name, kit)), contentType: 'model/gltf-binary' })
      })
      await main(p)
    },
    'studies/court/skin-entry.mjs',
    { width: 1600, height: 900 },
  )
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await inspect(async (p) => {
    const file = await json('playback')
    for (const tag of process.argv.includes('--controls')
      ? ['rate-30', 'rate-60', 'rate-120', 'rate-240', 'exchange']
      : ['exchange']) {
      const info = await p.evaluate((k) => studio.read(k), tag)
      console.log(tag, info)
      const data = await p.evaluate((f) => studio.record(f), file)
      await writeFile(new URL(tag + '-three.bin', kit), Buffer.from(data, 'base64'))
    }
  })
