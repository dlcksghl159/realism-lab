/** Materialize the 54 assignments and check the frozen guide. Runs no solver. */
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dispatch, families } from './order.mjs'
import { here, read, sha, gameFor, lf } from './common.mjs'

const commit = 'd2cc806b2f36243fe01ea077ad1abebe3cc25cd7'
const expected = '2ebd22fcf75ced3e725bad7668ffa5179a94b437'
const git = (args, input) =>
  execFileSync('git', args, {
    cwd: fileURLToPath(here('../..')),
    input,
    maxBuffer: 32 * 1024 * 1024,
  })
const slash = (p) => p.split(sep).join('/')

function guideFiles() {
  assert.equal(
    git(['rev-parse', commit + ':skills/realism-lab'])
      .toString()
      .trim(),
    expected,
  )
  const files = git(['ls-tree', '-rz', expected])
    .toString('utf8')
    .split('\0')
    .filter(Boolean)
    .map((line) => {
      const match = /^100(?:644|755) blob ([0-9a-f]{40})\t([a-zA-Z0-9_./-]+)$/.exec(line)
      assert(match && !match[2].includes('..') && !match[2].startsWith('/'))
      return { id: match[1], path: 'guide/' + match[2] }
    })
  assert.equal(files.length, 230)
  const data = git(['cat-file', '--batch'], files.map((f) => f.id + '\n').join(''))
  let pos = 0
  const entries = files.map((f) => {
    const eol = data.indexOf(10, pos)
    assert(eol >= pos)
    const [id, kind, count] = data.toString('utf8', pos, eol).split(' ')
    assert.equal(id, f.id)
    assert.equal(kind, 'blob')
    const body = data.subarray(eol + 1, eol + 1 + Number(count))
    pos = eol + body.length + 2
    assert.equal(data[pos - 1], 10)
    return [f.path, body]
  })
  assert.equal(data.length, pos)
  return entries
}

function prompt(root, { item, condition }) {
  const wd = slash(join(root, 'work', item))
  const access = {
    Project: 'Use the project alone without a guide or skill.',
    Note: 'Also read ' + slash(join(root, 'note.md')) + ' and use that read-only note.',
    Skill:
      'Also read ' +
      slash(join(root, 'guide/SKILL.md')) +
      ' and use relevant material in that read-only skill folder.',
  }[condition]
  return (
    'Review a game report in a user-requested parallel study. Work offline in ' +
    wd +
    ' (set workdir per command, Windows PowerShell, UTF-8, Node 22). Read request.md and the project. ' +
    access +
    ' Edit only game.js if needed. Use local Playwright through open.mjs. Scratch checks and captures inside your folder are OK. No internet, Git, installs, other assistants, skills or files beyond this scope. Your game.js is for public release under MIT. Omit private details. Return change, keep or uncertain, a brief observation, checks run and relative paths of any guide material consulted. I handle user communication.'
  )
}

assert(process.argv.length === 3 || (process.argv.length === 4 && process.argv[3] === '--check'))
const verify = process.argv[3] === '--check'
const root = resolve(process.argv[2])
assert.equal(existsSync(root), verify, verify ? 'folder missing' : 'use an absent folder')
const out = new Map(guideFiles())
out.set('note.md', read('note.md'))
for (const line of read('files.tsv').trimEnd().split('\n').slice(1)) {
  const [path, digest] = line.split('\t')
  assert.equal(sha(read(path)), digest, path)
}
const builds = new Set(read('builds.tsv').trimEnd().split('\n').slice(1))
for (const family of families) {
  const { html, scripts } = await gameFor(family)
  for (const task of dispatch.filter((r) => r.family === family)) {
    const stem = 'work/' + task.item + '/'
    const script = scripts[task.version]
    assert(builds.has([family, task.version, sha(script)].join('\t')))
    out.set(stem + 'game.js', script)
    out.set(stem + 'index.html', html)
    out.set(stem + 'request.md', read(family + '/request.md'))
    out.set(stem + 'open.mjs', read('open.mjs'))
    out.set('prompts/' + task.item + '.txt', prompt(root, task))
  }
}
assert.equal(out.size, 501)
let changed = 0
for (const [name, body] of out) {
  const path = join(root, name)
  if (!verify) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, body, { flag: 'wx' })
  }
  const bytes = readFileSync(path)
  if (verify && name.endsWith('/game.js')) {
    if (lf(bytes.toString('utf8')) !== body) changed++
  } else assert(bytes.equals(Buffer.from(body)), name)
}
const guide = join(root, 'guide')
for (const path of readdirSync(guide, { recursive: true, withFileTypes: true })) {
  if (path.isDirectory()) continue
  const full = join(path.parentPath, path.name)
  assert(path.isFile() && out.has('guide/' + slash(full.slice(guide.length + 1))))
}
console.log('Verified', out.size, 'files. Guide', expected, 'Edited scripts', changed)
