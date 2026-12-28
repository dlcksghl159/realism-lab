/** Build the 1080p60 master and a smaller stream for the lab. Requires FFmpeg with libx264. */
import { mkdir, copyFile, stat } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { scenes, length, fps } from './cut.mjs'
import { strict as assert } from 'node:assert'

const src = fileURLToPath(new URL('../../.local/court/reel/', import.meta.url))
const publicDir = new URL('../../docs/media/court/', import.meta.url)
await mkdir(publicDir, { recursive: true })
function run(args) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args], {
    cwd: src,
    stdio: 'inherit',
  })
  if (r.error) throw r.error
  assert.equal(r.status, 0)
}
const ids = { fold: 'fitted', pole: 'carry', early: 'joins' }
const labeled = new Set([...Object.keys(ids), 'wide', 'close'])
const args = []
const filters = []
let i = 0
function input(file, params = []) {
  args.push('-threads', '2', '-framerate', String(fps), ...params, '-i', file)
  return '[' + i++ + ':v]'
}
const test = process.argv.includes('--proof')
function image(id, n) {
  const folder = id + '/%04d.jpg'
  const src = input(folder, test ? ['-start_number', String(Math.floor(n * 0.618))] : [])
  const tag = '[im' + id + ']'
  filters.push(src + 'trim=end_frame=' + (test ? 1 : n) + ',format=rgba,setsar=1' + tag)
  return tag
}
let list = ''
for (const { id, count } of scenes) {
  let base = image(id, count)
  if (id in ids) {
    const right = image(ids[id], count)
    filters.push(base + right + 'hstack=shortest=1[stack' + id + ']')
    base = '[stack' + id + ']'
  }
  if (labeled.has(id)) {
    const src = input(id + '.png', test ? [] : ['-loop', '1', '-t', String((count + 2) / fps)])
    const anim = ease(id, count)
    filters.push(src + 'format=rgba' + anim + '[cap' + id + ']')
    filters.push(base + '[cap' + id + ']overlay=shortest=1:format=rgb[title' + id + ']')
    base = '[title' + id + ']'
  }
  const color = 'scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p'
  const fade = test
    ? ''
    : id === 'close'
      ? ',fade=out:s=' + (count - 28) + ':n=27'
      : id === 'draw'
        ? ',fade=in:s=0:n=13'
        : ''
  filters.push(base + color + fade + '[s' + id + ']')
  list += '[s' + id + ']'
}
function ease(id, n) {
  if (test || Object.hasOwn(ids, id)) return ''
  const start = id === 'wide' ? 42 : 6
  return ',fade=in:s=' + start + ':n=22:alpha=1,fade=out:s=' + (n - 21) + ':n=20:alpha=1'
}
filters.push(list + 'concat=n=' + scenes.length + ':v=1:a=0[out]')
const shared = ['-filter_complex_threads', '5', '-filter_complex', filters.join(';'), '-map', '[out]']
const color = [
  '-color_primaries',
  'bt709',
  '-colorspace',
  'bt709',
  '-color_trc',
  'bt709',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
]
const soundtrack = ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', 'mix.f32']
const level =
  'loudnorm=I=-19:TP=-1.6:LRA=10:measured_I=-19.52:measured_TP=-1.27:measured_LRA=17.70:measured_thresh=-32.21:offset=0.19'
if (test) {
  run([
    ...args,
    ...shared,
    '-frames:v',
    String(scenes.length),
    '-fps_mode',
    'passthrough',
    '-start_number',
    '0',
    'check-%02d.png',
  ])
} else {
  if (!process.argv.includes('--stream')) {
    run([
      ...args,
      ...soundtrack,
      ...shared,
      '-map',
      i + ':a',
      '-af',
      level,
      '-ar',
      '48000',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-r',
      String(fps),
      '-c:v',
      'libx264',
      '-threads',
      '10',
      '-crf',
      '15',
      '-preset',
      'medium',
      '-g',
      '120',
      '-maxrate',
      '24M',
      '-bufsize',
      '42M',
      '-metadata',
      'title=The Lacquer Court | Realism Lab',
      ...color,
      'court.mp4',
    ])
  }
  const stream = fileURLToPath(new URL('duel.mp4', publicDir))
  run([
    '-i',
    'court.mp4',
    '-vf',
    'fps=30,scale=1280:720:flags=lanczos',
    '-c:v',
    'libx264',
    '-threads',
    '9',
    '-crf',
    '19',
    '-preset',
    'slow',
    '-g',
    '60',
    '-maxrate',
    '5M',
    '-bufsize',
    '10M',
    '-c:a',
    'copy',
    ...color,
    stream,
  ])
  const dist = new URL('../../dist/', import.meta.url)
  await mkdir(dist, { recursive: true })
  await copyFile(src + 'court.mp4', new URL('court.mp4', dist))
  console.log(
    'Duration',
    length / fps,
    's, bytes',
    (await stat(src + 'court.mp4')).size,
    (await stat(stream)).size,
  )
}
