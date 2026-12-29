/** Import local, generated models in clean native projects. No downloads. */
import { scratch } from './sweep.mjs'
import { work } from './build.mjs'
import { probes } from './measure.mjs'
import { readFile, writeFile, copyFile, mkdir, mkdtemp } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join, sep, resolve } from 'node:path'
import assert from 'node:assert/strict'

export function profile(rate, precision) {
  const options = precision
    ? { 'optimizer/max_precision_error': precision }
    : { 'optimizer/enabled': false }
  return (
    '[remap]\n\nimporter="scene"\ntype="PackedScene"\n\n[params]\n' +
    'animation/fps=' +
    rate +
    '\n_subresources=' +
    JSON.stringify({ nodes: { 'PATH:AnimationPlayer': options } }) +
    '\ngltf/texture_map_mode=1\n'
  )
}
export const studies = {
  godot: [
    ['automatic', 'large'],
    ['full30', 'large', 30, 0],
    ['full60', 'large', 60, 0],
    ['full120', 'large', 120, 0],
    ...[3, 4, 5, 6].map((x) => ['p' + x, 'large', 60, x]),
    ['sparse', 'sparse', 60, 0],
    ['secondUV', 'large-separate', 60, 0],
    ['factors', 'large-factors', 60, 0],
  ],
  blender: [
    ['automatic', 'large', 24],
    ['full60', 'large', 60],
    ['sparse', 'sparse', 24],
    ['secondUV', 'large-separate', 24],
    ['factors', 'large-factors', 24],
  ],
}
export function transfer(kind, selected) {
  const set = []
  for (const label of ['small', 'cart', 'compact']) {
    if (kind === 'godot') {
      set.push([label + 'Default', label], [label + 'Chosen', label, 60, selected])
      if (selected) set.push([label + 'Full', label, 60, 0])
    } else set.push([label + 'Default', label, 24])
  }
  return set
}
export function execute(exe, args) {
  const result = spawnSync(exe, args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 360000 })
  if (result.error) throw result.error
  const message = result.stdout + '\n' + result.stderr
  if (result.status !== 0 || /SCRIPT ERROR:|ERROR:|Traceback/.test(message)) {
    console.error(message.slice(-1500))
    throw Error('Importer failed')
  }
  return message
}
export async function read(kind, exe, tests, tag, inputs = scratch) {
  const m = JSON.parse(await readFile(new URL('assets.json', inputs)))
  const requests = []
  await mkdir(work, { recursive: true })
  const dir = await mkdtemp(join(fileURLToPath(work), kind + '-'))
  const folder = pathToFileURL(dir + sep)
  for (const [file, source, fps, precision, edit] of tests) {
    assert(Object.hasOwn(m, source) && /^[A-Za-z0-9]+$/.test(file))
    await copyFile(new URL(source + '.glb', inputs), new URL(file + '.glb', folder))
    requests.push({
      file,
      source,
      fps,
      precision,
      edit,
      parts: m[source].parts,
      input: m[source].input,
      times: probes,
    })
    if (kind === 'godot' && m[source].importSha256)
      await copyFile(new URL(source + '.glb.import', inputs), new URL(file + '.glb.import', folder))
    else if (kind === 'godot' && fps)
      await writeFile(new URL(file + '.glb.import', folder), profile(fps, precision))
  }
  await writeFile(new URL('requests.json', folder), JSON.stringify(requests))
  console.log(kind, tag, requests.length, 'imports')
  if (kind === 'godot') {
    await copyFile(new URL('contacts.gd', import.meta.url), new URL('contacts.gd', folder))
    await copyFile(
      new URL('../../../skills/realism-lab/scripts/linear_track.gd', import.meta.url),
      new URL('linear_track.gd', folder),
    )
    await copyFile(new URL('import.gd', import.meta.url), new URL('import.gd', folder))
    await writeFile(
      new URL('project.godot', folder),
      'config_version=5\n[application]\nconfig/name="Roll test"\n[rendering]\nrenderer/rendering_method="gl_compatibility"\n',
    )
    for (const args of [['--import'], ['--script', 'import.gd', '--quit-after', '4']]) {
      const log = execute(exe, ['--headless', '--path', dir, ...args])
      await writeFile(new URL(args[0].slice(2) + '.log', folder), log)
    }
  } else {
    const script = fileURLToPath(new URL('import-blender.py', import.meta.url))
    const log = execute(exe, [
      '--background',
      '--factory-startup',
      '--disable-autoexec',
      '--python-exit-code',
      '1',
      '--python',
      script,
      '--',
      dir,
    ])
    await writeFile(new URL('reader.log', folder), log)
  }
  const results = JSON.parse(await readFile(new URL('import-results.json', folder)))
  assert.equal(Object.keys(results).length, requests.length + 1)
  await writeFile(new URL(tag + '-' + kind + '.txt', work), dir + '\n')
  console.log(results.build, dir)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [kind, exe, p] = process.argv.slice(2)
  assert(Object.hasOwn(studies, kind) && exe)
  const files = p === undefined ? studies[kind] : transfer(kind, Number(p))
  await read(kind, resolve(exe), files, p === undefined ? 'base' : 'other')
}
