// Replay the same 90 timing windows with the first and the published text.
// Project-specific exploration. The limits are editing choices, not standards.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { readingWindows } from '../../../skills/realism-lab/scripts/reading.mjs'
const source = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const first = JSON.parse(source('longer.json'))
const speeds = [1, 1.25, 1.5]
const stamp = (s) => {
  const [hours, minutes, seconds] = s.split(':').map(Number)
  return Math.round(((hours * 60 + minutes) * 60 + seconds) * 1000)
}
const rows = [
  'locale,cue,startMs,endMs,unitsPerSec,oldUnits,newUnits,oldSlackMs,newSlackMs,fast125Ms,fast150Ms',
]
const summary = Object.fromEntries(['draft', 'normal', 'fast', 'faster'].map((k) => [k, 0]))
let common = null
for (const [locale, edits] of Object.entries(first)) {
  const track = source('../../../docs/reed/reedlight' + (locale === 'en' ? '' : '.' + locale) + '.vtt')
  const parts = track.trim().split(/\r?\n\r?\n/)
  assert.equal(parts.shift(), 'WEBVTT')
  assert.equal(parts.length, 10)
  const entries = parts.map((p, i) => {
    const [window, text, ...rest] = p.split(/\r?\n/)
    assert.equal(rest.length, 0)
    assert.match(text, /^\[.+\]$/)
    const [startMs, endMs] = window.split(' --> ').map(stamp)
    return { id: String(i + 1), startMs, endMs, text }
  })
  const offsets = entries.map(({ startMs, endMs }) => [startMs, endMs])
  common ??= offsets
  assert.deepEqual(offsets, common)
  const original = entries.map((r) => (edits[r.id] ? { ...r, text: '[' + edits[r.id] + ']' } : r))
  const perSecond = locale === 'ko' ? 10 : locale === 'ja' || locale.startsWith('zh') ? 9 : 17
  const passes = [
    readingWindows(original, { locale, perSecond }),
    ...speeds.map((speed) => readingWindows(entries, { locale, perSecond, speed })),
  ]
  const [draft, normal, fast, faster] = passes
  const count = passes.map((p) => p.rows.filter((r) => r.tight).length)
  const worst = passes.map((p) => Math.max(...p.rows.map((r) => r.rate)).toFixed(2))
  console.log(locale, count.join('  '), 'worst', worst.join('  '))
  Object.keys(summary).forEach((k, i) => {
    summary[k] += count[i]
  })
  for (const [i, r] of draft.rows.entries()) {
    if (edits[r.id]) assert.notEqual(original[i].text, entries[i].text)
    rows.push(
      [
        locale,
        r.id,
        r.startMs,
        r.endMs,
        perSecond,
        r.units,
        normal.rows[i].units,
        r.slackMs.toFixed(3),
        normal.rows[i].slackMs.toFixed(3),
        fast.rows[i].slackMs.toFixed(3),
        faster.rows[i].slackMs.toFixed(3),
      ].join(','),
    )
  }
}
console.log('Negative slack', summary)
const table = rows.join('\n') + '\n'
if (process.argv.includes('--write')) writeFileSync(new URL('reading.csv', import.meta.url), table)
else assert.equal(source('reading.csv').replaceAll('\r\n', '\n'), table)
