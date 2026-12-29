// Publish a complete, navigable page and one timed track per language.
// The script adds live switching. The HTML works independently of it.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const read = (file) => readFile(new URL(file, import.meta.url), 'utf8')
const git = 'https://github.com/dlcksghl159/realism-lab'
const page = (lang) => (lang === 'en' ? 'film.html' : 'film.' + lang + '.html')
const subtitles = (lang) => (lang === 'en' ? 'reedlight.vtt' : 'reedlight.' + lang + '.vtt')
const install = (lang) =>
  git + (lang === 'en' ? '' : '/blob/main/i18n/' + lang + '/README.md') + '#install'
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

function languageMenu(choices, current) {
  const links = Object.entries(choices).map(([k, item]) => {
    const state = k === current ? ' aria-current="page"' : ''
    return `<a lang="${k}" hreflang="${k}" href="${page(k)}"${state}>${escape(item.name)}</a>`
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

function render(source, choices, lang) {
  const alternate = Object.keys(choices).map(
    (k) => `<link rel="alternate" hreflang="${k}" href="${page(k)}" />`,
  )
  const words = choices[lang]
  const keys = {
    ...words,
    lang,
    initial: words.frame.replace('{n}', '651'),
  }
  function insert(key) {
    assert.ok(Object.hasOwn(keys, key) && keys[key], lang + '/' + key)
    return escape(keys[key])
  }
  const html = source
    .replace('<!-- alternate -->', () => alternate.join('\n    '))
    .replace('<!-- languages -->', () => languageMenu(choices, lang))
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
      assert.ok(typeof value === 'string' && value.trim() && value === value.trim(), lang + '/' + name)
      assert.equal(value.split('{n}').length, ['earlier', 'later', 'frame'].includes(name) ? 2 : 1, name)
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
    words[lang] = { ...entries, vtt: subtitles(lang), github: install(lang) }
  }
  for (const lang of languages) await output(page(lang), render(source, words, lang))
  return words
}
