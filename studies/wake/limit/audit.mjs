// Offline CPU replay against the current Wake runtime. This entry point only reads files.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { drive, settings, pilot, closer } from './paths.mjs'
import { panel, detail, ladder, schedules, snapshot } from './study.mjs'
import { verifyTurns } from './turns.mjs'
import { grid } from './grid.mjs'
import { oneMass } from './control.mjs'
import { displayStudy } from './display.mjs'

export function columns(records, common, extras) {
  const tables = {
    panel: [],
    scores: [],
    ladder: [],
    inputs: [],
    common,
    pilot: [],
    pose: [],
    control: extras.oneMass,
    recheck: [],
    turns: [],
    deep: [],
  }
  for (const record of records) {
    const { key, s, angle: cross, hz, panel, scores, ladder, schedules, pilot } = record
    const id = { s, cross, hz }
    tables.panel.push({ ...id, ...panel })
    for (const [target, values] of Object.entries(scores))
      tables.scores.push({ ...id, target, ...values })
    if (ladder) tables.ladder.push(...ladder.map((row) => ({ ...id, ...row })))
    if (schedules) tables.inputs.push(...schedules.map((row) => ({ ...id, ...row })))
    if (pilot) {
      tables.pilot = pilot
      tables.pose = record.pose
    }
    if (extras[key]) {
      const { check, turns, deep } = extras[key]
      tables.recheck.push({ ...id, ...check })
      tables.turns.push(...turns.map((row) => ({ ...id, ...row })))
      tables.deep.push(...deep.map((row) => ({ ...id, ...row })))
    }
  }
  return tables
}

function dataPanel() {
  const book = schedules(),
    records = [],
    extras = { oneMass: oneMass() }
  for (const spec of settings()) {
    const f = drive(spec)
    const run = panel(f)
    const record = { ...spec, panel: run.panel, scores: run.scores }
    if (closer.has(f.key)) {
      record.ladder = ladder(f, run)
      record.schedules = book.inspect(f, run)
    }
    if (f.key === pilot) {
      record.pilot = detail(f, run)
      record.pose = snapshot(run, record.pilot)
    }
    if (run.flips.length || ['65-0-30', '90-60-90'].includes(f.key))
      extras[f.key] = verifyTurns(f, run, record.ladder)
    records.push(record)
  }
  return columns(records, book.pairs(), extras)
}

export function data(mode) {
  if (mode === '--grid') return grid()
  if (mode === '--display') return { display: displayStudy() }
  if (mode === '--pilot') {
    const f = drive([...settings()].find((s) => s.key === pilot))
    const run = panel(f)
    const rows = detail(f, run)
    return { pilot: rows, pose: snapshot(run, rows), control: oneMass() }
  }
  assert(mode === '--panel' || mode === '--all')
  const tables = dataPanel()
  tables.display = displayStudy()
  if (mode === '--all') Object.assign(tables, grid())
  return tables
}

function cell(key, value) {
  if (typeof value === 'string') return value
  assert(Number.isFinite(value), 'Nonfinite field ' + key)
  if (Number.isInteger(value)) return String(value)
  const digits = /^pin_[xyz]$/.test(key)
    ? 16
    : /^[ABRT]_[xyz]$/.test(key)
      ? 12
      : ['start', 'end'].includes(key)
        ? 10
        : 8
  return String(Number(value.toFixed(digits)))
}

export function tsv(rows) {
  const keys = Object.keys(rows[0])
  const lines = [keys.join('\t')]
  for (const row of rows) {
    assert.deepEqual(Object.keys(row), keys)
    lines.push(keys.map((key) => cell(key, row[key])).join('\t'))
  }
  return lines.join('\n') + '\n'
}

function verify(name, rows) {
  const original = readFileSync(new URL('./' + name + '.tsv', import.meta.url), 'utf8')
    .trimEnd()
    .split(/\r?\n/)
  const fresh = tsv(rows).trimEnd().split('\n')
  const keys = fresh[0].split('\t')
  assert.equal(original.length, fresh.length, name)
  assert.equal(original[0], fresh[0], name)
  for (let i = 1; i < fresh.length; i++) {
    const was = original[i].split('\t'),
      actual = fresh[i].split('\t')
    assert.equal(was.length, actual.length, name)
    for (let j = 0; j < keys.length; j++) {
      if (actual[j] === was[j]) continue
      const key = keys[j]
      let tolerance = 1e-5
      if (/^pin_[xyz]$/.test(key)) tolerance = 1e-11
      if (/^[ABRT]_[xyz]$/.test(key) || ['start', 'end'].includes(key)) tolerance = 1e-8
      assert(
        was[j] !== '' && Math.abs(Number(was[j]) - Number(actual[j])) <= tolerance,
        name + ' row ' + i + ' ' + key + ' changed from ' + was[j] + ' to ' + actual[j],
      )
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const mode = process.argv[2] ?? '--all'
  if (
    process.argv.length > 3 ||
    !['--pilot', '--panel', '--grid', '--display', '--all'].includes(mode)
  )
    throw Error('Choose --pilot, --panel, --grid, --display or --all')
  const tables = data(mode)
  for (const [name, rows] of Object.entries(tables)) {
    verify(name, rows)
    console.log(name, rows.length)
  }
  console.log('Wake motion comparison verified.')
}
