import { readFile, writeFile } from 'node:fs/promises'
import { validateBytes } from 'gltf-validator'

const dir = new URL('../../.local/bar-play/', import.meta.url)
let failed = false
for (const name of ['machine', 'kitchen', 'bar-05']) {
  const bytes = await readFile(new URL(name + '.glb', dir))
  const { issues, info } = await validateBytes(new Uint8Array(bytes), {
    uri: name + '.glb',
    maxIssues: 5000,
    writeTimestamp: false,
  })
  const counts = {}
  for (const row of issues.messages) counts[row.code] = (counts[row.code] || 0) + 1
  console.log(name, info.totalTriangleCount, issues.numErrors, issues.numWarnings, counts)
  if (issues.numErrors) {
    console.log(issues.messages.filter((x) => x.severity === 0).slice(0, 2))
    failed = true
  }
  await writeFile(new URL(name + '-validation.json', dir), JSON.stringify({ info, issues }, null, 1))
}
if (failed) process.exitCode = 1
