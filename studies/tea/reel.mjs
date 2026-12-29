/** A silent camera study, captured from the same WebGL code as the playable scene. */
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {reel,cinematicLength} from '../../web/tea/lens.mjs'

const url=new URL('tea/',process.env.LAB_URL||'http://127.0.0.1:4178/')
assert.ok(['localhost','127.0.0.1'].includes(url.hostname))
const full=process.argv.includes('--render')
const folder=new URL('../../.local/tea/movie/'+(full?'frames/':'proof/'),import.meta.url)
await mkdir(folder,{recursive:true})
const fps=60, width=full?1920:1280, height=width*9/16
const {outputFiles}=await build({
  entryPoints:[fileURLToPath(new URL('../../web/tea/porcelain.js',import.meta.url))],
  format:'esm',bundle:true,target:'es2022',write:false,loader:{'.glsl':'text'}
})
const browser=await chromium.launch({channel:'chromium',args:['--ignore-gpu-blocklist','--enable-gpu']})
try{
  const p=await browser.newPage({viewport:{width,height}})
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-700))})
  await p.route(new URL('lens',url).href,route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><html lang="en"><title>Camera study</title><canvas></canvas>'}))
  await p.route(new URL('render.js',url).href,route=>route.fulfill({contentType:'text/javascript',body:outputFiles[0].text}))
  await p.goto(new URL('lens',url).href)
  await p.evaluate(async ()=>{
    const {porcelain}=await import('./render.js')
    window.room=await porcelain(document.querySelector('canvas'),{keep:true})
    room.resize(innerWidth,innerHeight)
  })
  for(let i=0;i<cinematicLength*fps;i+=full?1:16){
    const data=await p.evaluate(o=>{
      room.draw(o)
      return room.renderer.domElement.toDataURL('image/jpeg',.988)
    },reel(i/fps))
    assert.deepEqual(errors,[])
    assert.ok(data.startsWith('data:image/jpeg;base64,'))
    const bytes=Buffer.from(data.split(',')[1],'base64')
    await writeFile(new URL('frame'+String(i).padStart(4,'0')+'.jpg',folder),bytes)
    if(i%60===0)console.log(i,'/',cinematicLength*fps,new Date().toISOString())
  }
  await p.evaluate(()=>room.dispose())
  assert.deepEqual(errors,[])
}finally{await browser.close()}
