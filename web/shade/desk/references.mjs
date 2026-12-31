/** Optional. Extract the five stills from the credited film using FFmpeg with libwebp.
 * The normal HTML build uses checked-in encodes and does not need FFmpeg.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { stills } from './model.mjs'

const write = process.argv.includes('--write')
const input = fileURLToPath(new URL('../../../docs/media/shade/mulberry.mp4', import.meta.url))
const folder = new URL('stills/', import.meta.url)
if (write) mkdirSync(folder, { recursive: true })
for (const frame of stills) {
  const filter = "select='eq(n," + frame + ")',scale=960:540:in_color_matrix=bt709:out_color_matrix=bt601:flags=lanczos,format=yuv420p"
  const result = spawnSync('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-i', input,
    '-vf', filter, '-an', '-frames:v', '1', '-quality', '79', '-compression_level', '5',
    '-c:v', 'libwebp', '-f', 'image2pipe', 'pipe:1',
  ])
  if (result.status !== 0) throw result.error || Error(result.stderr.toString())
  const out = new URL(frame + '.webp', folder)
  if (write) writeFileSync(out, result.stdout)
  else if (!result.stdout.equals(readFileSync(out))) throw Error('Review reference ' + frame + ' and the FFmpeg version.')
  console.log('Mulberry', frame, result.stdout.length, 'bytes')
}
