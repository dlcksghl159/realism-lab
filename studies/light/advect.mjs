/** Functional replay and hardware-only timing for the portable sampled-field solver. */
import { chromium } from 'playwright'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const folder=new URL('../../.local/illumination/advection/',import.meta.url)
const entry=new URL('../../skills/realism-lab/scripts/advect.mjs',import.meta.url)
const hash=b=>createHash('sha256').update(b).digest('hex')
const code=(await readFile(entry,'utf8')).replaceAll('\r\n','\n')
const inputs=await readFile(new URL('inputs.json',folder))
const catalogue=JSON.parse(inputs)
const files=new Map()
for(const [file,digest] of Object.entries(catalogue)){
 if(!/^[a-z0-9-]+\.f32$/.test(file))throw Error('Unexpected input')
 const b=await readFile(new URL(file,folder))
 if(hash(b)!==digest)throw Error('Mismatched input '+file)
 files.set('/'+file,b)
}
const software=process.argv.includes('--software')
const checkOnly=software||process.argv.includes('--check')
const config={sizes:[512,1024],draws:4,warmups:24,repeats:72}
const sessions=[],rows=['session,name,size,method,step,mean_error,max_error,min_value,max_value']
const queries=['session,size,round,order,method,elapsed_ns']
for(let session=0;session<(checkOnly?1:3);session++){
 const args=software?['--enable-unsafe-swiftshader','--use-angle=swiftshader']:['--enable-gpu']
 if(!software && process.platform==='win32')args.push('--use-angle=d3d11')
 const browser=await chromium.launch(software?{args}:{channel:'chromium',args})
 try{
  const page=await browser.newPage()
  const used=new Set()
  page.on('console',msg=>{if(msg.type()==='error'||(msg.type()==='warning'&&!msg.text().includes('stall due to ReadPixels')))console.log(msg.type(),msg.text().slice(0,240))})
  await page.route('**/*',route=>{
   const {pathname,origin}=new URL(route.request().url())
   if(origin!=='http://local.test')return route.abort()
   if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Advection</title>'})
   if(!files.has(pathname))return route.abort()
   used.add(pathname)
   return route.fulfill({contentType:'application/octet-stream',body:files.get(pathname)})
  })
  await page.goto('http://local.test/')
  await page.addScriptTag({content:code.replace('export function createAdvection','function createAdvection')})
  const result=await page.evaluate(async({config,session,software,checkOnly})=>{
    const {sizes,draws,warmups,repeats}=config
    const canvas=document.createElement('canvas')
    document.body.append(canvas)
    const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false})
    if(!gl)throw Error('WebGL 2 unavailable')
    const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const info=gl.getExtension('WEBGL_debug_renderer_info')
    const renderer=gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
    if(software&&!/swiftshader/i.test(renderer))throw Error('Requested software test did not receive SwiftShader')
    if(!software&&(!info||!timer||/swiftshader|llvmpipe|software|basic render/i.test(renderer)))throw Error('Need a hardware session with GPU elapsed queries')
    const fields=[],times=[]
    function check(){
      if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('Invalid WebGL state')
    }
    async function array(name){
      const response=await fetch('/'+name+'.f32')
      if(!response.ok)throw Error(name)
      return new Float32Array(await response.arrayBuffer())
    }
    const methods=['bilinear','bfecc','inverse']
    let maxMean=0,maxPoint=0
    async function replay(name,n,repeated){
      const count=repeated?4:24
      const initial=await array(name+'-start')
      const sim=createAdvection(gl,n)
      const pairs=methods.map(()=>[sim.scalar(initial),sim.scalar()])
      const motion=sim.forcing()
      for(let i=1;i<=count;i++){
        if(!repeated||i===1)sim.upload(motion,await array(name+'-force-'+i))
        for(const [j,key] of methods.entries()){
          const pair=pairs[j]
          sim.update(key,pair[0],motion,pair[1])
          pair.reverse()
          if(repeated?i!==4:![1,8,16,24].includes(i))continue
          const glData=sim.read(pair[0])
          const cpu=await array(name+'-'+key+'-'+i)
          if(glData.length!==n*n||glData.length!==cpu.length)throw Error('Invalid payload')
          let total=0,peak=0,lo=Infinity,hi=-Infinity
          for(let k=0;k<cpu.length;k++){
            const v=glData[k],d=Math.abs(v-cpu[k])
            total+=d
            peak=Math.max(peak,d)
            lo=Math.min(lo,v)
            hi=Math.max(hi,v)
          }
          const mae=total/cpu.length
          const line=[session,name,n,key,i,mae,peak,lo,hi].join(',')
          if(!(mae<=.0001&&peak<=.01&&Number.isFinite(lo)&&Number.isFinite(hi)))throw Error('Advection mismatch '+line)
          fields.push(line)
          maxMean=Math.max(maxMean,mae)
          maxPoint=Math.max(maxPoint,peak)
        }
        check()
      }
      sim.dispose()
    }
    for(const name of ['movie','reverse','strong'])await replay(name,160,false)
    for(const n of sizes)await replay('n'+n,n,true)
    if(fields.length!==42)throw Error('Missing measurements')
    const out={renderer,maxMean,maxPoint,fields,times}
    if(checkOnly)return out

    const inputs=[]
    for(const n of sizes){
       const sim=createAdvection(gl,n)
       inputs.push({sim,n,start:sim.scalar(await array('n'+n+'-start')),
         motion:sim.forcing(await array('n'+n+'-force-1')),output:[sim.scalar(),sim.scalar()]})
    }
    const orders=['012','120','201','210','102','021']
    gl.getParameter(timer.GPU_DISJOINT_EXT)
    async function timeBatch(task,method){
       const {sim,start,motion,output}=task
       const query=gl.createQuery()
       gl.beginQuery(timer.TIME_ELAPSED_EXT,query)
       let current=start
       for(let j=0;j<draws;j++)current=sim.update(method,current,motion,output[j%2])
       gl.endQuery(timer.TIME_ELAPSED_EXT)
       gl.flush()
       const t=performance.now()
       while(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
          if(performance.now()-t>12000)throw Error('Timer timeout')
          await new Promise(resolve=>setTimeout(resolve,1))
       }
       if(gl.getParameter(timer.GPU_DISJOINT_EXT))throw Error('Disjoint clock')
       const elapsed=gl.getQueryParameter(query,gl.QUERY_RESULT)
       gl.deleteQuery(query)
       check()
       if(!Number.isSafeInteger(elapsed)||elapsed<=0)throw Error('Invalid timer sample')
       return elapsed
    }
    for(let j=-warmups;j<repeats;j++){
      const i=j+warmups
      for(const slot of (i+session)%2?[1,0]:[0,1]){
          const indices=orders[(i+3*slot+session*2)%orders.length]
          for(let pos=0;pos<methods.length;pos++){
             const m=methods[Number(indices[pos])]
             const ns=await timeBatch(inputs[slot],m)
             if(j>=0)times.push([session,sizes[slot],j,pos,m,ns].join(','))
          }
      }
    }
    for(const {sim} of inputs)sim.dispose()
    check()
    return out
  },{config,session,software,checkOnly})
  if(used.size!==files.size)throw Error('Incomplete payload')
  const {fields,times,...details}=result
  console.log(session,details,fields.length,'checks',times.length,'timings')
  sessions.push({browser:browser.version(),...details})
  queries.push(...times)
  rows.push(...fields)
 }finally{await browser.close()}
}
if(!checkOnly){
 const meta={...config,source:hash(code),inputs:hash(inputs),sessions}
 await writeFile(new URL('advect.json',folder),JSON.stringify(meta,null,2)+'\n')
 await writeFile(new URL('advect-fields.csv',folder),rows.join('\n')+'\n')
 await writeFile(new URL('advect-times.csv',folder),queries.join('\n')+'\n')
}
