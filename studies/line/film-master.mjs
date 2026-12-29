/** Assemble the original numbered images and audio. Use --proof before --render. */
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { copyFile, mkdir, stat, readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { edits, fps, duration } from './film-cut.mjs'

const home = new URL('../../.local/line/film/', import.meta.url)
const target = new URL('../../docs/orchard/', import.meta.url)
const dist = new URL('../../dist/', import.meta.url)
const proof = process.argv.includes('--proof'),
  stream = process.argv.includes('--stream')
const run = (options) => {
  const task = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', '-y', ...options], {
    cwd: fileURLToPath(home),
    stdio: 'inherit',
  })
  if (task.error) throw task.error
  assert.equal(task.status, 0)
}
const inputs = [],
  filters = []
let next = 0
function input(file, params = []) {
  inputs.push('-threads', '2', '-framerate', String(fps), ...params, '-i', file)
  return '[' + next++ + ':v]'
}
const color = [
  '-pix_fmt',
  'yuv420p',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-colorspace',
  'bt709',
  '-movflags',
  '+faststart',
]
const meta = [
  '-metadata',
  'title=The Orchard Line | Realism Lab',
  '-metadata',
  'comment=Original miniature and mechanical effects. CC BY 4.0 | github.com/dlcksghl159/realism-lab',
]
if (!stream) {
  const tracks = []
  for (const edit of edits) {
    const { name, frames, caption } = edit
    const n = proof ? 1 : frames
    const select = proof
      ? ['-start_number', String(Math.floor(frames * (name === 'title' ? 0.28 : 0.49)))]
      : []
    if (!proof) {
      const files = (await readdir(new URL('frames/' + name + '/', home))).filter((s) =>
        s.endsWith('.png'),
      )
      assert.deepEqual(
        files.sort(),
        Array.from({ length: frames }, (_, i) => String(i).padStart(4, '0') + '.png'),
      )
    }
    const clip = input('frames/' + name + '/%04d.png', select)
    let current = '[im' + name + ']'
    filters.push(clip + 'trim=end_frame=' + n + ',format=rgba,setsar=1' + current)
    function layer(label, ease = '') {
      const tag = label + name
      const art = input('type/' + label + '.png')
      const timing = proof
        ? ''
        : ',loop=loop=' + (n - 1) + ':size=1:start=0,setpts=N/(' + fps + '*TB)' + ease
      filters.push(art + 'format=rgba' + timing + '[cap' + tag + ']')
      filters.push(current + '[cap' + tag + ']overlay=format=rgb:eof_action=repeat[draw' + tag + ']')
      current = '[draw' + tag + ']'
    }
    if (caption) {
      layer(name)
      layer('on', ',fade=in:s=' + Math.round(0.295 * n) + ':n=10:alpha=1')
      layer('off', ',fade=out:s=' + Math.round(0.675 * n) + ':n=10:alpha=1')
    }
    if (name === 'title') layer('title', ',fade=in:s=14:n=28:alpha=1')
    const fade = proof
      ? ''
      : name === 'title'
        ? ',fade=out:s=' + (n - 30) + ':n=28'
        : name === 'crossing'
          ? ',fade=in:s=0:n=9'
          : ''
    const tag = '[slice' + name + ']'
    filters.push(
      current +
        'trim=end_frame=' +
        n +
        ',setpts=N/(' +
        fps +
        '*TB),scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p' +
        fade +
        tag,
    )
    tracks.push(tag)
  }
  filters.push(tracks.join('') + 'concat=n=' + tracks.length + ':v=1:a=0[out]')
  const graph = ['-filter_complex_threads', '4', '-filter_complex', filters.join(';'), '-map', '[out]']
  if (proof) {
    run([
      ...inputs,
      ...graph,
      '-frames:v',
      String(edits.length),
      '-fps_mode',
      'passthrough',
      '-start_number',
      '0',
      'proof-%02d.png',
    ])
  } else {
    assert.ok(process.argv.includes('--render'))
    const sound = ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', 'mix.f32']
    run([
      ...inputs,
      ...sound,
      ...graph,
      '-map',
      next + ':a',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-r',
      String(fps),
      '-c:v',
      'libx264',
      '-threads',
      '9',
      '-crf',
      '15',
      '-preset',
      'medium',
      '-g',
      '120',
      '-maxrate',
      '28M',
      '-bufsize',
      '48M',
      ...color,
      ...meta,
      'orchard.mp4',
    ])
  }
}
if (!proof) {
  const file = new URL('film.mp4', target)
  await mkdir(target, { recursive: true })
  await mkdir(dist, { recursive: true })
  run([
    '-i',
    'orchard.mp4',
    '-vf',
    'fps=30,scale=1280:720:flags=lanczos',
    '-c:v',
    'libx264',
    '-threads',
    '9',
    '-crf',
    '18',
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
    ...meta,
    fileURLToPath(file),
  ])
  const master = new URL('orchard.mp4', home)
  await copyFile(master, new URL('orchard.mp4', dist))
  console.log(
    duration,
    'frames',
    (duration / fps).toFixed(3),
    's. Master',
    (await stat(master)).size,
    'stream',
    (await stat(file)).size,
  )
}
