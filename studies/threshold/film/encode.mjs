/** Three deliveries from one graded capture and one foley stem. */
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { fps, frames } from './edit.mjs'
const [master, sound, folder, which = 'all'] = process.argv.slice(2)
if (!folder) throw Error('Supply a master file, a WAV and a new output folder')
mkdirSync(folder, { recursive: true })
const targets = [
  ['print', 'glasshouse-1080p.mp4', 1920, 15],
  ['web', 'glasshouse.mp4', 1280, 24],
  ['fallback', 'glasshouse.webm', 1280, 32],
  ...(which === 'prior' ? [['prior', 'glasshouse.mp4', 1280, 24]] : []),
]
if (which !== 'all' && !targets.some((v) => v[0] === which)) throw Error(which)
for (const [id, name, w, q] of targets) {
  if (which !== 'all' && id !== which) continue
  const webm = name.endsWith('.webm')
  const out = resolve(folder, name)
  const code = webm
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
        '112k',
      ]
    : [
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        // One B picture preserves cut alignment on the tested WebKit backend.
        ...(id === 'web' ? ['-bf', '1'] : []),
        '-c:a',
        'aac',
        '-b:a',
        id === 'print' ? '192k' : '128k',
        '-movflags',
        '+faststart',
      ]
  const args = [
    '-loglevel',
    'error',
    '-n',
    '-i',
    resolve(master),
    '-i',
    resolve(sound),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-af',
    'volume=-1.5dB',
    '-vf',
    'scale=' + w + ':-2:flags=lanczos+accurate_rnd:in_range=tv:out_range=tv,format=yuv420p',
    '-color_range',
    'tv',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-t',
    String(frames / fps),
    ...code,
    '-g',
    String(fps),
    '-crf',
    String(q),
    '-threads',
    '6',
    '-metadata',
    'title=Glasshouse',
    '-metadata',
    'artist=Realism Lab',
    '-metadata',
    'copyright=Realism Lab, CC BY 4.0',
    out,
  ]
  if (spawnSync('ffmpeg', args, { stdio: 'inherit' }).status !== 0) throw Error('Check encoder ' + id)
  console.log(id, 'complete')
}
