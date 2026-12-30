/** Build the homepage in each edition from one inventory, nine catalogs and the shared prompts. */
import assert from 'node:assert/strict'
import { writeFile, readdir } from 'node:fs/promises'
import { edition, file, git, htmlName, languages, read, site } from './prompts/guide.mjs'
import { lessons } from '../docs/lessons.js'
import { guides } from './prompts/field.mjs'

const codes = { ko: 'kr', ja: 'jp', 'zh-Hans': 'sc', 'zh-Hant': 'tc' }
// Native names need only a few glyphs even if no CJK fonts are installed.
const names = Object.entries(codes)
  .map(
    ([tag, region]) =>
      `@font-face{font-family:Name${region};src:url(fonts/reed-${region}-labels.woff2) format("woff2");font-display:swap;unicode-range:U+2E80-FFFF}
  .choices a[lang="${tag}"],option[lang="${tag}"]{font-family:I,Name${region},system-ui,sans-serif}`,
  )
  .join('\n')
const localFaces = (tag) => {
  const code = codes[tag]
  return code
    ? ['Home', 'Mast']
        .map(
          (f, i) =>
            '@font-face{font-family:' +
            f +
            ';src:url(fonts/reed-' +
            code +
            '-' +
            f.toLowerCase() +
            '.woff2) format("woff2");font-weight:' +
            (i ? 500 : 400) +
            ';font-display:swap;unicode-range:U+2E80-FFFF}',
        )
        .join('\n')
    : ''
}
const check = process.argv.includes('--check')
const tags = Object.keys(languages)
const library = await readdir(file('web/library/words/'))
const tagsToBuild = process.argv.slice(2).filter((arg) => arg !== '--check')
const template = (await read('web/home/index.html')).replaceAll('\r\n', '\n')
const directory = JSON.parse(await read('web/prompts/directory.json'))
const words = async (tag) => JSON.parse(await read('web/home/words/' + tag + '.json'))
const english = await words('en')
const cropStudy = JSON.parse(await read('web/home/cover.json'))
const references = git + '/tree/main/skills/realism-lab/references'
const home = (lang) => (lang === 'en' ? './' : 'index.' + lang + '.html')
const absolute = (lang) => new URL(home(lang), site).href
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const inline = (object) =>
  JSON.stringify(object).replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026')
const alternates = [...tags, 'x-default']
  .map(
    (lang) =>
      '<link rel="alternate" hreflang="' +
      lang +
      '" href="' +
      absolute(lang === 'x-default' ? 'en' : lang) +
      '" />',
  )
  .join('\n    ')

function validate(tag, copy) {
  assert.deepEqual(Object.keys(copy), Object.keys(english), tag)
  for (const group in english) {
    assert.deepEqual(Object.keys(copy[group]), Object.keys(english[group]), tag + '/' + group)
    for (const [key, text] of Object.entries(copy[group])) {
      assert.equal(typeof text, 'string')
      assert(text.trim() === text && (text || key === 'middle'), group + '/' + key)
      assert(!/[\u0000-\u001f\ufffd<>{}]/u.test(text), tag + '/' + key)
    }
  }
}

function chooser({ tag, ui }) {
  const choices = tags.map((key) => {
    const current = key === tag ? ' aria-current="page"' : ''
    const link = 'href="' + home(key) + '" lang="' + key + '" hreflang="' + key + '"'
    return '<a ' + link + current + '>' + escape(languages[key].name) + '</a>'
  })
  return [
    '<details class="locale">',
    '  <summary aria-label="' + escape(ui.language + ' · ' + languages[tag].name) + '">',
    '    <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/></svg>',
    '    <span lang="' + tag + '">' + escape(languages[tag].short) + '</span>',
    '  </summary>',
    '  <div class="choices">',
    ...choices.map((a) => '    ' + a),
    '  </div>',
    '</details>',
  ].join('\n        ')
}

// The translator can move a link or a command along with the sentence.
function paragraph(text, urls, expected) {
  const found = []
  const codes = { skill: '$realism-lab', folder: '~/.agents/skills/' }
  const value = escape(text).replace(/\[([a-z]+)(?:\|([^\[\]]+))?\]/g, (_, key, title) => {
    found.push(key)
    if (Object.hasOwn(codes, key)) {
      assert(!title)
      return '<code>' + codes[key] + '</code>'
    }
    assert(Object.hasOwn(urls, key) && title, key)
    return '<a href="' + escape(urls[key]) + '">' + title + '</a>'
  })
  assert.deepEqual(found.sort(), expected.split(' ').sort(), text)
  assert(!/[\[\]]/.test(value), text)
  return value
}

async function render(tag) {
  const book = await edition(tag)
  const { issues, groups, ui } = book
  const copy = await words(tag)
  assert(copy.get.overview.includes('{guides}'))
  copy.get.overview = copy.get.overview.replace('{guides}', String(guides.length))
  validate(tag, copy)
  const defaults = tag === 'en'
  const ending = defaults ? '' : '.' + tag
  const snippets = {}
  if (!defaults) {
    const tests = JSON.parse(await read('web/home/methods/' + tag + '.json'))
    assert.deepEqual(Object.keys(tests), Object.keys(lessons))
    assert.equal(new Set(Object.values(tests)).size, issues.length)
    for (const issue of issues) {
      const { id, topic, label, command, action, destination } = issue
      assert(tests[id]?.length > 14 && !/[<>\uFFFD]/.test(tests[id]), id)
      const target = destination.replace(/^\.\.\//, '')
      const local = target.includes(ending + '.html')
      snippets[id] = [
        topic,
        label,
        tests[id],
        command.slice('$realism-lab '.length),
        target,
        action + (local ? '' : ' · EN'),
      ]
    }
  }
  const [chapter, question, answer, prompt, lessonHref, more] = (defaults ? lessons : snippets).controls
  const urls = {
    references,
    guide: defaults ? 'guide/' : 'guide/#' + tag,
    hud: defaults ? 'hud/' : 'hud/#' + tag,
    stick: defaults ? 'look/' : 'look/#' + tag,
    frames: 'frame/',
    zip: git + '/releases/latest/download/realism-lab.zip',
  }
  const topicButtons = Object.entries(groups)
    .map(
      ([group, name]) =>
        '<button data-topic="' +
        group +
        '" aria-pressed="' +
        (group === 'play') +
        '" aria-controls="symptoms">' +
        escape(name) +
        '</button>',
    )
    .join('\n              ')
  const pageButtons = issues
    .map(({ id, group, label, image }) => {
      const [, still, original] = directory[id]
      const hidden = group === 'play' ? '' : ' hidden'
      return [
        '<button data-page="' +
          id +
          '" data-group="' +
          group +
          '" data-still="' +
          still +
          '" data-image="' +
          escape(image) +
          '"',
        ' aria-pressed="' + (id === 'controls') + '" aria-controls="recipe"' + hidden + '>',
        escape(defaults ? original : label),
        '<svg aria-hidden="true"><use href="#next" /></svg></button>',
      ].join('')
    })
    .join('\n              ')
  const slots = {
    regional: '<style>' + names + localFaces(tag) + '</style>',
    zoomLab: escape(cropStudy[tag].link),
    alternates,
    lang: tag,
    name: escape(languages[tag].name),
    url: absolute(tag),
    languages: chooser(book),
    repo: book.install.split('#')[0],
    library: !defaults && library.includes(tag + '.json') ? 'library/' + tag + '.html' : 'library/',
    written: defaults ? references : git + '/blob/main/i18n/' + tag + '/GUIDE.md',
    play: defaults ? 'reed/' : 'reed/index' + ending + '.html',
    film: 'reed/film' + ending + '.html',
    vtt: 'reed/reedlight' + ending + '.vtt',
    prompts: defaults ? 'prompts/' : 'prompts/' + htmlName(tag),
    lessonData:
      '<script type="application/json" id="localized">' +
      inline(defaults ? lessons : snippets) +
      '</script>',
    states: inline({
      ...copy.status,
      copy: ui.copy,
      copied: ui.copied,
      manual: ui.manual,
      install: copy.get.copy,
    }),
    chapter: escape(chapter),
    question: escape(question),
    answer: escape(answer),
    prompt: '$realism-lab ' + escape(prompt),
    copy: escape(ui.copy),
    lessonHref: escape(lessonHref),
    more: escape(more),
    topicButtons,
    pageButtons,
    overview: paragraph(copy.get.overview, urls, 'guide references hud stick frames'),
    manual: paragraph(copy.get.manual, urls, 'skill folder zip'),
  }
  const html = template.replace(/\{\{([\w.]+)\}\}/g, (_, name) => {
    if (Object.hasOwn(slots, name)) return slots[name]
    const [group, key] = name.split('.')
    assert(Object.hasOwn(copy, group) && Object.hasOwn(copy[group], key), name)
    const text = escape(copy[group][key])
    if (name === 'hero.middle' && text && !/^(?:ko|ja|zh)/.test(tag)) return text + ' '
    return text
  })
  assert(!html.includes('{{') && !html.includes('undefined'))
  return html
}

for (const tag of tagsToBuild.length ? tagsToBuild : tags) {
  assert(tags.includes(tag), 'Unknown edition ' + tag)
  const html = await render(tag)
  const path = 'docs/index' + (tag === 'en' ? '' : '.' + tag) + '.html'
  if (check) assert((await read(path)).replaceAll('\r\n', '\n') === html, 'Rebuild ' + path)
  else await writeFile(file(path), html)
  console.log(check ? 'Verified' : 'Wrote', path, Buffer.byteLength(html))
}
