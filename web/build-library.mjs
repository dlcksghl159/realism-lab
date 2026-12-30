/** Build static reading and navigation text. Exercises load from portable, tab-delimited files. */
import assert from 'node:assert/strict'
import { writeFile, readdir } from 'node:fs/promises'
import { file, read, languages, site } from './prompts/guide.mjs'
import {
  topics,
  scopes,
  languages as origins,
  examples,
  guides,
  index,
  prompt,
} from '../docs/library/catalog.js'
import { makePrompt, readEdition } from '../docs/library/edition.js'

const allTags = Object.keys(languages)
const tagFiles = await readdir(file('web/library/words/'))
const tags = allTags.filter((t) => tagFiles.includes(t + '.json'))
assert.equal(tags[0], 'en')
assert.equal(tags.length, tagFiles.filter((f) => f.endsWith('.json')).length)
const check = process.argv.includes('--check')
const rows = index(JSON.parse(await read('docs/notebook.json')))
const template = (await read('web/library/index.html')).replaceAll('\r\n', '\n')
const vocab = Object.fromEntries(
  await Promise.all(
    tags.map(async (tag) => [tag, JSON.parse(await read('web/library/words/' + tag + '.json'))]),
  ),
)
const en = vocab.en
assert.deepEqual(en.topics, topics)
assert.deepEqual(en.languages, origins)
assert.deepEqual(en.scopes, scopes)
assert.deepEqual(en.guides, Object.fromEntries(Object.entries(guides).map(([k, v]) => [k, v + ' guide'])))
assert.deepEqual(en.examples, Object.fromEntries(Object.entries(examples).map(([key, r]) => [key, r[0]])))
const chips = Object.fromEntries(
  tags.map((tag) => [tag, ['hit', 'slide', 'pad', 'pixels'].map((k) => vocab[tag].ui[k])]),
)
const safe = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const path = (tag) => (tag === 'en' ? './' : tag + '.html')
const absolute = (tag) => new URL('library/' + (tag === 'en' ? '' : path(tag)), site).href
const region = { ko: 'kr', ja: 'jp', 'zh-Hans': 'sc', 'zh-Hant': 'tc' }
const alternate = [...tags, 'x-default']
  .map(
    (tag) =>
      `<link rel="alternate" hreflang="${tag}" href="${absolute(tag === 'x-default' ? 'en' : tag)}" />`,
  )
  .join('\n    ')
const markers = (s) => (s.match(/\{[a-z]+\}/g) || []).sort()
const nameRules = Object.entries(region)
  .filter(([tag]) => tags.includes(tag))
  .map(
    ([
      tag,
      code,
    ]) => `@font-face{font-family:Label${code};src:url(../fonts/reed-${code}-labels.woff2);font-display:swap;unicode-range:U+2E80-FFFF}
option[lang="${tag}"]{font-family:I,Label${code},system-ui,sans-serif}`,
  )
  .join('\n')

for (const tag of tags) {
  const dict = vocab[tag]
  const english = tag === 'en'
  assert.deepEqual(Object.keys(dict), Object.keys(en))
  for (const [group, items] of Object.entries(dict)) {
    assert.deepEqual(Object.keys(items), Object.keys(en[group]))
    for (const [key, value] of Object.entries(items)) {
      const id = tag + '/' + group + '/' + key
      assert(value && value === value.trim() && !/[<>\uFFFD\u0000-\u001f]/.test(value), id)
      assert.deepEqual(markers(value), markers(en[group][key]), id)
    }
  }
  const tsv = 'text/' + tag + '.tsv'
  const pages = english ? null : readEdition(await read('docs/library/' + tsv), rows)
  const field = JSON.parse(await read('web/prompts/field/' + tag + '.json'))
  const checks = {}
  const titles = new Set(),
    tests = new Set()
  for (const r of rows) {
    const translated = pages?.get(r.id)
    const command = makePrompt(dict.ui, r, translated)
    if (english) assert.equal(command, prompt(r))
    else {
      assert(!titles.has(translated.title) && !tests.has(translated.test), tag + ' ' + r.id)
      assert(translated.test !== r.en, tag + ' ' + r.id)
      for (const data of [translated.title, translated.test]) {
        assert(data === data.trim() && !/^[=@+\-]|[\t\r\n\uFFFD]/.test(data), r.id)
      }
      titles.add(translated.title)
      tests.add(translated.test)
      assert(command.includes(translated.test))
    }
    assert(command.includes('references/' + r.guide + '.md') && command.includes(r.id))
    checks[r.guide] = english ? dict.guides[r.guide] : field.checks[r.guide][0]
    assert(checks[r.guide])
  }
  const { ui } = dict
  const slots = {
    ...Object.fromEntries(Object.entries(ui).map(([k, v]) => [k, safe(v)])),
    home: english ? '../' : '../index.' + tag + '.html',
    self: path(tag),
    heading: safe(ui.title)
      .replace('研究ノート', '研究<wbr>ノート')
      .replace('Feldnotizen', 'Feld&shy;notizen'),
    lang: tag,
    alternate,
    canonical: absolute(tag),
    options: tags
      .map(
        (t) =>
          `<option lang="${t}" value="${t}"${t === tag ? ' selected' : ''}>${safe(languages[t].name)}</option>`,
      )
      .join(''),
    fonts:
      nameRules +
      (region[tag]
        ? `\n@font-face{font-family:Notes;src:url(../fonts/reed-${region[tag]}-notes.woff2);font-display:swap;unicode-range:U+2E80-FFFF}`
        : ''),
    data: JSON.stringify({ ...dict, checks, chips })
      .replaceAll('<', '\\u003c')
      .replaceAll('>', '\\u003e'),
    original: english
      ? ''
      : `<details id="original"><summary>${safe(ui.original)}</summary><div lang="en"><strong></strong><p></p></div></details>`,
    technical: english ? '' : `<a id="technical" href="#">${safe(ui.technical)} ↗</a>`,
    downloadFile: english ? '../notebook.json' : tsv,
    downloadName: english ? 'realism-lab-notes.json' : 'realism-lab-notes-' + tag + '.tsv',
  }
  const output = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    assert(Object.hasOwn(slots, key), key)
    return slots[key]
  })
  assert(!output.includes('{{'))
  const target = 'docs/library/' + (english ? 'index.html' : path(tag))
  if (check) assert((await read(target)).replaceAll('\r\n', '\n') === output, 'Rebuild ' + target)
  else await writeFile(file(target), output)
  console.log(check ? 'Verified' : 'Wrote', target, rows.length)
}
