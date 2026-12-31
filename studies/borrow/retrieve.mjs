/**
 * Materialize the pinned inputs with material.py first.
 * Build the common catalog once per request. Select raw sections before redaction.
 */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createHash, randomInt, randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const here = (name) => new URL(name, import.meta.url)
const rel = (name) => here('../../.local/borrow/' + name)
const cached = (name) => rel('lookup/' + name)
const txt = (f) => readFileSync(f, 'utf8').replaceAll('\r\n', '\n')
const string = (v) => JSON.stringify(v, null, 2) + '\n'
function table(url) {
  const [hdr, ...rest] = txt(url)
    .trimEnd()
    .split('\n')
    .map((row) => row.split('\t'))
  return rest.map((v) => {
    assert.equal(v.length, hdr.length)
    return Object.fromEntries(hdr.map((s, i) => [s, v[i]]))
  })
}
function give(url, data, record) {
  if (record && !existsSync(url)) writeFileSync(url, data, { flag: 'wx' })
  else assert.ok(txt(url) === data, 'Mismatch in ' + url.pathname.split('/').at(-1))
}
const record = process.argv.includes('--record')
assert.ok(!process.argv.slice(2).some((k) => k !== '--record'))
const pkg = 'skills/realism-lab/'
const known = table(here('material.tsv'))
const raw = new Map()
for (const { source, bytes, sha256 } of known) {
  const body = readFileSync(cached(source))
  assert.equal(body.length, +bytes)
  assert.equal(createHash('sha256').update(body).digest('hex'), sha256)
  raw.set(source, body.toString('utf8'))
}
const { sections, select } = await import(cached(pkg + 'scripts/browse.mjs'))
const issueNumbers = table(here('candidates/screen2.tsv'))
  .filter((c) => c.verdict === 'agree')
  .map((c) => c.issue)
assert.equal(issueNumbers.length, 9)
const withheld = new RegExp('godotengine/godot/issues/(' + issueNumbers.join('|') + ')(?![0-9])', 'i')
const index = { guide: [], report: [] }
const exclusions = []
let nonce = 0
// material.tsv orders these ASCII relative paths by byte. Each section owns its heading.
for (const [path, source] of raw) {
  const arm = /^skills\/realism-lab\/references\/[^/]+\.md$/.test(path)
    ? 'guide'
    : path.startsWith('studies/') && path.endsWith('/README.md')
      ? 'report'
      : null
  if (!arm) continue
  for (const part of sections('page-' + ++nonce, source)) {
    const { first, last, text } = part
    if (withheld.test(text)) exclusions.push({ arm, path, first, last })
    else index[arm].push({ text, path, first, last })
  }
}
for (const corpus of Object.values(index))
  corpus.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)) || a.first - b.first)
function display(input) {
  let fence = null,
    clean = []
  for (const line of input.split('\n')) {
    const f = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (!fence && f) {
      fence = f
      continue
    }
    if (fence) {
      if (f && f[0] === fence[0] && f.length >= fence.length) fence = null
      continue
    }
    clean.push(line)
  }
  let body = clean.join(' ')
  body = body
    .replace(/!\[[^\]]*\]\((?:[^()]|\([^()]*\))*\)/g, ' ')
    .replace(/\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
    .replace(/<[^>\n]+>/g, ' ')
    .replace(/https?:\/\/[^\s)]+/gi, ' ')
    .replace(
      /(?:\.{1,2}\/|(?:\.local|scripts|references|studies|tools|docs|web|tests|skills|i18n)\/)[^\s)`"'<>]*/gi,
      ' ',
    )
    .replace(
      /(?:[a-zA-Z0-9_.-]+\/)*[a-zA-Z0-9_-]+\.(?:mjs|html|md|py|tsv|json|csv|png|webp|jpg|mov|mp4|webm|glb|js)\b(?:#[^\s`)]+)?/gi,
      ' ',
    )
    .replace(/^#{1,6}\s+/, '')
    .replace(/`\s*`/g, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
  return [...body].slice(0, 600).join('')
}
const run = (bin, argv) =>
  JSON.parse(
    execFileSync(bin, argv, {
      cwd: fileURLToPath(cached(pkg)),
      encoding: 'utf8',
      windowsHide: true,
      env: { ...process.env, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1' },
    }),
  )
function common(lang, q) {
  const checklist = q.mode === 'notes'
  const opts = ['--edition', lang, '--json', '--', q.phrase]
  const results = checklist
    ? run('python', ['-B', '-S', 'scripts/notes.py', '--limit', '3', ...opts])
    : run(process.execPath, [
        'scripts/start.mjs',
        ...(q.mode === 'start' ? [] : ['--' + q.mode]),
        ...opts,
      ]).results
  const list = []
  for (const r of results.slice(0, 3)) {
    const key = r.key ?? r.id
    assert.ok(key && r.title && r.test)
    if (withheld.test(JSON.stringify(r))) exclusions.push({ arm: 'catalog', lang, id: q.id, key })
    else list.push({ source: 'catalog', key, display: display(r.title + ' ' + r.test) })
  }
  return list
}
function candidates(lang, q) {
  const terms = [q.one, ...(q.two === '-' ? [] : [q.two])]
  const length = (s) => [...s].length
  if (
    !['notes', 'guide', 'start', 'prompts'].includes(q.mode) ||
    !(length(q.phrase) >= 1 && length(q.phrase) <= 40) ||
    !terms.every((s) => length(s) >= 1 && length(s) <= 24)
  )
    return { catalog: [], guide: [], report: [] }
  const result = { catalog: common(lang, q) }
  for (const route of ['guide', 'report']) {
    result[route] = select(index[route], terms)
      .slice(0, 3)
      .map(({ path, first, last, text }) => ({
        source: route,
        path,
        first,
        last,
        display: display(text),
      }))
  }
  return result
}

const prior = record ? null : JSON.parse(txt(here('matches.json')))
const input = {},
  presentations = {}
function mix(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    const keep = arr[j]
    arr[j] = arr[i]
    arr[i] = keep
  }
  return arr
}
for (const lang of ['ko', 'ja']) {
  const requests = table(here('cards/' + lang + '-requests.tsv'))
  const queries = table(here('query/' + lang + '.tsv'))
  assert.deepEqual(
    requests.map((q) => q.id),
    queries.map((q) => q.id),
  )
  input[lang] = {}
  for (const q of queries) input[lang][q.id] = candidates(lang, q)
  for (const [tag, route] of [
    ['p', 'guide'],
    ['q', 'report'],
  ]) {
    const group = lang + '-' + tag
    const output = []
    presentations[group] = {}
    for (const { id, request } of requests) {
      const cands = input[lang][id]
      const shown = new Map()
      for (const item of [...cands.catalog, ...cands[route]]) {
        if (!shown.has(item.display)) shown.set(item.display, item)
      }
      const plan =
        prior?.presentations[group][id] ??
        mix([...shown.values()]).map((item) => ({
          id: randomBytes(5).toString('hex'),
          item,
        }))
      assert.equal(new Set(plan.map((p) => p.id)).size, plan.length)
      assert.deepEqual(new Set(plan.map((p) => p.item)), new Set(shown.values()))
      presentations[group][id] = plan
      output.push({ id, request, choices: plan.map((p) => ({ code: p.id, passage: p.item.display })) })
    }
    const folder = rel('passages/')
    mkdirSync(folder, { recursive: true })
    // Packets contain only the request and available excerpts, in a fresh context per file.
    give(rel('passages/' + group + '.json'), string(output), true)
    console.log(
      group,
      output.length,
      'requests,',
      output.reduce((s, p) => s + p.choices.length, 0),
      'passages',
    )
  }
}
const snapshot = { version: 1, exclusions, input, presentations }
give(here('matches.json'), string(snapshot), record)
console.log('Excluded direct references', exclusions.length)
