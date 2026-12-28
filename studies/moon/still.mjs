/** Freeze the exact pose seen by Three, expressed in the frame of Body. */
import { writeFileSync } from 'node:fs'
import { bind, imported, work } from './reader.mjs'

for (const layout of ['World', 'Chain']) {
  const file = await imported(layout, 30)
  const nodes = file.sample(688 / 960)
  const toBody = nodes.Body.matrixWorld.clone().invert()
  const pose = Object.fromEntries(
    Object.keys(bind()).map((k) => [k, toBody.clone().multiply(nodes[k].matrixWorld).toArray()]),
  )
  writeFileSync(new URL(layout + 'Pose.json', work), JSON.stringify(pose))
}
