import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { beats, liveCues } from '../web/reed/beats.mjs'
import { breeze, voice } from '../web/reed/air.mjs'
import { writeFileSync } from 'node:fs'

for (const { id, at } of beats) {
  assert.deepEqual(
    liveCues(at - 0.001, at).map((e) => e.id),
    [id],
  )
  for (const step of [0, 0.000001, 0.0001, 0.005]) assert.deepEqual(liveCues(at, at + step), [])
  assert.deepEqual(liveCues(at + 0.001, at - 0.001), [])
  assert.deepEqual(liveCues(at - 0.2, at + 0.08), [])
}
for (const rate of [8000, 22050, 44100, 48000, 96000]) {
  for (const kind of ['wing', 'entry', 'exit', 'shutter', 'perch']) {
    const a = voice(kind, rate)
    assert.deepEqual(a, voice(kind, rate))
    assert(a.every((n) => Number.isFinite(n) && Math.abs(n) < 0.56))
    assert.equal(Math.abs(a[0]) + Math.abs(a.at(-1)), 0)
  }
  for (const ch of breeze(rate)) {
    assert(ch.every((n) => Number.isFinite(n) && Math.abs(n) < 0.12))
    assert(Math.abs(ch[0] - ch.at(-1)) < 0.015)
  }
}
const { outputFiles } = await build({
  bundle: true,
  format: 'iife',
  write: false,
  stdin: {
    contents: `import {bank,foley} from './web/reed/sound.mjs'
  import {beats} from './web/reed/beats.mjs'
  import {effect} from './web/reed/air.mjs'
  window.verify = async(rate,speed)=>{
    const start=7.5, length=rate*Math.ceil(3/speed)
    const c=new OfflineAudioContext(2,length,rate)
    const clips=bank(c)
    const checks=[...beats, {id:'shutter',at:7.728}]
    const ref=new Float32Array(length)
    for(const {at,id} of checks){
      const a=effect(id,at)
      const buf=clips(a.kind==='wing'?'wing'+a.salt:a.kind)
      const source=c.createBufferSource(), gain=c.createGain()
      source.buffer=buf
      source.connect(gain).connect(c.destination)
      gain.gain.value=a.gain*.55
      const index=Math.round((at-start)*rate/speed)
      source.start(index/rate)
      const data=buf.getChannelData(0)
      for(let i=0;i<data.length;i++)ref[index+i]+=data[i]*gain.gain.value
    }
    const output=await c.startRendering()
    let peak=0, squared=0, error=0, stereo=0
    for(let i=0,a=output.getChannelData(0),b=output.getChannelData(1);i<a.length;i++){
      peak=Math.max(peak,Math.abs(a[i]))
      squared+=a[i]*a[i]
      error=Math.max(error,Math.abs(a[i]-ref[i]))
      stereo=Math.max(stereo,Math.abs(b[i]-a[i]))
    }
    return {rate,speed,count:checks.length,peak,rms:Math.sqrt(squared/length),error,stereo}
  }
  window.simulated=async()=>{
    const heard=[]
    // Validate actual dispatch and cancellation, without a physical audio device.
    class SilentGraph {
       sampleRate=44100
       currentTime=0
       async resume(){}
       createBuffer(channels,len){return {getChannelData(){return new Float32Array(len)}}}
       createGain(){return {gain:{value:0,setTargetAtTime(){}},connect(){return this},disconnect(){}}}
       createBufferSource(){
         const v={loop:false,connect(g){return g},start(){this.stops=0;heard.push(this)},stop(){this.stops++;this.onended()},disconnect(){}}
         return v
       }
    }
    const support=window.AudioContext
    try {
      window.AudioContext=SilentGraph
      const s=foley()
      const edge=beats[1].at
      s.click();s.motion(edge-.01,edge)
      if(heard.length)throw Error('Played by default')
      await s.toggle(true)
      s.motion(edge-.01,edge);s.motion(edge,edge+.01)
      s.click();s.reset()
      s.motion(edge+.01,edge-.01);s.motion(edge-.001,edge)
      s.motion(edge,edge+.45)
      await s.toggle(false)
      s.click()
      return heard.map(x=>[x.loop,x.stops])
    } finally {window.AudioContext=support}
  }`,
    resolveDir: process.cwd(),
  },
})
const b = await openBrowser()
try {
  const page = await b.newPage()
  await page.addScriptTag({ content: outputFiles[0].text })
  const sourceCount = await page.evaluate(() => window.simulated())
  assert.deepEqual(sourceCount, [
    [true, 1],
    [false, 1],
    [false, 1],
    [true, 1],
    [false, 1],
  ])
  const available = await page.evaluate(() => typeof OfflineAudioContext !== 'undefined')
  const rows = []
  if (available) {
    for (const rate of [44100, 48000]) {
      for (const speed of [1, 0.25]) {
        const row = await page.evaluate(([a, b]) => window.verify(a, b), [rate, speed])
        rows.push(row)
        console.log(engine, rate, speed, 'peak', row.peak.toFixed(3), 'max error', row.error)
        assert(row.peak > 0 && row.peak < 0.7 && row.rms > 0.001 && row.stereo < 1e-6)
        assert(row.error < 1e-5)
      }
    }
  } else console.log(engine, 'No OfflineAudioContext. Checked graph calls only.')
  if (process.argv.includes('--record'))
    writeFileSync(
      new URL('../studies/reed/film/' + engine + '.json', import.meta.url),
      JSON.stringify(
        { engine, version: b.version(), platform: process.platform, available, sourceCount, rows },
        null,
        2,
      ) + '\n',
    )
} finally {
  await b.close()
}
