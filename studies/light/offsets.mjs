/** Reproduce the addressing regression with the same shader except for two factors. */
import {chromium} from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const folder=new URL('../../.local/illumination/advection/',import.meta.url)
const code=(await readFile(new URL('../../skills/realism-lab/scripts/advect.mjs',import.meta.url),'utf8')).replaceAll('\r\n','\n')
const hash=x=>createHash('sha256').update(x).digest('hex')
const inputs=await readFile(new URL('inputs.json',folder))
const hashes=JSON.parse(inputs)
const samples={}
for(const [file,digest] of Object.entries(hashes)){
   if(!/^movie-[a-z0-9-]+\.f32$/.test(file))continue
   const b=await readFile(new URL(file,folder))
   if(hash(b)!==digest)throw Error('Unexpected reference')
   samples[file.slice(0,-4)]=b.toString('base64')
}
const variants=[]
for(const relative of [false,true])for(const rounded of [false,true]){
 let body=code
 if(!relative){
   body=body.replace('ivec2(gl_FragCoord.xy)+ivec2(floor(p))','ivec2(floor(p))')
    .replace('vec2 q=f.xy;', 'vec2 q=vec2(ij)+f.xy;')
    .replaceAll('q=motion(q);','q=vec2(ij)+motion(q);')
    .replace('vec2 q=-f.xy;','vec2 q=vec2(ij)-f.xy;')
 }
 if(!rounded)body=body.replace('round(mod(vec2(base),vec2(dims)))','mod(vec2(base),vec2(dims))')
 const name=(relative?'relative':'absolute')+'_'+(rounded?'rounded':'truncated')
 variants.push({name,body:body.replace('export function createAdvection','function '+name)})
}
if(new Set(variants.map(v=>v.body.slice(v.body.indexOf('const fragment')))).size!==4)throw Error('Check shader variant generation')
const rows=['backend,variant,case,mode,index,mean,peak,x,y,over001,over01']
const sessions=[],masks={}
for(const software of [false,true]){
 const args=software?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--enable-gpu']
 if(!software&&process.platform==='win32')args.push('--use-angle=d3d11')
 const browser=await chromium.launch(software?{args}:{args,channel:'chromium'})
 try{
  const page=await browser.newPage()
  for(const v of variants)await page.addScriptTag({content:v.body})
  const answer=await page.evaluate(({software,samples,names})=>{
    const canvas=document.createElement('canvas')
    document.body.append(canvas)
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
    if(/swiftshader/i.test(renderer)!==software)throw Error('Unexpected backend')
    const cache=new Map()
    function load(key){
       if(cache.has(key))return cache.get(key)
       const raw=atob(samples[key])
       const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0))
       const result=new Float32Array(bytes.buffer)
       cache.set(key,result)
       return result
    }
    const rows=[],flags={}
    const backend=software?'swift':'hardware'
    for(const name of names){
      function compare(kind,mode,index,w,x,ref){
        if(x.length!==ref.length||!x.length)throw Error('Wrong grid')
        let sum=0,peak=-1,which=0,small=0,large=0
        for(let i=0;i<x.length;i++){
          const d=Math.abs(x[i]-ref[i])
          if(!Number.isFinite(d))throw Error('Invalid field value')
          sum+=d
          if(d>peak){peak=d;which=i}
          if(d>.001)small++
          if(d>.01)large++
        }
        if(kind==='checker'){
            const col=mode[0]==='x'
            const mask=Array.from({length:col?w:x.length/w},(_,i)=>{
              const k=col?i:i*w
              return +(Math.abs(x[k]-ref[k])>.01)
            })
            for(let k=0;k<x.length;k++){
               if(mask[col?k%w:Math.floor(k/w)]!==+(Math.abs(x[k]-ref[k])>.01))throw Error('Non-uniform failure mask')
            }
            if(large)flags[[backend,name,kind,mode,index].join(',')]=mask.join('')
        }
        rows.push([backend,name,kind,mode,index,sum/x.length,peak,which%w,Math.floor(which/w),small,large].join(','))
      }
      const sim=window[name](gl,160)
      const forcing=sim.forcing()
      const methods=['bilinear','bfecc','inverse']
      const pairs=methods.map(()=>[sim.scalar(load('movie-start')),sim.scalar()])
      for(let i=1;i<=24;i++){
        sim.upload(forcing,load('movie-force-'+i))
        for(const [m,mode] of methods.entries()){
          const p=pairs[m]
          sim.update(mode,p[0],forcing,p[1]);p.reverse()
          if([1,8,16,24].includes(i))compare('movie',mode,i,160,sim.read(p[0]),load('movie-'+mode+'-'+i))
        }
      }
      sim.dispose()

      const w=257,h=193,n=w*h
      const pattern=Float32Array.from({length:n},(_,i)=>((i%w)+Math.floor(i/w))%2)
      const checker=window[name](gl,w,h)
      const src=checker.scalar(pattern),out=checker.scalar(),velocity=checker.forcing()
      const f=new Float32Array(n*4)
      const truth=new Float64Array(n)
      for(const axis of ['x','y'])for(const direction of [-1,1])for(let k=12;k<=25;k++){
         const d=direction*2**(-k),alpha=Math.abs(d)
         for(let i=0;i<n;i++){
           const x=i%w,y=Math.floor(i/w)
           const j=axis==='x'?y*w+(x-direction+w)%w:(y-direction+h)%h*w+x
           truth[i]=(1-alpha)*pattern[i]+alpha*pattern[j]
           f[4*i]=axis==='x'?d:0;f[4*i+1]=axis==='y'?d:0;f[4*i+2]=1
         }
         checker.upload(velocity,f)
         checker.update('bilinear',src,velocity,out)
         compare('checker',axis+(direction<0?'-':'+'),k,w,checker.read(out),truth)
      }
      checker.dispose()
      if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('Lost context or GL error')
    }
    return {renderer,rows,flags}
  },{software,samples,names:variants.map(v=>v.name)})
  if(answer.rows.length!==272)throw Error('Incomplete comparison')
  sessions.push({renderer:answer.renderer,browser:browser.version()})
  Object.assign(masks,answer.flags)
  rows.push(...answer.rows)
  console.log(answer.renderer,answer.rows.length)
 }finally{await browser.close()}
}
await writeFile(new URL('offset-masks.json',folder),JSON.stringify(masks,null,2)+'\n')
const meta={source:hash(code),inputs:hash(inputs),variants:Object.fromEntries(variants.map(v=>[v.name,hash(v.body)])),sessions}
await writeFile(new URL('offsets.json',folder),JSON.stringify(meta,null,2)+'\n')
await writeFile(new URL('offsets.csv',folder),rows.join('\n')+'\n')
