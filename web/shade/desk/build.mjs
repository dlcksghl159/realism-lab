/** One Mulberry player. Offline uses embedded stills, HTTP can load the
 * optional original movie after a user action. No runtime script downloads.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { bounds, spaces, methods, stills, shapes, frameCode } from './model.mjs'
import { cuts, rate } from '../score.mjs'

const resolve = (s) => new URL(s, import.meta.url)
const read = async (s) => (await readFile(resolve(s), 'utf8')).replaceAll('\r\n', '\n')
const asset = async (s) => (await readFile(resolve(s))).toString('base64')
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const checking = process.argv.includes('--check')
assert.equal(process.argv.length, checking ? 3 : 2)
const dictionary = {}
const fields = (v) => (v.match(/\{\w+\}/g) || []).sort()
for (const tag of tags) {
  const d = dictionary[tag] = JSON.parse(await read('text/' + tag + '.json'))
  assert.deepEqual(Object.keys(d), Object.keys(dictionary.en), tag)
  for (const [k, v] of Object.entries(d)) {
    const name = tag + '/' + k
    assert(typeof v === 'string' && v && v.trim() === v && v.normalize('NFC') === v, name)
    assert(!/[<>\u0000-\u001f\ufffd]/.test(v), name)
    assert.deepEqual(fields(v), fields(dictionary.en[k]), name)
  }
}

const buttons = (data, values) => values.map((v) =>
  '<button data-' + data + '="' + v + '">{{' + v + '}}<span data-t="' + v + '"></span></button>').join('\n')
const languages = tags.map((t) =>
  '<option lang="' + t + '" value="' + t + '">' + dictionary[t].name + '</option>').join('')
const reel = []
for (const [i, frame] of stills.entries()) {
  assert(frame >= cuts[i] && frame < cuts[i + 1])
  const bytes = await asset('stills/' + frame + '.webp')
  const span = frameCode(cuts[i]) + ' – ' + frameCode(cuts[i + 1] - 1)
  reel.push('<button data-shot="' + i + '">' +
    '<img alt="" width="960" height="540" src="data:image/webp;base64,' + bytes + '">' +
    '<span class="card"><span class="name" data-t="shot' + i + '"></span>' +
    '<span class="range">' + span + '</span></span>' +
    '<span class="index" aria-hidden="true">0' + (i + 1) + '</span></button>')
}
assert.equal(rate, 24)

let markup = await read('page.html')
const inject = (slot, content) => {
  assert.equal(markup.split(slot).length, 2, slot)
  markup = markup.replace(slot, () => content)
}
inject('<!-- symbols -->', await read('marks.svg'))
inject('<!-- spaces -->', buttons('space', spaces))
inject('<!-- languages -->', languages)
inject('<!-- forms -->', buttons('shape', Object.keys(shapes)))
inject('<!-- methods -->', buttons('method', methods))
inject('<!-- handles -->', buttons('action', ['move', 'orbit']))
inject('<!-- reel -->', reel.join('\n'))
markup = markup.replace(/\{\{(\w+)\}\}/g, (_, key) =>
  '<svg aria-hidden="true"><use href="#i-' + key + '"/></svg>')
markup = markup.replace(/<!-- range (\w+) -->/g, (_, key) => {
  const [min, max] = bounds[key]
  return '<div class="setting"><div><label for="' + key + '" data-t="' + key +
    '"></label><b id="' + key + 'Value"></b></div><input type="range" id="' +
    key + '" min="' + min + '" max="' + max + '" step="1"></div>'
})
const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(ids.length, new Set(ids).size)
for (const [, id] of markup.matchAll(/<use href="#([^"]+)"/g)) assert(ids.includes(id), id)
for (const [, key] of markup.matchAll(/data-(?:t|label|tip)="(\w+)"/g)) assert(Object.hasOwn(dictionary.en, key), key)

let credits = [
  'Mulberry by Realism Lab contributors. Program MIT. Original art, writing and foley CC BY 4.0.',
  'Five WebP stills scaled from the original H.264 film. The 3D preview adapts the same designs.',
  'https://github.com/dlcksghl159/realism-lab/tree/main/studies/shade/studio/',
  'https://creativecommons.org/licenses/by/4.0/\n',
  (await read('../../../LICENSE')).trim(),
  '\nThree.js\n' + (await read('../../../docs/live/THREE-LICENSE.txt')).trim(),
].join('\n')
let faces = ''
for (const [name, base, id, weight] of [
  ['Lab Display', 'lab-display', 'fraunces', '590'],
  ['Instrument Sans', 'instrument', 'instrument', '400 700'],
]) {
  const font = '../../../docs/fonts/'
  faces += '@font-face{font-family:"' + name + '";font-weight:' + weight +
    ';font-display:swap;src:url("data:font/woff2;base64,' + await asset(font + base + '.woff2') +
    '") format("woff2")}\n'
  credits += '\n\n' + name + '\n' + (await read(font + id + '-license.txt')).trim()
}
assert(!credits.includes('-->'))
inject('<!-- credits -->', '<!--\n' + credits + '\n-->')
inject('/* desk */', faces + await read('page.css'))
const out = await build({
  absWorkingDir: fileURLToPath(resolve('../../../')),
  entryPoints: ['web/shade/desk/page.mjs'],
  bundle: true, target: 'es2022', write: false, minify: true,
  format: 'iife', charset: 'utf8', legalComments: 'none',
  define: { __WORDS__: JSON.stringify(dictionary) },
})
const script = out.outputFiles[0].text
assert.doesNotMatch(script, /<\/script/i)
inject('/* show */', script)
const length = Buffer.byteLength(markup)
assert(length < 1100000, 'Review size ' + length)
for (const file of ['../../../docs/shade/index.html', '../../../skills/realism-lab/scripts/shade.html']) {
  if (checking) assert((await read(file)) === markup, 'Rebuild ' + file)
  else {
    await mkdir(new URL('.', resolve(file)), { recursive: true })
    await writeFile(resolve(file), markup)
  }
}
console.log('Mulberry,', tags.length, 'languages,', length, 'bytes each')
