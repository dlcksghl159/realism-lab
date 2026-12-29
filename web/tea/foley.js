// Original short effects, synthesized locally. No audio context before opt-in.
import {ritual,infusion,length} from './ritual.mjs'

const rate=24000
function sounds(){
  let state=37451
  const noise=()=>{state=state*48271%2147483647;return 2*state/2147483647-1}
  function strike(a,when,hz,decay,amplitude,bend=0){
    const start=Math.floor(when*rate)
    for(let i=start;i<a.length&&i<start+rate*decay*7;i++){
      const t=(i-start)/rate
      a[i]+=amplitude*Math.sin(2*Math.PI*hz*t*(1+t*bend))*Math.exp(-t/decay)*Math.min(1,t*1800)
    }
  }
  function click(hz){
    const a=new Float32Array(rate*.394)
    strike(a,0,hz,.041,.172)
    strike(a,.001,hz*1.622,.038,.058)
    strike(a,0,hz*2.753,.088,.052)
    for(let i=0;i<1210;i++)a[i]+=noise()*.065*Math.exp(-i/132)
    return a
  }
  const water=new Float32Array(Math.ceil(length*rate))
  const enter=ritual.lead+infusion.first
  const exit=ritual.lead+infusion.last
  // Damped bubble resonances. The higher cluster becomes more frequent as the cup fills.
  for(let t=enter+.006;t<exit;t+=.0019+(noise()+1)*.0027){
    const phase=(t-enter)/(exit-enter)
    const level=Math.min(1,(t-enter)*12,(exit-t)*10)
    const hz=(440+phase*247)*(1.42+noise()*.821)
    strike(water,t,hz,.008+noise()*.0028,.088*level,6.4)
    strike(water,t+.001,1966+noise()*1030,.004,.04*level,-3.)
  }
  let previous=0,low=0
  for(let i=0;i<water.length;i++){
    const t=i/rate
    const gate=Math.max(0,Math.min(1,(t-ritual.lead)/.146,(exit-t)/.178))
    previous=.76*previous+.24*noise()
    low=.878*low+.122*previous
    water[i]+=(previous-low)*gate*.26
  }
  strike(water,exit+.055,837,.014,.112,7)
  strike(water,exit+.177,1192,.013,.083,5)
  strike(water,length-.067,485,.015,.162)
  strike(water,length-.068,2390,.023,.046)
  return {water,click:click(1311),put:click(813),turn:click(633)}
}

export function audioDesk(){
  let ctx,bank={},active=null,enabled=false
  const open=()=>{
    ctx=new AudioContext()
    for(const [key,data] of Object.entries(sounds())){
      const b=ctx.createBuffer(1,data.length,rate)
      b.copyToChannel(data,0)
      bank[key]=b
    }
  }
  function stop(){
    if(!active)return
    const {src,gain}=active
    gain.gain.setTargetAtTime(0,ctx.currentTime,.005)
    src.stop(ctx.currentTime+.027)
    active=null
  }
  function play(key,from=0){
    if(!enabled||!ctx||!bank[key]||from>=bank[key].duration)return
    stop()
    const src=ctx.createBufferSource()
    const gain=ctx.createGain()
    gain.gain.value=.64
    src.buffer=bank[key]
    src.connect(gain).connect(ctx.destination)
    src.start(0,from)
    active={src,gain}
    src.onended=()=>{src.disconnect();gain.disconnect();if(active?.src===src)active=null}
  }
  async function power(on){
    if(!on){enabled=false;stop();return false}
    try{
      if(!ctx)open()
      if(ctx.state!=='running')await ctx.resume()
      enabled=ctx.state==='running'
      return enabled
    }catch{return false}
  }
  return {power,play,stop}
}
