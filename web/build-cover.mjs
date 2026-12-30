/** Make a live comparison from the same photo, controls and font faces as the homepage. */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { file, read, languages } from './prompts/guide.mjs'

const text = async (path) => (await read(path)).replaceAll('\r\n', '\n')
const copy = JSON.parse(await text('web/home/cover.json'))
assert.deepEqual(Object.keys(copy), Object.keys(languages))
const template = await text('web/home/study.html')
const sheet = (await text('docs/front.css')).replaceAll('url(fonts/', 'url(../fonts/')
const before = sheet.split('/* Cover framing */')[0]
assert.notEqual(before, sheet)
const data = { rules: [before, sheet.slice(before.length)], pages: {} }

for (const [tag, { name }] of Object.entries(languages)) {
  const words = copy[tag]
  assert.deepEqual(Object.keys(words), Object.keys(copy.en))
  for (const [key, value] of Object.entries(words)) {
    assert(value && !/[<>\u0000-\u001f\uFFFD]/.test(value), tag + '/' + key)
    assert.equal(value, value.trim())
  }
  const path = 'docs/index' + (tag === 'en' ? '' : '.' + tag) + '.html'
  const raw = await text(path)
  const defs = raw.match(/<svg class="defs"[\s\S]*?<\/svg>/)[0]
  let body = raw.match(/<section id="showcase"[\s\S]*?<\/section>/)[0]
  const fonts = (raw.match(/<style>(@font-face[\s\S]*?)<\/style>/)?.[1] || '').replaceAll(
    'url(fonts/',
    'url(../fonts/',
  )
  // Only the lens pass is visible here. Keep the other image elements out of the network queue.
  body = body
    .replaceAll('src="media/reed/lens.webp"', 'src="../media/reed/lens.webp"')
    .replace(/src="media\/reed\/(clay|color)\.webp"/g, '')
    .replace(/<a (.*?)href="[^"]+"/g, '<a $1')
  assert(!body.includes('<script') && !body.includes('href="reed/'))
  assert.equal((body.match(/data-look="/g) || []).length, 3)
  data.pages[tag] = { name, words, fonts, body: defs + body }
}

function plate(name, stage) {
  return `<article id="panel-${name}">
    <h2><b>${name.toUpperCase()}</b><span data-key="${stage}"></span></h2>
    <div class="shot" aria-hidden="true">
      <iframe width="320" height="844" tabindex="-1" sandbox="allow-same-origin"></iframe>
      <svg class="marks" aria-hidden="true">
        <rect class="shadow"/><rect class="guide"/>
        <circle class="shadow"/><circle class="guide"/>
      </svg>
    </div>
    <div class="reading"><span></span><strong>…</strong></div>
  </article>`
}
const output = await build({
  entryPoints: [fileURLToPath(file('web/home/study.js'))],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  format: 'iife',
  legalComments: 'none',
})
const script = output.outputFiles[0].text
assert(!/<\/script/i.test(script))
const slots = {
  data: JSON.stringify(data).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e'),
  style: await text('web/home/study.css'),
  langs: Object.entries(languages)
    .map(([tag, language]) => `<option lang="${tag}" value="${tag}">${language.name}</option>`)
    .join(''),
  plates: plate('a', 'prior') + plate('b', 'revised'),
  script,
}
const html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  assert(Object.hasOwn(slots, k))
  return slots[k]
})
const target = 'docs/cover/index.html'
const check = process.argv.includes('--check')
if (check) assert((await text(target)) === html, 'Rebuild ' + target)
else {
  await mkdir(file('docs/cover/'), { recursive: true })
  await writeFile(file(target), html)
}
console.log(check ? 'Verified' : 'Wrote', target, Buffer.byteLength(html))
