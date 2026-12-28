/** Run the actual copyable examples using only an installed skill directory. */
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
const folder = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../skills/realism-lab/', import.meta.url))
let examples = 0
const files = await readdir(resolve(folder, 'references'))
for (const name of files.filter((k) => ['actors.md', 'detection.md', 'hearing.md', 'controls.md', 'camera.md', 'hud.md'].includes(k))) {
  const md = (await readFile(resolve(folder, 'references', name), 'utf8')).replace(/\r\n/g, '\n')
  for (const match of md.matchAll(/^```js\n([\s\S]+?)^```$/gm)) {
    const snippet = match[1]
    // The repository examples are executable tests. Read only these trusted files.
    assert(snippet.includes('console.assert('), name)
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
assert.equal(examples, 11)
console.log(examples, 'examples ran from the skill directory.')
