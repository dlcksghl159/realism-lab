/** Run the actual copyable examples using only an installed skill directory. */
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const web = process.argv.includes('--web')
const path = process.argv.slice(2).find((arg) => arg !== '--web')
const folder = path ? resolve(path) : fileURLToPath(new URL('../skills/realism-lab/', import.meta.url))
async function checkWebGL(snippet) {
  const { openBrowser } = await import('./engines.mjs')
  const browser = await openBrowser({ args: ['--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage()
    const source = await readFile(resolve(folder, 'scripts/advect.mjs'), 'utf8')
    const files = new Map([
      ['/', ['text/html', '<!doctype html><title>Advection sample</title>']],
      ['/scripts/advect.mjs', ['text/javascript', source]],
      ['/sample.mjs', ['text/javascript', snippet]],
    ])
    await page.route('**/*', (route) => {
      const u = new URL(route.request().url())
      const file = u.origin === 'http://skill.test' && files.get(u.pathname)
      return file ? route.fulfill({ contentType: file[0], body: file[1] }) : route.abort()
    })
    await page.goto('http://skill.test/')
    await page.evaluate(async () => {
      console.assert = (ok) => {
        if (!ok) throw new Error('WebGL example assertion failed')
      }
      await import('/sample.mjs')
    })
  } finally {
    await browser.close()
  }
}
let examples = 0
let graphics = 0
const files = await readdir(resolve(folder, 'references'))
for (const name of files.filter((k) => k.endsWith('.md')).sort()) {
  const md = (await readFile(resolve(folder, 'references', name), 'utf8')).replace(/\r\n/g, '\n')
  for (const match of md.matchAll(/^```(?:js|javascript|mjs)\n([\s\S]+?)^```$/gm)) {
    const snippet = match[1]
    // The repository examples are executable tests. Read only these trusted files.
    assert(snippet.includes('console.assert('), name)
    if (snippet.includes("from './scripts/advect.mjs'")) {
      graphics++
      if (web) await checkWebGL(snippet)
      continue
    }
    const program = "import {strict as verify} from 'node:assert'\nconsole.assert=verify.ok\n" + snippet
    const result = spawnSync(process.execPath, ['--input-type=module', '-'], {
      cwd: folder,
      encoding: 'utf8',
      input: program,
    })
    assert.equal(result.status, 0, name + ' ' + result.stderr)
    examples++
  }
}
assert.equal(examples, 39)
assert.equal(graphics, 1)
console.log(
  examples,
  'Node examples passed.',
  web ? 'WebGL passed.' : 'Use --web to run the WebGL sample.',
)
