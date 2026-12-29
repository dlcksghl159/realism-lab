import { chromium } from 'playwright'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

export async function run(fn, data, { gpu = false, entry = 'raster.mjs', scale = 1 } = {}) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL(entry, import.meta.url))],
    bundle: true,
    format: 'iife',
    define: {
      SIZE_FACTOR: String(scale),
      LIVE_LENS: String(process.argv.includes('--layered')),
      LIVE_FACE: String(process.argv.includes('--portrait')),
    },
    loader: { '.glsl': 'text' },
    write: false,
  })
  const browser = await chromium.launch({
    channel: 'chromium',
    args: gpu
      ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
      : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  try {
    const p = await browser.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await p.addScriptTag({ content: outputFiles[0].text })
    const result = await p.evaluate(fn, data)
    if (errors.length) throw Error(errors[0])
    return result
  } finally {
    await browser.close()
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const path = process.argv[2]
  if (!path?.endsWith('.json.gz')) throw Error('Expected an output path ending in .json.gz')
  const n = Number(process.argv[3] || 720)
  const atlas = await run(
    ([n, scale]) => window.atlas(192 * scale, 144 * scale, n),
    [n, process.argv.includes('--double') ? 2 : 1],
    { gpu: process.argv.includes('--d3d11') },
  )
  for (const v of atlas.views) {
    const areas = v.masks.map((row) => row.area)
    console.log(
      v.yaw,
      areas.length,
      Math.min(...areas),
      Math.max(...areas),
      v.masks.filter((m) => m.edge).length,
      'touching edges',
    )
  }
  writeFileSync(path, gzipSync(JSON.stringify(atlas)))
}
