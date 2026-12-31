// Local checks. Run with node verify.mjs from any directory.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { play } from './runner.mjs'

const briefs = JSON.parse(readFileSync(new URL('briefs.json', import.meta.url), 'utf8'))
assert.deepEqual(briefs.map(b => b.id), ['A','B','C','D','E','F'])
const counts = {}
for (const {id,example} of briefs) {
  counts[id] = {total:0, failed:0}
  assert.equal(example.output.ok, true)
  assert.deepEqual(play(id, Object.freeze(example.input)), example.output)
}

const checks = {
  A: [ [[421,0,3,100],[640,617,3,100],[800,24,2,175],[800,24,9,101]],
       [[640,421,14,150],[640,484,14,150]],
       [[640,420,14,150],[640,485,14,150],[640,421,14,100]] ],
  B: [ [[-1,0],[0,360],[0.5,25],[5,'6']],
       [[350,10],[0,181]],
       [[350,170],[5,184],[2,2]] ],
  C: [ [[0,0,3],[12,33,3],[12,0,33],[12,5,2.5]],
       [[12,8,5],[17,4,12]],
       [[12,8,4],[12,12,1],[17,4,13]] ],
  D: [ [[5,5,true],[0,2,false],[0,25,false],[0,8,1]],
       [], [[4,12,true],[4,12,false],[5,12,true],[2,6,false]] ],
  E: [ [[360,1,0],[12,0,10],[0,99,99],[0,25,0.5]],
       [[0,15,21],[270,-25,-1]],
       [[0,15,20],[0,0,26],[240,26,1]] ],
  F: [ [[0,0,0,21],[0,0,-21,0],[null,0,0,0],[2,3,0.5,0]],
       [[8,0,7,0],[6,6,0,0]],
       [[7,0,7,0],[8,0,8,0],[0,0,6,6]] ]
}
let invalidCount = 0
let boundaryCount = 0
for (const [id,[invalid,fail,pass]] of Object.entries(checks)) {
  for (const input of [...invalid, null, [], {}]) {
    assert.throws(() => play(id,input), RangeError)
    ++invalidCount
  }
  for (const [inputs,expected] of [[fail,false],[pass,true]]) {
    for (const input of inputs) {
      assert.equal(play(id,input).ok, expected, id + ' ' + JSON.stringify(input))
      ++boundaryCount
    }
  }
}
assert.throws(() => play('unknown',[]), RangeError)
console.log(briefs.length,'examples,',boundaryCount,'edge checks and',invalidCount+1,'invalid requests verified')

function audit(id,input,result,contract,prediction,observed=true) {
  if (result.ok !== contract || result.ok !== prediction || !observed) {
    throw Error('Disagreement ' + JSON.stringify({id,input,result,contract,prediction,observed}))
  }
  counts[id].total++
  if (!result.ok) counts[id].failed++
}
const same = (a,b) => a.length===b.length && a.every((n,i) => n===b[i])
const close = (a,b) => Math.abs(a-b) <= 0.005000001

for (let w=640; w<=1280; w+=80) for (let x=24; x<=w-24; x++) {
  for (let n=3; n<=16; n++) for (let zoom=100; zoom<=200; zoom+=25) {
    const input = [w,x,n,zoom]
    const r = play('A',input)
    const [a,b] = r.labelSpanPx
    const base = (n+2)*8
    const scaled = base*zoom/100
    const rightRoom = w-28-x
    const leftRoom = x-28
    assert(Math.max(rightRoom,leftRoom) >= scaled)
    const contract = a>=12 && b<=w-12 && b-a===scaled && (a===x+16 || b===x-16)
    const observed = (a===x+16 ? 'right' : 'left')===r.side &&
      r.smallestMarginPx===Math.min(a,w-b)
    audit('A',input,r,contract,!(base<=rightRoom && rightRoom<scaled),observed)
  }
}

for (let from=0; from<360; from++) for (let to=0; to<360; to++) {
  const input = [from,to]
  const r = play('B',input)
  const clockwise = (to-from+360)%360
  const span = Math.min(clockwise, (360-clockwise)%360)
  const trace = r.headingsDeg
  const contract = trace.length===7 && trace[0]===from && trace[6]===to &&
    r.totalTurnDeg===span && trace.every((v,i) => {
      const d = Math.abs(v-from)
      return close(Math.min(d,360-d),span*i/6)
    })
  audit('B',input,r,contract,Math.abs(to-from)<=180,
        trace.every((v,i) => close(v,(from*(6-i)+to*i)/6)))
}

function addHold(list,begin,end) {
  list.push(begin)
  for (let tick=begin+12; tick<end; tick+=4) list.push(tick)
}
for (let k=1; k<=32; ++k) for (let p=0; p<=32; ++p) for (let n=1; n<=32; ++n) {
  const input = [k,p,n]
  const r = play('C',input)
  const expected = []
  const end = Math.max(k,p+n)
  if (p>k) {
    addHold(expected,0,k)
    addHold(expected,p,p+n)
  } else addHold(expected,0,end)
  const firstRelease = Math.min(k,p+n)
  const firstRepeatAfterRelease = Math.max(12,4*Math.ceil(firstRelease/4))
  const missed = p<k && firstRepeatAfterRelease<end
  audit('C',input,r,same(r.advanceFrames,expected),!missed)
}

let exceptions = 0
for (let z=3; z<=24; ++z) for (let x=1-z; x<z; ++x) for (const selected of [false,true]) {
  const input = [x,z,selected]
  const r = play('D',input)
  const blocked = z>=7 && Math.abs(x)<=Math.floor(z/3)
  const expected = blocked ? (selected ? 'hollow' : 'hidden') : 'solid'
  if (blocked && selected) ++exceptions
  audit('D',input,r,r.marker===expected && r.nameVisible===!blocked,true)
}
assert.equal(exceptions,192)

for (let yaw=0; yaw<360; yaw+=30) for (let x=-100; x<=100; ++x) for (let z=-100; z<=100; ++z) {
  const squared = x*x + z*z
  if (squared>10000) continue
  const input = [yaw,x,z]
  const r = play('E',input)
  const angle = yaw*Math.PI/180+Math.atan2(x,z)
  const travel = Math.max(0,2*Math.sqrt(squared)-50)
  const contract = close(r.travelCm,travel) && close(r.deltaXCm,travel*Math.sin(angle)) &&
    close(r.deltaZCm,travel*Math.cos(angle))
  audit('E',input,r,contract,squared<=625 || Math.max(Math.abs(x),Math.abs(z))>25)
}

const positions = []
for (let x=-20; x<=20; ++x) for (let y=-20; y<=20; ++y) {
  positions.push({x,y,inside:x*x+y*y<64})
}
for (const a of positions) for (const b of positions) {
  const input = [a.x,a.y,b.x,b.y]
  const r = play('F',input)
  const tap = a.inside && b.inside
  const contract = r.dragStarted===!tap && r.printOpened===tap
  audit('F',input,r,contract,a.inside || !b.inside)
}

assert.deepEqual(Object.keys(counts).filter(id => !counts[id].failed),['D'])
console.log(JSON.stringify(counts))
console.log(Object.values(counts).reduce((sum,row)=>sum+row.total,0),'legal inputs verified')
