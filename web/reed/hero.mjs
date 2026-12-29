// Three exposures of shot 2. All parameters match except the material
// override on the bird, and the location sampled on the entrance pupil.
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const out = new URL('../../docs/media/reed/', import.meta.url)
const { outputFiles } = await build({
  bundle: true,
  format: 'iife',
  write: false,
  stdin: {
    contents: "import { movie } from '../../studies/reed/film/camera.mjs';window.movie=movie",
    resolveDir: fileURLToPath(new URL('.', import.meta.url)),
  },
  loader: { '.glsl': 'text' },
})
const b = await chromium.launch({
  channel: 'chromium',
  args: process.argv.includes('--d3d11')
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.addScriptTag({ content: outputFiles[0].text })
  await p.evaluate(() => {
    const v = window.movie(1920, 1080, 'fine')
    const sample = v.lens.sample
    const mat = v.v.bird.pose.head.material
    const full = mat.fragmentShader
    const split = 'if(k>7.5)'
    if (!full.includes(split)) throw Error('Check the portrait material')
    // Keep geometry, alpha tests, moving shadows and ambient occlusion.
    // Replace only the final bird shading, including its reflective eye.
    const clay =
      full.slice(0, full.indexOf(split)) +
      `
   float key=.22+.19*sky+.86*lit;
   vec3 chalk=vec3(.72,.687,.641)*sqrt(key*ao)+.071*reflectance+.04*rim;
   gl_FragColor=vec4(chalk,1.);
  }`
    window.expose = (mode) => {
      v.lens.sample = (a) =>
        sample({ ...a, jx: a.jx + 1920 * 0.121, mode: mode === 'lens' ? 'pupil' : 'center' })
      mat.fragmentShader = mode === 'clay' ? clay : full
      mat.needsUpdate = true
      v.render(264, { n: 384, ticks: 48, grade: 2, diameter: 0.3, gem: 3.15 })
      v.read()
      return v.renderer.domElement.toDataURL('image/webp', 0.958)
    }
  })
  await mkdir(out, { recursive: true })
  for (const mode of ['clay', 'color', 'lens']) {
    const src = await p.evaluate((mode) => window.expose(mode), mode)
    assert(src.startsWith('data:image/webp;base64,'))
    assert.deepEqual(errors, [])
    const bytes = Buffer.from(src.split(',')[1], 'base64')
    await writeFile(new URL(mode + '.webp', out), bytes)
    console.log(mode, bytes.length)
  }
} finally {
  await b.close()
}
