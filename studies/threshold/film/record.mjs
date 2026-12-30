/** Capture without routing binary frames through a shell. */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { fps } from './edit.mjs'

const [file, width = '1920', count = '32'] = process.argv.slice(2)
if (!file || file.startsWith('-') || existsSync(file))
  throw Error('Supply a new output path ending in .mkv')
const run = spawn(
  process.execPath,
  [fileURLToPath(new URL('shoot.mjs', import.meta.url)), '--pipe', width, count],
  { stdio: ['ignore', 'pipe', 'inherit'] },
)
const sink = spawn(
  'ffmpeg',
  [
    '-hide_banner',
    '-loglevel',
    'error',
    '-n',
    '-framerate',
    String(fps),
    '-f',
    'image2pipe',
    '-vcodec',
    'png',
    '-i',
    'pipe:0',
    '-an',
    '-vf',
    'scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+bicubic',
    '-color_range',
    'tv',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-c:v',
    'libx264',
    '-crf',
    '10',
    '-g',
    String(fps),
    '-threads',
    '6',
    '-preset',
    'fast',
    '-pix_fmt',
    'yuv444p',
    file,
  ],
  { stdio: ['pipe', 'ignore', 'inherit'] },
)
const status = Promise.all([once(run, 'close'), once(sink, 'close')])
run.stdout.pipe(sink.stdin)
const [[a], [b]] = await status
if (a !== 0 || b !== 0) throw Error('Capture failed ' + [a, b])
