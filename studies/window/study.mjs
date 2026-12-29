import { width as W, height as H, layers, states, rays, uncut } from './set.mjs'
import { visibleID, AMBIGUOUS, UNAVAILABLE } from '../../skills/realism-lab/scripts/visible.mjs'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
const positions = new Map()
const look = (cam) => {
  const id = [cam.x, cam.y].join(',')
  if (!positions.has(id))
    positions.set(id, {
      full: rays(W, H, cam),
      small: rays(W / 2, H / 2, cam),
    })
  return positions.get(id)
}
const names = [
  'current',
  'solid',
  'previous',
  'half',
  'previousHalf',
  'flipY',
  'staleCheck',
  'assist',
  'uncut',
  'uncutGuard',
]
const scores = {}
function stat() {
  return {
    right: 0,
    miss: 0,
    wrong: 0,
    through: 0,
    blankAction: 0,
    blockedBlank: 0,
    freeBlock: 0,
    unavailable: 0,
    couldUse: 0,
    ambiguous: 0,
    hidden: 0,
    fullyHidden: 0,
  }
}
function tally(s, expected, actual, old, visible) {
  if (actual === UNAVAILABLE) {
    s.unavailable++
    if (old === expected) s.couldUse++
    return
  }
  if (actual === AMBIGUOUS) {
    s.ambiguous++
    assert.equal(expected, 0)
    return
  }
  if (expected === actual) s.right++
  else if (expected > 0) {
    if (actual <= 0) s.miss++
    else s.wrong++
  } else if (expected < 0) {
    if (actual === 0) s.freeBlock++
    else s.through++
  } else if (actual < 0) s.blockedBlank++
  else s.blankAction++
  if (actual > 0 && !visible.has(actual)) s.hidden++
  if (actual === 9) s.fullyHidden++
}
const fixture = {}
for (const { now, prior, speed, pan, heading } of states) {
  const live = look(now),
    old = look(prior)
  const current = live.full
  const visible = new Set(current)
  assert(!visible.has(9))
  const solid = rays(W, H, now, true)
  const row = (scores[speed] ??= {
    poses: 0,
    target: 0,
    blank: 0,
    block: 0,
    rules: Object.fromEntries(names.map((k) => [k, stat()])),
  })
  row.poses++
  const r = row.rules
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++) {
      const exact = current[i]
      row[exact > 0 ? 'target' : exact === 0 ? 'blank' : 'block']++
      const last = old.full[i]
      const halfAt = (y >> 1) * (W >> 1) + (x >> 1)
      const record = (name, id) => {
        tally(r[name], exact, id, last, visible)
        if (!fixture[name] && id > 0 && exact === -1 && speed === 4)
          fixture[name] = { heading, pan, x, y, id, expected: exact }
      }
      record('current', visibleID(current, W, H, W, x, y, 0, 0, 100, 100))
      record('solid', solid[i])
      record('previous', last)
      record('half', live.small[halfAt])
      record('previousHalf', old.small[halfAt])
      record('flipY', current[(H - 1 - y) * W + x])
      // A pass may come from a different frame even with an identical camera.
      record('staleCheck', visibleID(old.full, W, H, W, x, y, 0, 0, 99, 100))
      const assisted = visibleID(current, W, H, W, x, y, 4, 2, 100, 100)
      record('assist', assisted)
      const mistaken = uncut(now, x, y, 4)
      record('uncut', mistaken)
      record('uncutGuard', exact || mistaken)
    }
}
for (const [speedKey, row] of Object.entries(scores)) {
  const speed = Number(speedKey)
  const { rules: r, poses, target, blank, block } = row
  const total = target + blank + block
  assert.equal(total, poses * W * H)
  for (const name of names) {
    const { right, miss, wrong, through, blankAction, blockedBlank, freeBlock, unavailable, ambiguous } =
      r[name]
    assert.equal(
      right + miss + wrong + through + blankAction + blockedBlank + freeBlock + unavailable + ambiguous,
      total,
    )
  }
  assert.equal(r.current.right, total)
  if (!speed) assert.equal(r.previous.right, total)
  assert.equal(r.staleCheck.unavailable, total)
  assert.equal(r.staleCheck.couldUse, r.previous.right)
  assert.equal(r.assist.through + r.assist.wrong + r.assist.hidden + r.assist.miss, 0)
  console.log('step', speed, 'targets', target, 'blanks', blank, 'blocked', block)
  console.table(
    Object.fromEntries(
      names
        .filter((name) => !['current', 'staleCheck'].includes(name))
        .map((name) => {
          const {
            right,
            miss,
            wrong,
            through,
            blankAction,
            blockedBlank,
            freeBlock,
            ambiguous,
            hidden,
          } = r[name]
          return [
            name,
            [
              total - right,
              miss,
              wrong,
              through,
              blankAction,
              blockedBlank,
              freeBlock,
              ambiguous,
              hidden,
            ],
          ]
        }),
    ),
  )
}
const report = { width: W, height: H, planes: layers.length, poses: positions.size, scores, fixture }
const path = new URL('result.json', import.meta.url)
if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(report, null, 2) + '\n')
else assert.deepEqual(JSON.parse(await readFile(path)), report)
console.log('examples', fixture)
