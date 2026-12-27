import { foundry } from './forge.mjs'
import { envelope, divisions, guideposts } from './hall.mjs'
import { paintFloor } from './ground.mjs'
import { cargo, terminals, fittings } from './freight.mjs'

import { robot } from './robot.mjs'
const pilot = process.argv.includes('--pilot')
const k = foundry()
paintFloor(k)
envelope(k)
divisions(k, pilot)
if (!pilot) guideposts(k)
cargo(k)
terminals(k, pilot)
if (!pilot) fittings(k)
robot(k)
k.save()
