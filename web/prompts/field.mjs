/** A reader can start with a symptom without reading the English playbook first. */
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { file, read, site } from './guide.mjs'

export const chapters = {
  start: ['polish direction genres build play diagnosis', 'prototype look'],
  space: ['space surface mirror environment pouring layers geometry temporal', 'surface water'],
  camera: ['clarity camera optics look pixels shutter', 'framing aimzoom'],
  interface: ['hud menus locale access controls selection visible', 'focus large'],
  motion: ['contact stride platforms animation miniatures clearance markers release', 'gait rails'],
  transfer: ['transfer keys linear skin morphs carrier', 'fold carriers'],
  feedback: ['impact strike feedback teaching levels variety', 'swing interrupt'],
  signals: ['detection hearing actors path economy inventory history stories', 'suspicion undo'],
  verify: ['playtest replay evidence findings scouting visits tools', 'cost history'],
}
const sections = Object.keys(chapters)
export const guides = Object.values(chapters).flatMap(([paths]) => paths.split(' '))
// Keep stable, language-neutral routes. For questions with several plausible
// causes, link to the chapter so the reader can choose a more specific check.
const landing = {
  prototype: 'polish',
  look: 'direction',
  screen: 'menus',
  tutorial: 'teaching',
  pair: 'clarity',
  speed: 'levels',
  snap: 'pixels',
  edge: 'guide-interface',
  stamp: 'clarity',
  tiles: 'pixels',
  attachment: 'animation',
  hint: 'clarity',
  first: 'teaching',
  target: 'selection',
  costs: 'selection',
  markers: 'markers',
  undo: 'history',
  rails: 'miniatures',
  controls: 'guide-interface',
  interrupt: 'guide-feedback',
  interaction: 'feedback',
  bindings: 'controls',
  deck: 'platforms',
  loop: 'play',
  framing: 'clarity',
  camera: 'camera',
  readability: 'hud',
  marker: 'clarity',
  glyph: 'hud',
  focus: 'menus',
  hinge: 'clearance',
  gait: 'stride',
  contact: 'space',
  surface: 'surface',
  budget: 'geometry',
  skyline: 'geometry',
  deadzone: 'guide-interface',
  aimzoom: 'look',
  delta: 'guide-camera',
  pinch: 'guide-camera',
  catchup: 'guide-camera',
  railaim: 'guide-interface',
  doorway: 'hearing',
  sync: 'contact',
  cue: 'markers',
  caption: 'access',
  doorloop: 'hearing',
  cutcue: 'markers',
  expose: 'shutter',
  pupil: 'optics',
  stroke: 'guide-transfer',
  spray: 'release',
  join: 'guide-camera',
  carriers: 'carrier',
  mirror: 'mirror',
  bounce: 'guide-space',
  water: 'environment',
  trees: 'temporal',
  history: 'temporal',
  cost: 'evidence',
  bell: 'hearing',
  eyes: 'detection',
  sight: 'detection',
  suspicion: 'actors',
  reset: 'replay',
  chase: 'path',
  wager: 'economy',
  shortage: 'inventory',
  practice: 'genres',
  tactic: 'menus',
  promise: 'stories',
  invite: 'history',
  switch: 'access',
  large: 'locale',
  paperink: 'hud',
  reader: 'access',
  quiet: 'guide-interface',
  words: 'feedback',
  seating: 'space',
  jet: 'pouring',
  fold: 'morphs',
  joints: 'keys',
  flare: 'guide-space',
  warmup: 'evidence',
  swing: 'impact',
  dodge: 'impact',
  double: 'strike',
  graze: 'transfer',
  many: 'evidence',
  parry: 'strike',
}
const routes = Object.fromEntries(
  Object.entries(landing).map(([id, target]) => {
    if (target.startsWith('guide-')) {
      assert(sections.includes(target.slice(6)), id)
      return [id, target]
    }
    assert(guides.includes(target), id)
    return [id, 'check-' + target]
  }),
)

const sources = (await readdir(file('web/prompts/field/'))).filter((key) => key.endsWith('.json'))

const root = 'skills/realism-lab/'
const library = root + 'references/'
const available = (await readdir(file(library)))
  .filter((name) => name.endsWith('.md'))
  .map((name) => name.slice(0, -3))
const workflow = await read(root + 'SKILL.md')
const linked = [...workflow.matchAll(/\]\(references\/([a-z0-9-]+)\.md/g)].map((hit) => hit[1])
assert.equal(guides.length, new Set(guides).size)
assert.deepEqual(new Set(guides), new Set(available), 'An installed guide lacks a route')
assert.deepEqual(new Set(guides), new Set(linked), 'Check which routes the skill uses')
const copy = async (tag) => JSON.parse(await read('web/prompts/field/' + tag + '.json'))
const english = await copy('en')

function verify(tag, data) {
  assert.deepEqual(Object.keys(data), Object.keys(english), tag)
  assert.deepEqual(Object.keys(data.sections), sections, tag)
  assert.deepEqual(Object.keys(data.checks), guides, tag)
  const labels = []
  for (const id of guides) {
    const [label, step] = data.checks[id]
    assert.equal(data.checks[id].length, 2, tag + '/' + id)
    assert.ok(step.length >= 14, tag + '/' + id)
    if (tag !== 'en') assert.notEqual(step, english.checks[id][1], tag + '/' + id)
    labels.push(label)
  }
  assert.equal(new Set(labels).size, guides.length, tag)
  const { sections: titles, checks, ...texts } = data
  for (const line of [
    ...Object.values(texts),
    ...Object.values(titles),
    ...Object.values(checks).flat(),
  ]) {
    assert(
      typeof line === 'string' &&
        line &&
        line.trim() === line &&
        line.normalize('NFC') === line &&
        !/[\u0000-\u001f\uFFFD[\]<>|`]/u.test(line),
      tag + '/' + line,
    )
  }
}
const link = (label, path) => '[' + label + '](' + path + ')'
export async function fieldGuide({ tag, ui, issues, languages }) {
  assert.deepEqual(
    Object.keys(landing),
    issues.map((issue) => issue.id),
  )
  assert.deepEqual(new Set(sources), new Set(Object.keys(languages).map((lang) => lang + '.json')))
  const data = await copy(tag)
  verify(tag, data)
  const home = tag === 'en' ? '../../README.md' : 'README.md'
  const suffix = tag === 'en' ? '' : '.' + tag
  const demo = site + 'reed/transfer' + suffix + '.html#clock/81'
  const top = Object.entries(languages).map(([lang, { name }]) =>
    tag === lang ? '**' + name + '**' : link(name, '../' + lang + '/GUIDE.md'),
  )
  const nav = sections.map((id) => link(data.sections[id], '#guide-' + id))
  const doc = [
    top.join(' · '),
    '# ' + data.title,
    [
      link(ui.install, home + '#install'),
      link(ui.title, 'PROMPTS.md'),
      link(ui.find, site + 'prompts/' + (tag === 'en' ? '' : tag + '.html')),
      link('Realism Lab', home),
    ].join(' · '),
    data.lead,
    link('!' + link(data.alt, '../../docs/reed/stills/flight-clock.webp'), demo),
    data.observe + ' ' + link('**' + data.compare + '**', demo),
    '<a id="contents"></a>',
    '## ' + ui.index,
    nav.join(' · '),
    data.read + ' ' + link('SKILL.md', '../../' + root + 'SKILL.md'),
  ]
  for (const id of sections) {
    const [paths, samples] = chapters[id]
    doc.push('<a id="guide-' + id + '"></a>', '## ' + data.sections[id])
    for (const ref of paths.split(' ')) {
      const [title, step] = data.checks[ref]
      doc.push(
        '- <a id="check-' +
          ref +
          '"></a>**' +
          link(title, '../../' + library + ref + '.md') +
          '**<br>\n  ' +
          step,
      )
    }
    const more = samples.split(' ').map((key) => {
      const issue = issues.find((entry) => entry.id === key)
      assert(issue, key)
      return link(issue.n + ' ' + issue.label, 'PROMPTS.md#q-' + issue.id)
    })
    doc.push(
      '**' +
        data.examples +
        '** · ' +
        more.join(' · ') +
        ' · ' +
        link('↑ ' + ui.index, '#contents'),
    )
  }
  doc.push('---', data.result, data.limit)
  return { name: data.link, data, routes, content: doc.join('\n\n') + '\n' }
}
