/** Explicit full RGB -> video levels. Keep the same display values as the art department's review. */
import { spawnSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { count, rate, duration, cuts } from '../../../web/shade/score.mjs'

const [root, sound, dir, which = 'all'] = process.argv.slice(2)
const targets = [
  ['web', 'mulberry.mp4', 1280, 21],
  ['print', 'mulberry-1080p.mp4', 1920, 15],
  ['alternative', 'mulberry.webm', 1280, 30],
]
if (!root || !sound || !dir || !['all', ...targets.map((r) => r[0])].includes(which))
  throw Error(
    'Give a folder of 0000.png, 0001.png …, a stereo WAV, a delivery directory and optionally web, print or alternative',
  )
for (let i = 0; i < count; i++)
  if (!statSync(resolve(root, String(i).padStart(4, '0') + '.png')).size)
    throw Error('Empty frame ' + i)
mkdirSync(dir, { recursive: true })
const keyframes = cuts
  .slice(1, -1)
  .map((i) => i / rate)
  .join(',')
for (const [id, base, w, quality] of targets) {
  if (which !== 'all' && which !== id) continue
  const delivery = resolve(dir, base)
  const webm = id === 'alternative'
  const codec = webm
    ? [
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '0',
        '-row-mt',
        '1',
        '-tile-columns',
        '2',
        '-speed',
        '3',
        '-c:a',
        'libopus',
        '-b:a',
        '128k',
      ]
    : [
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-bf',
        '1',
        '-c:a',
        'aac',
        '-b:a',
        id === 'print' ? '192k' : '128k',
        '-movflags',
        '+faststart',
      ]
  const args = [
    '-hide_banner',
    '-loglevel',
    'error',
    '-n',
    '-framerate',
    String(rate),
    '-start_number',
    '0',
    '-i',
    resolve(root, '%04d.png'),
    '-i',
    resolve(sound),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-map_metadata',
    '-1',
    '-map_chapters',
    '-1',
    '-t',
    String(duration),
    '-vf',
    `scale=${w}:-2:flags=lanczos+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p`,
    '-color_range',
    'tv',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    ...codec,
    '-g',
    String(rate),
    '-force_key_frames',
    keyframes,
    '-crf',
    String(quality),
    '-threads',
    '6',
    '-metadata',
    'title=Mulberry',
    '-metadata',
    'artist=Realism Lab',
    '-metadata',
    'copyright=Realism Lab, CC BY 4.0',
    delivery,
  ]
  if (spawnSync('ffmpeg', args, { stdio: 'inherit' }).status !== 0)
    throw Error('Check the ' + id + ' encode')
  console.log(base, statSync(delivery).size, 'bytes')
}
