/** Try one signed angle in a frozen pose. No writes, render or engine required. */
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { elbowArcs, elbowPoint } from './local.mjs'

export function armFor(data, pose, model = 'four') {
  const { upper, lower, upperRadius, lowerRadius, cover } = data
  const { shoulder, wrist, guide, head, axes } = pose
  const group = model === 'one' ? [[0, 0, 0, 16.8]] : cover
  const balls = group.map(b => ({
    center: head.map((x, i) => axes.reduce((v, axis, j) => v + b[j] * axis[i], x)),
    radius: b[3],
  }))
  return { shoulder, wrist, guide, upper, lower, upperRadius, lowerRadius, balls }
}

function main(args) {
  const usage = 'Choose high or shot, then 26, 57, 102 or 106, then -180 to 180 degrees.'
  if (args[0] === '--help') {
    console.log(usage)
    console.log('Example   node studies/thimble/elbows/try.mjs shot 57 -10')
    return
  }
  const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
  const data = JSON.parse(read('markers.json'))
  const [trial, tick, angle] = args.length ? args : ['high', '102', '60']
  const pose = data.poses.find(p => p.trial === trial && String(p.tick) === tick)
  const deg = Number(angle)
  if (!pose || !angle?.trim() || Math.abs(deg) > 180 || !Number.isFinite(deg) || args.length > 3) {
    console.error(usage)
    process.exitCode = 1
    return
  }
  const rad = Math.PI / 180
  console.log(trial, 'A' + tick, 'at', deg, 'degrees')
  for (const kind of ['one', 'four']) {
    const result = elbowArcs(armFor(data, pose, kind))
    if (kind === 'one') {
      const elbow = elbowPoint(result, deg * rad).map(x => x.toFixed(4))
      console.log('Elbow XYZ in mm', elbow.join(', '))
    }
    const model = kind === 'one' ? 'one face ball' : 'four face balls'
    const yes = result.arcs.some(([lo, hi]) => lo <= deg * rad && deg * rad <= hi)
    console.log(yes ? 'Accepted by' : 'Rejected by', model)
    const ranges = result.arcs.map(a => a.map(x => (x / rad).toFixed(4)).join(' to '))
    console.log('  Allowed degrees', ranges.join(' or ') || 'none')
  }
  const rows = read('surfaces.tsv').trim().split(/\r?\n/).map(line => line.split('\t'))
  const hit = rows.find(r => r[0] === trial && r[1] === tick && +r[2] === (deg === 180 ? -180 : deg))
  if (!hit) {
    console.log('No mesh sample at this angle. Try a multiple of 10 degrees.')
    return
  }
  const pairs = ['sleeve/face', 'sleeve/wood', 'sleeve/cloth', 'sleeve/scarf', 'mitten/face']
  const crossed = pairs.filter((_, i) => hit[9 + i] === '1')
  console.log('Measured crossings', crossed.join(', ') || 'none among the five pairs')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2))
