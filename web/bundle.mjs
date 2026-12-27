import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFile, mkdir, copyFile } from 'node:fs/promises'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(root, 'docs/live')
const viewer = JSON.parse(await readFile(resolve(root, 'studies/assets.lock.json'))).viewer
await mkdir(dist, { recursive: true })
for (const [name, { files }] of Object.entries(viewer)) {
  const paths = new Set(files.map((r) => r.path))
  for (const item of files) {
    const src = resolve(root, '.local/assets', name, item.path)
    const dest = resolve(dist, name, item.path)
    if (!src.startsWith(resolve(root, '.local/assets') + sep) || !dest.startsWith(dist + sep))
      throw Error('Invalid viewer path')
    const data = await readFile(src)
    if (createHash('sha256').update(data).digest('hex') !== item.sha256)
      throw Error('Unexpected file ' + item.path)
    if (item.path.endsWith('.gltf')) {
      const gltf = JSON.parse(data)
      for (const ref of [...gltf.buffers, ...gltf.images])
        if (!paths.has(ref.uri)) throw Error('Unexpected URI in glTF')
    }
    await mkdir(dirname(dest), { recursive: true })
    await copyFile(src, dest)
  }
}
await copyFile(resolve(root, 'node_modules/three/LICENSE'), resolve(dist, 'THREE-LICENSE.txt'))
await build({
  entryPoints: [resolve(root, 'web/viewer.js')],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  minify: true,
  outfile: resolve(dist, 'viewer.min.js'),
  legalComments: 'eof',
  logLevel: 'info',
  banner: { js: '/* Realism Lab · MIT. Contains Three.js r180. See THREE-LICENSE.txt. */' },
})
