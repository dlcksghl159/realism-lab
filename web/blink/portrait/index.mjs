// A source-pixel viewer. This file owns no canvas, input, camera or playback.
import { packed,large,factory } from './data.mjs'
import { area,tile,atlas,one,range,id,modes } from './codec.mjs'

const pause=()=>new Promise(resolve=>setTimeout(resolve,0))
const abort=()=>new DOMException('Portrait preparation cancelled','AbortError')

function scene({art='paint',sign=1,pose=0,aim='R',mode='target',size=96}={}) {
  const type=modes.indexOf(mode)
  if((art!=='paint'&&art!=='round') || (sign!==1&&sign!==-1) ||
     !Number.isInteger(pose)||pose<0||pose>12 || (aim!=='L'&&aim!=='R') ||
     type<0 || (size!==96&&size!==288)) throw new RangeError('Unknown portrait setting')
  return {art,sign,pose,size,key:id(art,sign,pose),layer:type*2+Number(aim==='R')}
}

async function unpack() {
  const table=atlas(),raw=atob(packed),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++) bytes[i]=raw.charCodeAt(i)
  const reader=range(bytes)
  let last=performance.now()
  for(let i=0;i<50;i++) {
    one(table,i,reader.word)
    if(performance.now()-last>=9) {await pause();last=performance.now()}
  }
  return table
}

// A small worker pool is used only on the first request for a 288 px pose.
// Where a page disallows local workers, run the same routine in time slices.
function parallel() {
  let workers=[],url=null,failed=false,stopped=false
  const count=Math.max(1,Math.min(4,(globalThis.navigator?.hardwareConcurrency??2)-1))
  function close() {
    for(const w of workers) w.terminate()
    workers=[]
    if(url!==null) {URL.revokeObjectURL(url);url=null}
  }
  function start() {
    const code='const studio=('+factory.toString()+')();'+
      'self.onmessage=({data:q})=>{'+
      'const brush=studio.begin(q.art,q.sign,q.pose,288);'+
      'const body=brush.rows(q.start,q.end),p=q.eye?brush.eyes():null;'+
      'self.postMessage({body,...p},p?[body.buffer,p.crops.buffer]:[body.buffer])}'
    url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    for(let i=0;i<count;i++) workers.push(new Worker(url))
  }
  let cancel=null
  async function draw(q) {
    const body=new Uint32Array(288*288)
    if(!failed) try {
      if(!workers.length) start()
      return await new Promise((resolve,reject)=>{
        cancel=()=>reject(abort())
        let left=count,crops,focus
        workers.forEach((w,i)=>{
          const start=288*i/count,end=start+288/count
          w.onerror=e=>{e.preventDefault();reject(Error(e.message))}
          w.onmessage=e=>{
            body.set(e.data.body,start*288)
            if(e.data.crops){crops=e.data.crops;focus=e.data.focus}
            if(--left===0) resolve({body,crops,focus})
          }
          w.postMessage({...q,start,end,eye:i===Math.floor(count/2)})
        })
      })
    } catch(err) {
      close()
      if(stopped) throw err
      failed=true
    } finally {cancel=null}
    const brush=factory().begin(q.art,q.sign,q.pose,288)
    for(let y=0;y<288;) {
      const start=performance.now()
      do {
        body.set(brush.rows(y,y+1),288*y)
        y++
      } while(y<288 && performance.now()-start<8)
      await pause()
      if(stopped) throw abort()
    }
    return {body,...brush.eyes()}
  }
  return {draw,stop(){stopped=true;cancel?.();close()}}
}

export async function createPortrait() {
  let table=await unpack(),active=false
  const cache=new Map(), jobs=new Map(),studio=parallel()
  function open() {
    if(!table) throw Error('Portrait has been released')
  }
  async function pump() {
    if(active) return
    active=true
    while(table&&jobs.size) {
      const job=Array.from(jobs.values()).at(-1)
      const {q,list}=job
      if(!list.size) {jobs.delete(q.key);continue}
      try {
        const picture=await studio.draw(q)
        if(table) {
          cache.set(q.key,picture)
          if(cache.size>16) cache.delete(cache.keys().next().value)
          for(const item of list) item.finish()
        }
      } catch(err) {
        for(const item of list) item.finish(err)
      } finally {jobs.delete(q.key)}
    }
    active=false
  }
  function ready(options) {
    open()
    const q=scene(options)
    return q.size===96||cache.has(q.key)
  }
  async function prepare(options,{signal}={}) {
    open()
    if(signal?.aborted) throw abort()
    const q=scene(options)
    if(q.size===96||cache.has(q.key)) return
    const job=jobs.get(q.key)??{q,list:new Set()}
    jobs.delete(q.key)
    jobs.set(q.key,job)
    return new Promise((resolve,reject)=>{
      const onAbort=()=>item.finish(abort())
      const item={finish(err) {
        signal?.removeEventListener('abort',onAbort)
        job.list.delete(item)
        if(err) reject(err)
        else resolve()
      }}
      job.list.add(item)
      signal?.addEventListener('abort',onAbort,{once:true})
      pump()
    })
  }
  function focus(options) {
    open()
    const {size,key}=scene(options)
    const xy=size===96?table.focus:large
    return {x:xy[key*2],y:xy[key*2+1]}
  }
  function planes(q) {
    open()
    if(q.size===96) return {body:table.body,crops:table.crops,
      base:q.key*area,eye:(q.key*14+q.layer)*tile}
    const pic=cache.get(q.key)
    if(!pic) throw Error('Await prepare(options) for this 288 px pose')
    cache.delete(q.key)
    cache.set(q.key,pic)
    return {body:pic.body,crops:pic.crops,base:0,eye:q.layer*tile*9}
  }
  function sample(options,x,y) {
    const q=scene(options),w=q.size,d=w/96
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=w) return null
    const {body,crops,base,eye}=planes(q)
    const tx=x-14*d,ty=y-36*d
    const c=tx>=0&&tx<48*d&&ty>=0&&ty<15*d?crops[eye+ty*48*d+tx]:body[base+y*w+x]
    return [c>>16,c>>8&255,c&255]
  }
  function frame(options) {
    const q=scene(options),w=q.size,d=w/96
    const {body,crops,base,eye}=planes(q)
    const image=new ImageData(w,w),bytes=image.data
    for(let y=0;y<w;y++) {
      const ty=y-36*d,inside=ty>=0&&ty<15*d
      for(let x=0;x<w;x++){
        const tx=x-14*d,i=y*w+x,j=i*4
        const c=inside&&tx>=0&&tx<48*d?crops[eye+ty*48*d+tx]:body[base+i]
        bytes[j]=c>>16;bytes[j+1]=c>>8&255;bytes[j+2]=c&255;bytes[j+3]=255
      }
    }
    return image
  }
  function release() {
    if(!table) return
    table=null
    for(const {list} of jobs.values()) for(const item of list) item.finish(abort())
    jobs.clear()
    cache.clear()
    studio.stop()
  }
  return {ready,prepare,frame,focus,sample,release}
}
