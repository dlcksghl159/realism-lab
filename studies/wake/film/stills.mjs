// Export stills directly from the film camera. The fallback comparison has
// its translations in the neighboring HTML rather than the raster.
import sharp from 'sharp'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const source = process.argv[2]
if (!source) throw Error('Pass the directory made by record.mjs')
const root = process.argv.includes('--write') ? 'docs/media/wake' : join(source, 'stills')
await mkdir(root, { recursive: true })
const image = (i, edition = 'clean') => sharp(join(source, i + '-' + edition + '.png'))
async function put(name, photo) {
  const bytes = await photo.toBuffer()
  if (process.argv.includes('--compare'))
    assert.ok(bytes.equals(await readFile('docs/media/wake/' + name)), name)
  else await writeFile(join(root, name), bytes)
  console.log(name, bytes.length)
}
await put(
  'cover.jpg',
  image(70, 'en').resize(1440).jpeg({ quality: 91, mozjpeg: true, chromaSubsampling: '4:4:4' }),
)
await put('poster.webp', image(70).resize(1600).webp({ quality: 90, effort: 6 }))
await put('dusk.webp', image(70).resize(960).webp({ quality: 88, effort: 6 }))
for (const [frame, k] of [
  [510, 'water'],
  [870, 'cloth'],
  [1230, 'camera'],
  [1590, 'marker'],
]) {
  await put(
    k + '.webp',
    image(frame)
      .extract({ left: 0, top: 0, width: 1920, height: 820 })
      .resize(1600)
      .webp({ quality: 91, effort: 6 }),
  )
  await put(k + '-en.webp', image(frame, 'en').resize(1280).webp({ quality: 91, effort: 6 }))
}
