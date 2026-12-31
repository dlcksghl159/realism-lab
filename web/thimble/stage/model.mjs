// One drawing lasts four 60 Hz ticks in both actions. The run is slowed 4×.
import { at } from '../../../studies/thimble/mooring/fixtures.mjs'
import { anchorGap, loopSummary } from '../../../skills/realism-lab/scripts/mooring.mjs'

export const duration=1600
export const takes={
  Rest:{A:'pulse',B:'freeze',C:'clean'},
  Run:{A:'clean',B:'freeze',C:'pulse'}
}
export const opening=()=>({
  action:'Rest', take:'A', frame:0, camera:'room', slide:false, facing:1,
  native:false, shown:false, guess:null
})
export const frameAt=elapsed=>Math.max(0,Math.min(24,Math.floor(elapsed*24/duration+1e-9)))
export const answer=action=>Object.keys(takes[action]).find(k=>takes[action][k]==='clean')

export function placement(state) {
  const {frame,action,facing,camera,slide,take}=state
  const kind=takes[action][take]
  const travel=action==='Run'?2.25*frame*facing:0
  // Drift only affects the picture. Reflect it about the intended body on a left run.
  const table=slide?-facing*frame:0
  const fault=kind==='pulse'?'pulse':'clean'
  const {body,draw}=at(frame,{action,table,travel,fault})
  const x=body.x+facing*(draw.x-body.x)
  const pan=camera==='room'?0:camera==='body'?body.x:x
  const panY=camera==='picture'?draw.y:0
  return {body,travel,kind,draw:{...draw,x,pan,panY,facing,phase:kind==='freeze'?0:draw.phase}}
}

export function experiment(keys) {
  // These references come from the published marks, independent of the current draw.
  const ranges={}
  for(const name of ['Run','Rest']) {
    const ys=keys[name].map(p=>p[0])
    ranges[name]=Math.max(...ys)-Math.min(...ys)
  }
  const summary={}
  for (const name of ['clean','pulse','freeze']) {
    const gaps=Array.from({length:25},(_,t)=>at(t,{fault:name==='pulse'?'pulse':'clean'}).gap)
    summary[name]=loopSummary(gaps,24).peak.distance
  }
  return (desk,state,size)=>{
    const {body,draw,kind,travel}=placement(state)
    const {frame,action,facing,native}=state
    const pose=desk.draw({...draw,width:size,height:size*9/16,zoom:8/15,
      background:'cells',snap:native})
    const ground=anchorGap(pose.origin,body)
    const soles=[]
    const contact=(which,x,lane)=>{
      const target=desk.board(facing*x,0,lane)
      const point=pose[which]
      const gap=anchorGap(point,target)
      soles.push({which,target,point,along:gap.along,lift:gap.lift,distance:gap.distance})
    }
    if(action==='Rest') {
      const [,near,far,zn,zf]=keys.Rest[0]
      contact('near',near,zn)
      contact('far',far,zf)
    } else {
      const t=frame%24
      if(t<=8) contact('near',frame===24?63:9,keys.Run[0][3])
      else if(t>=12&&t<=20) contact('far',36,keys.Run[12][4])
    }
    return {kind,pose,body,draw,travel,soles,gap:ground.distance,
      peak:summary[kind],hip:kind==='freeze'?0:ranges[action],
      boot:soles.length?Math.max(...soles.map(s=>s.distance)):null}
  }
}

export function parseRoute(hash) {
  const [lang,action,take,q,camera,...flags]=hash.slice(1).split('/')
  const state=opening()
  const valid=/^(Rest|Run)$/.test(action) && /^[ABC]$/.test(take) &&
    /^(?:[0-9]|1[0-9]|2[0-4])$/.test(q) && /^(room|body|picture)$/.test(camera) &&
    flags.every(f=>/^(slide|left|native|reveal|guess-[ABC])$/.test(f)) &&
    new Set(flags).size===flags.length && flags.filter(f=>f==='reveal' || f.startsWith('guess-')).length<=1
  if(valid) {
    const guess=flags.find(f=>f.startsWith('guess-'))?.slice(-1) || null
    Object.assign(state,{action,take,camera,frame:Number(q),guess,
      shown:!!guess || flags.includes('reveal'),native:flags.includes('native'),
      slide:flags.includes('slide'),facing:flags.includes('left')?-1:1})
  }
  return {lang,state}
}

export function route(lang,state) {
  const {action,take,frame,camera,facing,native,slide,shown,guess}=state
  const args=[lang,action,take,frame,camera]
  if(slide) args.push('slide')
  if(facing<0) args.push('left')
  if(native) args.push('native')
  if(shown) args.push(guess?'guess-'+guess:'reveal')
  if(args.length===5 && args.slice(1).join('/')==='Rest/A/0/room') return '#'+lang
  return '#'+args.join('/')
}
