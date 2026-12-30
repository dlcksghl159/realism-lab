// Optional browser integration. --capture places fresh evidence in ignored scratch space.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {deflateRawSync,inflateRawSync} from 'node:zlib'
import {chromium} from 'playwright'

const root=new URL('./',import.meta.url)
const scratch=new URL('../../.local/landfall/',root)
const capture=process.argv.includes('--capture')
const reference=JSON.parse(execFileSync('python',['-B','-S',fileURLToPath(new URL('check.py',root)),'--browser'],
  {encoding:'utf8',maxBuffer:2*1024*1024}))
const languages=['en','ko','ja','zh-Hans','zh-Hant','es','pt-BR','de','fr']
const errors=[]
if(capture)mkdirSync(scratch,{recursive:true})

async function motion(page) {
  return page.evaluate(animation=>{
    let frames=0
    for(const [scene,mode,f,samples] of animation) {
      const clip=Flight.clip(scene,mode,f)
      for(const [i,ref] of samples.entries()) {
        const p=clip.ticks[i], q=p.now
        const values=[q.actor,q.offset,q.root,q.turn,q.phase,q.lead,q.breast,p.pos[0],p.pos[2],p.body,p.mount,p.spread]
        if(!values.every((v,j)=>Math.abs(v-ref[j])<1e-6))throw Error([scene,mode,f,i,ref,values].join(' '))
        frames++
      }
    }
    return frames
  },reference.animation)
}

async function measure(page) {
  await page.evaluate(([w,h])=>{
    const c=document.createElement('canvas')
    c.width=w; c.height=h
    const count=w*h
    const code=n=>n===14?2:n===16?3:n===12?4:n>=10?1:0
    const one=(scene,mode,tick,cam)=>{
      const pose=Flight.clip(scene,mode).ticks[tick]
      const render=Island.draw(c,pose,cam)
      const [x,y,z]=render.origin
      const yaw=Math.atan2(render.pin[0]-x,render.pin[2]-z)*180/Math.PI
      if(Math.abs(Math.sin((yaw-pose.body)*Math.PI/360))>1e-6 || Math.abs(y-.793)>1e-6) {
        throw Error('Breast pin axis changed')
      }
      const id=render.id.slice(),data=c.getContext('2d').getImageData(0,0,w,h)
      return {id,tip:render.project(render.tip),rgb:new Uint32Array(data.data.buffer)}
    }
    window.pair=([scene,a,b,tick,cam])=>{
      const u=one(scene,a,tick,cam),v=one(scene,b,tick,cam)
      const bytes=new Uint8Array(count),areas=[[0,0,0,0,0],[0,0,0,0,0]]
      let xor=0,rgb=0
      for(let j=0;j<count;j++){
        const p=code(u.id[j]),q=code(v.id[j]),changed=u.rgb[j]!==v.rgb[j]
        if(Boolean(p)!==Boolean(q))xor++
        if(changed)rgb++
        areas[0][p]++
        areas[1][q]++
        bytes[j]=p+(q<<3)+(changed?64:0)
      }
      const shift=Math.hypot(u.tip[0]-v.tip[0],u.tip[1]-v.tip[1])
      let text=''
      for(let i=0;i<count;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192))
      return {text:btoa(text),metrics:[shift.toFixed(6),xor,rgb,...[2,3,4].flatMap(k=>areas.map(r=>r[k]))]}
    }
  },reference.size)
  const views=['scene a b tick view tip_shift_px outline_xor rgb_changes beak_a beak_b letter_a letter_b pin_a pin_b'.split(' ').join('\t')]
  const masks=['shot\tdeflate_base64']
  const read=file=>readFileSync(new URL(file,root),'utf8').replaceAll('\r','')
  const saved=capture?null:new Map(read('masks.tsv').trim().split('\n').slice(1).map(line=>line.split('\t')))
  for(const cam of [0,1,2]) for(const row of reference.tests) {
    const test=[...row,cam], key=test.join('-')
    const {text,metrics}=await page.evaluate(test=>window.pair(test),test)
    const raw=Buffer.from(text,'base64')
    if(capture)masks.push(key+'\t'+deflateRawSync(raw,{level:9}).toString('base64'))
    else assert(raw.equals(inflateRawSync(Buffer.from(saved.get(key),'base64'))),key)
    views.push([...test,...metrics].join('\t'))
  }
  const results=views.join('\n')+'\n'
  if(capture) {
    writeFileSync(new URL('views.tsv',scratch),results)
    writeFileSync(new URL('masks.tsv',scratch),masks.join('\n')+'\n')
    for(const [name,mode] of [['landing','guard'],['opposite','offset']]) {
      const data=await page.evaluate(mode=>{
        const c=document.createElement('canvas')
        c.width=2496; c.height=1362
        Island.draw(c,Flight.clip('jump',mode).ticks[0])
        const final=document.createElement('canvas')
        final.width=1248; final.height=681
        const g=final.getContext('2d')
        g.imageSmoothingQuality='high'
        g.drawImage(c,0,0,final.width,final.height)
        return final.toDataURL('image/webp',.9)
      },mode)
      assert(data.startsWith('data:image/webp;base64,'))
      writeFileSync(new URL(name+'.webp',scratch),Buffer.from(data.split(',')[1],'base64'))
    }
  } else assert.equal(results,read('views.tsv'))
  return views.length-1
}

async function controls(page) {
  const val=id=>page.locator('#'+id).inputValue()
  const select=(id,key)=>page.selectOption('#'+id,key)
  const press=key=>page.locator('#art').press(key)
  const snapshot=()=>page.locator('#art').evaluate(c=>{
    window.prior=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
  })
  const equal=()=>page.locator('#art').evaluate(c=>
    new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
      .every((p,i)=>p===window.prior[i]))
  assert.equal(await val('language'),'ko')
  assert.equal(await val('scene'),'source')
  assert.equal(await val('camera'),'1')
  assert.equal(await val('progress'),'0')
  await snapshot()
  await press('b')
  assert(await equal())
  await press('a')
  await press('ArrowRight')
  assert.equal(await val('progress'),'1')
  await press('ArrowLeft')
  assert(await equal())
  await page.locator('#progress').press('End')
  await page.click('#back')
  assert.equal(await val('progress'),'23')
  await page.click('#play')
  await page.waitForFunction(()=>document.getElementById('progress').value==='24')
  await page.click('#before')
  await page.click('#play')
  await page.waitForFunction(()=>Number(document.getElementById('progress').value)>1)
  await page.click('#play')
  const t=await val('progress')
  assert(+t>1 && +t<24)
  await page.click('#zero')
  await page.click('#next')
  await select('camera','2')
  await select('fraction','0.5')
  await press('b')
  await snapshot()
  for(const lang of languages) {
    await select('language',lang)
    assert(await equal())
    assert.equal(await val('progress'),'1')
    assert.equal(await val('camera'),'2')
    assert.equal(await val('fraction'),'0.5')
    assert.equal(await page.locator('#b').getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('html').getAttribute('lang'),lang)
    assert.equal(new URL(page.url()).searchParams.get('lang'),lang)
  }
  await select('language','en')
  await select('scene','frame')
  await snapshot()
  await page.click('#b')
  assert(!await equal())
  await select('fraction','1')
  await snapshot()
  await page.click('#a')
  assert(await equal())
  await select('fraction','0.25')
  await select('scene','wing')
  const angle=()=>page.locator('#facts dd').nth(6).textContent()
  assert.equal(await angle(),'12°')
  await page.click('#b')
  assert.equal(await angle(),'54°')
  await select('scene','denied')
  assert.equal(await val('progress'),'8')
  assert.equal(new URL(page.url()).hash,'#denied')
}

async function layouts(page) {
  let checked=0
  for(const width of [320,375,768,1024,1400]) {
    await page.setViewportSize({width,height:800})
    const result=await page.evaluate(locales=>{
      const doc=document.documentElement
      const labels=JSON.parse(document.getElementById('words').textContent)
      const select=(key,value)=>{
        const f=document.getElementById(key)
        f.value=value
        f.dispatchEvent(new Event('change'))
      }
      let n=0
      const bad=[]
      document.querySelector('details').open=true
      for(const [i,key] of Object.keys(Landing.choices).entries()) {
        select('scene',key)
        for(const scale of [100,200]) {
          doc.style.fontSize=scale+'%'
          for(const lang of locales) {
            select('language',lang)
            const tag=[innerWidth,scale,key,lang].join('/')
            if(doc.scrollWidth>doc.clientWidth+1)bad.push(tag+' page')
            if(document.getElementById('sceneText').textContent!==labels[lang].scenes[i])bad.push(tag+' name')
            if(/undefined|NaN|\{[tgmebwp]\}/.test(document.body.innerText))bad.push(tag+' copy')
            for(const el of document.querySelectorAll('button,.select,h1,h2,p,summary,.numbers>div,.line,.reading')) {
              if(el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2) {
                bad.push(tag+' '+(el.id||el.tagName))
              }
            }
            n++
          }
        }
      }
      return {n,bad}
    },languages)
    checked+=result.n
    errors.push(...result.bad)
  }
  return checked
}

const browser=await chromium.launch()
try {
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1140,height:820}})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('request',r=>{if(!r.url().startsWith(root.href))errors.push(r.url())})
  await page.goto(new URL('index.html?lang=ko#source',root).href)
  console.log('Matched',await motion(page),'numerical frames.')
  console.log(capture?'Captured':'Matched',await measure(page),'pairs of renders.')
  await controls(page)
  console.log('Exercised playback, camera, choices, phase, keyboard and live language changes.')
  console.log('Checked',await layouts(page),'layouts.')
  assert.deepEqual(errors.slice(0,25),[])
} finally {
  await browser.close()
}
