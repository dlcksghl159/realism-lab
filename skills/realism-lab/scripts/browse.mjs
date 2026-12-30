/** Read adjacent checks in the installed English guides. File order, no scoring or external index. */
import { readdir, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const folder = new URL('../references/', import.meta.url)
const guideName = /^[a-z][a-z0-9-]*$/
const fold = (s) => s.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim()
const help = `Read the guides installed with this skill in file order.
  node scripts/browse.mjs                         List the guides
  node scripts/browse.mjs --guide camera          List the sections of one guide
  node scripts/browse.mjs "contact" "shadow"      Match both fragments in one section
  node scripts/browse.mjs --read camera:1         Read the section containing line 1
  node scripts/browse.mjs --read camera:1 --near 1
Add --guide NAME to narrow the search. Quoted phrases stay together.
Use --json for machine-readable output. Pass -- before a term starting with a dash.
These are literal matches, including Markdown and code. Check the surrounding test.`

// The guides use ATX headings and fenced code. Each line belongs to exactly one section.
export function sections(guide, source) {
  if (!guideName.test(guide)) throw Error('Invalid guide name')
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  if (lines.at(-1) === '') lines.pop()
  let fence = null
  const found = [],
    path = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (fence) {
      const end = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)
      if (end && end[1][0] === fence[0] && end[1].length >= fence.length) fence = null
      continue
    }
    const start = /^ {0,3}(`{3,}|~{3,})/.exec(line)
    if (start) {
      fence = start[1]
      continue
    }
    const title = /^ {0,3}(#{1,6})[ \t]+(\S.*)/u.exec(line)
    if (!title) continue
    if (i && !found.length) found.push({ first: 1, headings: [guide] })
    path.length = title[1].length - 1
    path.push(title[2].trim())
    found.push({ first: i + 1, headings: path.filter(Boolean) })
  }
  if (!found.length && lines.length) found.push({ first: 1, headings: [guide] })
  return found.map(({ first, headings }, i) => {
    const last = (found[i + 1]?.first ?? lines.length + 1) - 1
    return { guide, first, last, headings, text: lines.slice(first - 1, last).join('\n') }
  })
}
export function select(sections, terms) {
  const parts = terms.map(fold)
  if (parts.includes('')) throw Error('Give a nonempty term')
  return sections.filter((s) => {
    const block = fold(s.text)
    return parts.every((term) => block.includes(term))
  })
}
export function at(sections, line, near = 0) {
  if (!Number.isSafeInteger(near) || near < 0 || near > 3)
    throw Error('Choose 0 to 3 adjacent sections on each side')
  const i = sections.findIndex((s) => Number.isSafeInteger(line) && s.first <= line && line <= s.last)
  if (i < 0) throw Error('Line outside this guide')
  return sections.slice(Math.max(0, i - near), i + near + 1)
}

async function guides() {
  const entries = await readdir(folder, { withFileTypes: true })
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.md'))
    .map((e) => e.name.slice(0, -3))
    .filter((n) => guideName.test(n))
    .sort()
}
async function read(guide) {
  return sections(guide, await readFile(new URL(guide + '.md', folder), 'utf8'))
}
const summary = ({ guide, first, last, headings }) => ({ guide, first, last, headings })
export async function browse({ guide, read: where, near }, terms) {
  const names = await guides()
  const valid = (g) => {
    if (!names.includes(g)) throw Error('Unknown guide. Run without options for names.')
  }
  if (where !== undefined) {
    if (guide !== undefined || terms.length)
      throw Error('Use --read NAME:LINE on its own or with --near')
    const pair = /^([a-z][a-z0-9-]*):([1-9]\d*)$/.exec(where)
    if (!pair) throw Error('Use --read NAME:LINE')
    valid(pair[1])
    if (near !== undefined && !/^[0-3]$/.test(near)) throw Error('Choose --near 0, 1, 2 or 3')
    return at(await read(pair[1]), Number(pair[2]), Number(near ?? 0))
  }
  if (near !== undefined) throw Error('Use --near with --read')
  if (guide !== undefined) valid(guide)
  const books = await Promise.all((guide === undefined ? names : [guide]).map(read))
  if (guide === undefined && !terms.length)
    return books.filter((b) => b.length).map((b) => summary(b[0]))
  return select(books.flat(), terms).map(summary)
}
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      guide: { type: 'string', short: 'g' },
      read: { type: 'string', short: 'r' },
      near: { type: 'string' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (values.help) {
    console.log(help)
    return
  }
  const result = await browse(values, positionals)
  if (values.json) {
    console.log(JSON.stringify(result))
    return
  }
  if (!result.length) {
    console.log('No literal match. Try one shorter term or inspect a guide.')
    return
  }
  for (const r of result) {
    console.log(`${r.guide}:${r.first}  ${r.headings.join(' › ')}`)
    if ('text' in r) console.log(r.text)
  }
  if (!values.read) console.log('\nUse --read NAME:LINE to inspect a section in this installation.')
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
