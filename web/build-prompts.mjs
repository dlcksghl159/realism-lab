/** Publish the same commands as GitHub Markdown and static, searchable HTML. */
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { edition, file, htmlName, languages } from './prompts/guide.mjs'
import { html } from './prompts/print.mjs'
import { fieldGuide, guides } from './prompts/field.mjs'
import { markdown } from './prompts/markdown.mjs'

const check = process.argv.includes('--check')
const products = new Map()
for (const tag of Object.keys(languages)) {
  const book = await edition(tag)
  book.field = await fieldGuide(book)
  products.set('i18n/' + tag + '/GUIDE.md', book.field.content)
  const page = html(book)
  const doc = markdown(book)
  const commands = [...doc.matchAll(/```text\n([^`]+)\n```/g)]
  const clean = (value) => value.replaceAll(/\s+/gu, '')
  assert.equal(commands.length, book.issues.length, tag)
  commands.forEach((match, i) =>
    assert.equal(clean(match[1]), clean(book.issues[i].command), tag + '/' + i),
  )
  assert(!doc.includes('undefined') && !page.includes('undefined'), tag)
  products.set('i18n/' + tag + '/PROMPTS.md', doc)
  products.set('docs/prompts/' + htmlName(tag), page)
}
for (const [path, content] of products) {
  const target = file(path)
  if (check) {
    assert((await readFile(target, 'utf8')).replaceAll('\r\n', '\n') === content, 'Rebuild ' + path)
  } else {
    await mkdir(new URL('./', target), { recursive: true })
    await writeFile(target, content)
  }
}
console.log(
  (check ? 'Verified' : 'Printed') +
    ' ' +
    guides.length +
    ' field checks and 90 prompts in ' +
    Object.keys(languages).length +
    ' languages, GitHub and web.',
)
