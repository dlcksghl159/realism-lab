/** Encode the silent 23.5 second Godot capture. This does not start Godot. */
import { fileURLToPath } from 'node:url'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { digest } from '../../court/binary.mjs'
import assert from 'node:assert/strict'
const root = new URL('../../../', import.meta.url)
const cwd = fileURLToPath(new URL('.local/line/transfer/screen/', root))
function run(command, args) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', timeout: 600000 })
  if (result.error) throw result.error
  if (result.status) throw Error(result.stderr.slice(-2048))
  return result.stdout
}
for (const [folder, width, height, hz, crf] of [
  ['dist/', 1920, 1080, 60, 15],
  ['docs/bench/', 1280, 720, 30, 19],
]) {
  const dir = new URL(folder, root)
  await mkdir(dir, { recursive: true })
  const out = new URL('turn.mp4', dir),
    path = fileURLToPath(out)
  if (!process.argv.includes('--check')) {
    const filter =
      'fps=' +
      hz +
      ',scale=' +
      width +
      ':' +
      height +
      ':in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv:flags=lanczos,format=yuv420p'
    run('ffmpeg', [
      '-hide_banner',
      '-nostdin',
      '-y',
      '-v',
      'error',
      '-framerate',
      '60',
      '-start_number',
      '0',
      '-i',
      'frames/%04d.jpg',
      '-an',
      '-vf',
      filter,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      String(crf),
      '-frames:v',
      String(23.5 * hz),
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-colorspace',
      'bt709',
      '-movflags',
      '+faststart',
      '-metadata',
      'title=The missing turn | Realism Lab',
      '-metadata',
      'artist=Realism Lab contributors',
      '-metadata',
      'copyright=CC BY 4.0',
      '-metadata',
      'comment=https://github.com/dlcksghl159/realism-lab',
      path,
    ])
  }
  const raw = await readFile(out)
  const info = JSON.parse(
    run('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', path]),
  )
  assert.equal(info.streams.length, 1)
  const stream = info.streams[0]
  assert.equal(stream.codec_name, 'h264')
  assert.equal(stream.width, width)
  assert.equal(stream.height, height)
  assert.equal(stream.r_frame_rate, hz + '/1')
  assert.equal(Number(stream.nb_read_frames), 23.5 * hz)
  assert.equal(stream.color_space, 'bt709')
  assert(Math.abs(Number(stream.duration) - 23.5) < 0.001)
  assert(raw.indexOf('moov') > 0 && raw.indexOf('moov') < raw.indexOf('mdat'))
  console.log(folder, raw.length, stream.nb_read_frames, digest(raw))
  if (hz === 60) {
    const sum = new URL('turn.mp4.sha256', dir)
    const line = digest(raw) + '  turn.mp4\n'
    if (process.argv.includes('--check')) assert.equal(await readFile(sum, 'utf8'), line)
    else await writeFile(sum, line)
  }
}
