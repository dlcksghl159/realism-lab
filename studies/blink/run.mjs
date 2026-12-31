// Offline, deterministic. --forward visits only the pre-lock turn.
// --record is the only mode that replaces the small evidence files.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync,writeFileSync } from 'node:fs'
import { shot, LOCK } from './shot.mjs'
import { modes, diff, render, measurements, cellProof, screenXY } from './bench.mjs'

const mode=process.argv[2]??'--check'
if(!['--check','--forward','--record'].includes(mode)||process.argv.length>3)
  throw Error('Use --check, --record or --forward')
const root=new URL('./',import.meta.url)
const read=f=>readFileSync(new URL(f,root),'utf8').replaceAll('\r\n','\n')
const sha=s=>createHash('sha256').update(s).digest('hex')
const tsv=rows=>rows.map(r=>r.join('\t')).join('\n')+'\n'
const source=['before.md','search.md','shot.mjs','ink.mjs','wardrobe.mjs','portrait.mjs','bench.mjs','run.mjs']
const ledger={source:Object.fromEntries(source.map(f=>[f,sha(read(f))])),files:{},controls:[],proof:[]}
const ids=['art','width','sign']
const frames=[[...ids,'pose','eye','covered','lash','glove','alarmChange','targetChange','targetLeak','signalL','signalR',
  ...modes.flatMap(m=>['Change','Leak','SumL','PeakL','XL','YL','SumR','PeakR','XR','YR'].map(c=>m+c))]]
const fine=[[...ids,'mode','frame','aim','sum','peakX','peakY','peak','target8to16','held8vs16','rerun16vs16','signal16','area16']]
function compact(f,tick,a,result) {
  const i=result.pixel
  assert.ok(i>=0)
  const colors=Object.fromEntries(['target','ordinary',...modes].map(k=>[k,f.data[k][a][i]]))
  return {tick,a,i,total:result.total,peak:result.peak,xy:screenXY(f,i),colors,cells:cellProof(f,i,a)}
}
function denser(kind,w,sign,worst) {
  const tests=new Map()
  for(const m of modes) {
    const hit=worst[m]
    if(!tests.has(hit.tick)) tests.set(hit.tick,[])
    tests.get(hit.tick).push(m)
  }
  for (const [tick,requested] of tests) {
    const scene=shot(kind,tick,sign)
    const exact=render(scene,w,8)
    const high=render(scene,w,16)
    const more=measurements(high)
    for(const m of requested) {
      const hit=worst[m], a=hit.a
      assert.equal(exact.data[m][a][hit.i],hit.colors[m])
      let difference=0, candidate=0
      for(let i=0;i<exact.flags.length;i++) if(exact.flags[i]&LOCK) {
        difference+=diff(exact.data.target[a][i],high.data.target[a][i])
        candidate+=diff(exact.data[m][a][i],high.data.target[a][i])
      }
      fine.push([kind,w,sign,m,tick,a,hit.total,...hit.xy,hit.peak,difference,candidate,
        more.aims[a][m].total,more.aims[a].ordinary.total,more.check.area])
      ledger.proof.push([kind,w,sign,m,hit.colors,hit.cells])
    }
  }
}
function run(kind,w,sign) {
  let signal=0
  const sum=Object.fromEntries(modes.map(m=>[m,0]))
  const worst={}, problem=new Set()
  for(let tick=0;tick<=12;tick++) {
    const scene=shot(kind,tick,sign)
    const f=render(scene,w,8,true)
    const {check:b,guard:g,aims}=measurements(f)
    if(!scene.lid) {
      assert.ok(b.alarm>0,'Alarm drawing did not show the switched gaze')
      assert.equal(g.target.change,0)
    }
    if(tick===0) assert.ok(g.target.change>0)
    assert.equal(g.target.behind,0)
    if(tick===3) {
      const repeat=render(shot(kind,tick,sign),w)
      assert.deepEqual(repeat.data,f.data)
      assert.deepEqual(repeat.flags,f.flags)
    }
    const row=[kind,w,sign,tick,b.eye,b.area,b.lashes,b.glove,b.alarm,g.target.change,g.target.behind,
      ...aims.map(p=>p.ordinary.total)]
    frames.push(row)
    signal+=aims[0].ordinary.total+aims[1].ordinary.total
    for (const m of modes) {
      row.push(g[m].change,g[m].behind)
      if((!scene.lid&&g[m].change)||g[m].behind||(!tick&&!g[m].change)) problem.add(m)
      for(const a of [0,1]) {
        const hit=aims[a][m]
        row.push(hit.total,hit.peak,...screenXY(f,hit.pixel))
        sum[m]+=hit.total
        // Earliest pose, then left aim, then first pixel in row-major order.
        if(hit.total>0&&hit.total>(worst[m]?.total??0)) worst[m]=compact(f,tick,a,hit)
      }
    }
  }
  const bare=render(shot(kind,0,sign,true),w)
  const ctr=measurements(bare)
  assert.ok(ctr.guard.target.change>0)
  assert.equal(ctr.check.area,0)
  assert.deepEqual(bare.data.ordinary,bare.data.target)
  assert.deepEqual(bare.data.D1,bare.data.G1)
  assert.deepEqual(bare.data.D2,bare.data.G2)
  ledger.controls.push([kind,w,sign,3,ctr.guard.target.change,ctr.check.area])
  console.log(kind,w,sign,signal?'relative errors':'empty signal',
    ...modes.map(m=>m+' '+(100*sum[m]/signal).toFixed(2)+'%'+(problem.has(m)?' failed guard':'')))
  assert.ok(signal>0,'No contrast against ordinary occlusion')
  denser(kind,w,sign,worst)
}
for(const sign of (mode==='--forward'?[1]:[1,-1])) for(const kind of ['paint','round'])
  for(const w of [96,288]) run(kind,w,sign)
if(mode!=='--forward') {
  const files={'frames.tsv':tsv(frames),'fine.tsv':tsv(fine)}
  for(const [name,s] of Object.entries(files)) ledger.files[name]=sha(s)
  files['record.json']=JSON.stringify(ledger)+'\n'
  for(const [f,data] of Object.entries(files)) {
    if(mode==='--record') writeFileSync(new URL(f,root),data)
    else assert.equal(sha(read(f)),sha(data),'Changed '+f)
    console.log(mode==='--record'?'Wrote':'Matched',f)
  }
}
