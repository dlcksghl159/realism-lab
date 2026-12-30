/** Query the skill wherever it was installed. No packages or network access. */
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { prepareList } from './reader.mjs'
import { tags, table, detect, catalogue, index } from './find.mjs'
const file = (p) => new URL(p, import.meta.url)
const read = (p) => readFile(file(p), 'utf8')
const readTable = async (p) => table(await read('../references/' + p + '.tsv'))
async function book(edition) {
  if (!tags.includes(edition)) throw Error('Use --edition ' + tags.join(', '))
  const guideHTML = await read('guide.html')
  return JSON.parse(
    guideHTML.split('<script id="data" type="application/json">')[1].split('</script>')[0],
  )
}

export async function prepareReader(edition, kind = 'check') {
  const guide = await book(edition)
  const list = prepareList(guide, edition, kind, guide.order)
  return (query, limit = 3) =>
    list
      .search(query)
      .slice(0, limit)
      .map((r) => ({
        key:
          (kind === 'prompt' ? 'prompt' : r.extra ? 'test' : 'guide') +
          '/' +
          (r.extra ? r.id.slice(2) : r.id),
        title: r.title,
        test: r.test,
        route: r.ref,
        link: 'scripts/guide.html#' + edition + '/' + (kind === 'prompt' ? 'q-' : '') + r.id,
      }))
}

export async function data(edition) {
  const guide = await book(edition)
  const original = (await read('../references/field-notes.jsonl'))
    .trim()
    .split(/\r?\n/)
    .map((x) => JSON.parse(x))
  const notes = original.map(({ id, guide, keywords, tag, en }) => ({
    id,
    guide,
    keywords,
    tag,
    en,
    title: tag,
    test: en,
  }))
  if (edition !== 'en') {
    const rows = new Map((await readTable('editions/' + edition)).map((r) => [r.id, r]))
    for (const note of notes) {
      if (!rows.has(note.id)) throw Error('Missing translation ' + edition + ' ' + note.id)
      Object.assign(note, rows.get(note.id))
    }
  }
  const starts = { index: await readTable('starts/index'), en: await readTable('starts/en') }
  if (edition !== 'en') starts[edition] = await readTable('starts/' + edition)
  return { guide, notes, starts }
}
export async function prepare(edition) {
  return index(catalogue(await data(edition), edition), edition)
}
async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      edition: { type: 'string', short: 'e' },
      json: { type: 'boolean' },
      guide: { type: 'boolean' },
      prompts: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  const query = positionals.join(' ').trim()
  if (!query || values.help) {
    console.log(
      'Find a first test from a symptom.\nnode scripts/start.mjs [--edition ko] [--json] "camera jumps in tunnel"\nEditions: ' +
        tags.join(', ') +
        '\n--guide or --prompts searches the corresponding list in scripts/guide.html.\nUse -- before a query that starts with a dash.',
    )
    return
  }
  const edition = values.edition || detect(query)
  if (values.guide && values.prompts) throw Error('Choose either --guide or --prompts.')
  const find =
    values.guide || values.prompts
      ? await prepareReader(edition, values.prompts ? 'prompt' : 'check')
      : await prepare(edition)
  const results = find(query)
  if (values.json) console.log(JSON.stringify({ edition, results }, null, 2))
  else {
    console.log(
      edition +
        ' · ' +
        (results.length
          ? 'Text matches. Check whether the suggested action fits the symptom.'
          : 'No shared terms. Try the name of the object or the visible effect.'),
    )
    for (const r of results) {
      console.log('\n' + r.title + '  ·  ' + r.key)
      console.log(r.test)
      if (r.link) console.log('  ' + r.link + (r.route ? '  ·  references/' + r.route + '.md' : ''))
      else console.log('  references/' + r.route + '.md  ·  ' + r.matched.join(' · '))
    }
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main().catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
