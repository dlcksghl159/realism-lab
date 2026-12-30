/** Rebuild the small, matched examples in the offline field guide.
 * The original sources and the inspection notes are in plates.json.
 * Run from the repository root with FFmpeg installed. */
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const cases = JSON.parse(await readFile(new URL('./plates.json', import.meta.url), 'utf8'))
let bytes = 0
for (const [id, [a, b]] of Object.entries(cases)) {
  assert.match(id, /^[a-z]+$/)
  let ratio
  for (const [i, file] of [a, b].entries()) {
    assert.match(file, /^(docs|studies)\/[a-z0-9-\/]+\.webp$/)
    const input = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file],
      { encoding: 'utf8', windowsHide: true },
    ).trim()
    if (i) assert.equal(input, ratio)
    ratio = input
    const data = execFileSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        file,
        '-frames:v',
        '1',
        '-vf',
        'scale=800:-2:flags=lanczos',
        '-c:v',
        'libwebp',
        '-quality',
        '80',
        '-compression_level',
        '6',
        '-f',
        'webp',
        'pipe:1',
      ],
      { windowsHide: true },
    )
    await writeFile(
      new URL('plates/' + id + '-' + (i ? 'b' : 'a') + '.webp', import.meta.url),
      data,
    )
    bytes += data.length
  }
}
console.log('Preview pairs', Object.keys(cases).length, 'bytes', bytes)
