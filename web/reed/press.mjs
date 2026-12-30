// Publish a complete, navigable page and one timed track per language.
// The script adds live switching. The HTML works independently of it.
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
const read = (file) => readFile(new URL(file, import.meta.url), 'utf8')
const git = 'https://github.com/dlcksghl159/realism-lab'
const page = (lang) => (lang === 'en' ? 'film.html' : 'film.' + lang + '.html')
const camera = (lang) => (lang === 'en' ? './' : 'index.' + lang + '.html')
const subtitles = (lang) => (lang === 'en' ? 'reedlight.vtt' : 'reedlight.' + lang + '.vtt')
const install = (lang) =>
  git + (lang === 'en' ? '' : '/blob/main/i18n/' + lang + '/README.md') + '#install'
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

function languageMenu(choices, current, route) {
  const links = Object.entries(choices).map(([k, item]) => {
    const state = k === current ? ' aria-current="page"' : ''
    return `<a lang="${k}" hreflang="${k}" href="${route(k)}"${state}>${escape(item.name)}</a>`
  })
  return `<details id="languages">
        <summary data-label="language" aria-label="{{language}}">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20"/>
          </svg>
          {{:short}}
        </summary>
        <div>${links.join('\n          ')}</div>
      </details>`
}

function render(source, choices, lang, route = page) {
  const alternate = Object.keys(choices).map(
    (k) => `<link rel="alternate" hreflang="${k}" href="${route(k)}" />`,
  )
  const words = choices[lang]
  const keys = {
    ...words,
    lang,
    initial: words.frame?.replace('{n}', '651'),
  }
  function insert(key) {
    assert.ok(Object.hasOwn(keys, key) && keys[key], lang + '/' + key)
    return escape(keys[key])
  }
  const html = source
    .replace('<!-- alternate -->', () => alternate.join('\n    '))
    .replace('<!-- languages -->', () => languageMenu(choices, lang, route))
    .replace(/\[\[(\w+)\]\]|\{\{(:?)(\w+)\}\}/g, (_, meta, mark, term) => {
      const value = insert(meta || term)
      return mark ? `<span data-word="${term}">${value}</span>` : value
    })
  assert.doesNotMatch(html, /\[\[|\{\{|\{n\}/)
  return html
}

export async function printFilm(output) {
  const languages = Object.keys(JSON.parse(await read('editions.json')))
  const timings = await read('reedlight.vtt')
  const lines = timings.match(/^\[.+\]$/gm)
  assert.equal(lines.length, 10)
  const source = await read('film.html')
  const words = {}
  let keys
  for (const lang of languages) {
    assert.equal(Intl.getCanonicalLocales(lang)[0], lang)
    const { sounds, ...entries } = JSON.parse(await read('words/' + lang + '.json'))
    keys ??= Object.keys(entries).sort()
    assert.deepEqual(Object.keys(entries).sort(), keys, lang)
    for (const [name, value] of Object.entries(entries)) {
      assert.ok(
        typeof value === 'string' && value.trim() && value === value.trim(),
        lang + '/' + name,
      )
      assert.equal(
        value.split('{n}').length,
        ['earlier', 'later', 'frame'].includes(name) ? 2 : 1,
        name,
      )
    }
    let text = timings
    if (lang !== 'en') {
      assert.equal(sounds.length, lines.length)
      let index = 0
      text = timings.replace(/^\[.+\]$/gm, () => {
        const cue = sounds[index++]
        assert.ok(cue && !/[\r\n\[\]<>]/.test(cue))
        return '[' + cue + ']'
      })
    }
    await output(subtitles(lang), text)
    words[lang] = {
      ...entries,
      gamePath: camera(lang),
      vtt: subtitles(lang),
      github: install(lang),
      studio: studio(lang),
    }
  }
  for (const lang of languages) await output(page(lang), render(source, words, lang))
  return words
}
const studio = (lang) => (lang === 'en' ? 'model.html' : 'model.' + lang + '.html')
const keys = ['onBranch', 'iris', 'leap', 'crossing', 'contact']

function poses() {
  return keys
    .map(
      (name, i) => `<a data-pose="${i}" href="stills/view-${i}.webp">
        <img src="stills/card-${i}.webp" width="384" height="240" alt="">
        <span><small aria-hidden="true">0${i + 1}</small>{{:${name}}}</span>
      </a>`,
    )
    .join('\n')
}

export async function printModel(output, words) {
  const data = JSON.parse(await read('words/view.json'))
  const imports = await takes()
  const entries = {}
  assert.deepEqual(Object.keys(data), Object.keys(words))
  const source = (await read('model.html')).replace('<!-- poses -->', poses())
  for (const [lang, v] of Object.entries(data)) {
    assert.deepEqual(Object.keys(v).sort(), Object.keys(data.en).sort(), lang)
    for (const [k, s] of Object.entries(v)) {
      assert.ok(typeof s === 'string' && s && s === s.trim(), lang + '/' + k)
      assert.ok(source.includes(k) || active.has(k), lang + '/' + k)
    }
    const { name, short, language, film, play, github, install, model } = words[lang]
    assert.equal(v.model, model)
    const bytes = Intl.NumberFormat(lang).format(16.3) + (lang === 'fr' ? ' Mo' : ' MB')
    entries[lang] = {
      ...v,
      name,
      short,
      language,
      film,
      play,
      install,
      github,
      bytes,
      gamePath: camera(lang),
      watch: page(lang),
      numbered: words[lang].frame,
      importTest: transfer(lang),
      importName: imports[lang].link,
    }
  }
  for (const lang of Object.keys(words)) {
    await output(studio(lang), render(source, entries, lang, studio))
  }
  return entries
}

const active = new Set([
  'pause',
  'replay',
  'shrink',
  'fallback',
  'alt1',
  'alt2',
  'alt3',
  'alt4',
  'embed',
])

const transfer = (lang) => (lang === 'en' ? 'transfer.html' : 'transfer.' + lang + '.html')
const takes = () => read('words/transfer.json').then(JSON.parse)
export async function printTransfer(output, words, view) {
  const data = await takes()
  assert.deepEqual(Object.keys(data), Object.keys(words))
  const source = await read('transfer.html')
  const desk = JSON.parse(await read('words/desk.json'))
  assert.deepEqual(Object.keys(desk), Object.keys(words))
  const choices = {}
  for (const [lang, v] of Object.entries(data)) {
    assert.deepEqual(Object.keys(v).sort(), Object.keys(data.en).sort(), lang)
    for (const [k, s] of Object.entries(v)) {
      assert.ok(typeof s === 'string' && s && s === s.trim(), lang + '/' + k)
      assert.ok(source.includes(k) || k === 'link', lang + '/' + k)
    }
    const { run, pause } = view[lang]
    const { zip } = desk[lang]
    const track = lang === 'ko' ? 'ko' : 'en'
    const duration = Intl.NumberFormat(lang, {
      style: 'unit',
      unit: 'second',
      unitDisplay: 'short',
    }).format(14)
    choices[lang] = {
      ...words[lang],
      run,
      pause,
      ...v,
      watch: page(lang),
      zip,
      size: Intl.NumberFormat(lang).format(12.3) + (lang === 'fr' ? ' Mo' : ' MB'),
      tour: track === 'ko' ? 'desk.ko.mp4' : 'desk.mp4',
      track,
      length: duration + (track === lang ? '' : ' · EN'),
    }
  }
  for (const lang of Object.keys(words))
    await output(transfer(lang), render(source, choices, lang, transfer))
}
// Both the direct link and the live menu use the same entry. Keep key tokens
// separate from sentence order. A translation can move a key next to its verb.
const tokens = (s) => s.match(/\{[a-z]+\}|\[[^\]]+\]/gi)?.sort() ?? []
export async function printCamera(output, words, icons) {
  const tags = Object.keys(words)
  const files = (await readdir(new URL('field/', import.meta.url))).filter((f) =>
    f.endsWith('.json'),
  )
  assert.deepEqual(new Set(files), new Set(tags.map((tag) => tag + '.json')))
  const choices = {}
  const source = (await read('index.html')).replace('<!-- icons -->', () => icons)
  const english = JSON.parse(await read('field/en.json'))
  for (const lang of tags) {
    const data = JSON.parse(await read('field/' + lang + '.json'))
    assert.deepEqual(Object.keys(data), Object.keys(english), lang)
    for (const [key, value] of Object.entries(data)) {
      const id = lang + '/' + key
      assert(
        typeof value === 'string' &&
          value &&
          value.trim() === value &&
          value.normalize('NFC') === value,
        id,
      )
      assert(!/[\u0000-\u001F<>\uFFFD]/u.test(value), id)
      assert.deepEqual(tokens(value), tokens(english[key]), id)
      assert.doesNotMatch(value.replace(/\{[a-z]+\}|\[[^\]]+\]/gi, ''), /[{}\[\]]/, id)
    }
    const { language, name, short } = words[lang]
    const seconds = Intl.NumberFormat(lang, {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(0.1)
    choices[lang] = {
      ...data,
      language,
      name,
      short,
      lang,
      filmPath: page(lang),
      first: data.note.replace('{n}', '01'),
      startTime: data.unitTime.replace('{n}', seconds),
      startLens: data.unitLens.replace('{n}', '235'),
    }
  }
  for (const lang of tags) {
    const menu = tags
      .map((tag) => {
        const selected = tag === lang ? ' aria-current="page"' : ''
        return (
          '<a lang="' +
          tag +
          '" hreflang="' +
          tag +
          '" href="' +
          camera(tag) +
          '"' +
          selected +
          '>' +
          escape(choices[tag].name) +
          '</a>'
        )
      })
      .join('\n          ')
    const html = render(
      source.replaceAll('<!-- locales -->', () => menu),
      choices,
      lang,
      camera,
    ).replace(
      /(<dd data-keys="\w+">)([^<]+)(<\/dd>)/g,
      (_, a, body, b) =>
        a +
        body.replace(
          /\[([^\]]+)\]/g,
          (_hit, token) =>
            '<kbd>' + (token === 'Space' ? escape(choices[lang].space) : token) + '</kbd>',
        ) +
        b,
    )
    assert.doesNotMatch(html, /\{(?:count|title|settings)\}|<!-- locales -->|undefined/)
    await output(lang === 'en' ? 'index.html' : camera(lang), html)
  }
  return choices
}
