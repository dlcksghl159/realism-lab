/** Check the portable page or the served copy. Keep images in memory. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from '../../../tests/engines.mjs'
import { opening, duration, frameAt, parseRoute, route } from './model.mjs'

const path=name=>new URL(name,import.meta.url)
const file=process.argv.includes('--file')
const skill=path('../../../skills/realism-lab/scripts/footing.html')
const target=file?skill:new URL('footing/',process.env.LAB_URL || 'http://127.0.0.1:4196/')
const lf=s=>s.replaceAll('\r\n','\n')
const html=lf(await readFile(skill,'utf8'))
assert.ok(html===lf(await readFile(path('../../../docs/footing/index.html'),'utf8')))
assert.equal((html.match(/data:image\/png;base64,/g)||[]).length,2)
assert.ok(Buffer.byteLength(html)<320000)
const languages=['en','ko','ja','zh-Hans','zh-Hant','fr','de','es','pt-BR']
const errors=[],requests=[]
const browser=await openBrowser({channel:'chromium'})
const inspect=p=>p.evaluate(()=>JSON.parse(render_game_to_text()))
const move=(p,ms)=>p.evaluate(delta=>advanceTime(delta),ms)

async function page(hash='',{mobile=false,controlled=false}={}) {
  const p=await browser.newPage({
    hasTouch:mobile,reducedMotion:'reduce',offline:file && engine!=='webkit',
    viewport:mobile?{width:390,height:844}:{width:1280,height:850},
  })
  p.setDefaultTimeout(12000)
  p.on('pageerror',error=>errors.push(error.message))
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,160))})
  p.on('request',r=>{
    if(r.method()!=='GET' || (!r.url().startsWith('data:') && r.url().split('#')[0]!==target.href))
      requests.push(r.url())
  })
  await p.route(/^https?:/i,r=>r.request().url().split('#')[0]===target.href?r.continue():r.abort())
  await p.addInitScript(()=>{
    // Exercise copy and fallback without changing the system clipboard.
    Object.defineProperty(navigator,'clipboard',{value:{async writeText(text) {
      if(window.deny) throw Error('Denied in test')
      window.copiedLink=text
    }}})
  })
  if(controlled) await p.addInitScript(()=>{
    const jobs=new Map()
    let time=20,id=0
    Object.defineProperty(performance,'now',{value:()=>time})
    window.requestAnimationFrame=cb=>{jobs.set(++id,cb);return id}
    window.cancelAnimationFrame=k=>jobs.delete(k)
    window.deliver=ms=>{
      time+=ms
      const queue=[...jobs.values()]
      jobs.clear()
      for(const cb of queue) cb(time)
    }
  })
  const response=await p.goto(target.href+hash,{waitUntil:'load'})
  if(!file) assert.ok(lf(await response.text())===html,'Served HTML differs')
  await p.locator('body[data-ready]').waitFor({state:'attached'})
  assert.equal(await p.evaluate(()=>document.body.hasAttribute('data-running')),false)
  return p
}

function routes() {
  for(let q=0;q<=24;q++) {
    assert.equal(frameAt(q*duration/24),q)
    if(q>0) assert.equal(frameAt(q*duration/24-.001),q-1)
  }
  for(const broken of ['#en/Run/X/6/room','#en/Run/C/25/body','#ko/Run/C/3/room/autoplay',
    '#de/Run/B/6/room/reveal/guess-A','#es/Run/A/6/picture/left/left','#ja/Run/A/6/picture/guess-X'])
    assert.deepEqual(parseRoute(broken).state,opening())
  let count=0
  for(const action of ['Run','Rest'])
  for(const take of 'ABC')
  for(let frame=0;frame<=24;frame++)
  for(const camera of ['room','body','picture'])
  for(const facing of [-1,1])
  for(const slide of [false,true])
  for(const native of [false,true])
  for(const result of [false,null,'A','B','C']) {
    const state={action,take,frame,camera,facing,slide,native,shown:result!==false,guess:result||null}
    const lang=languages[count++%languages.length]
    assert.deepEqual(parseRoute(route(lang,state)),{lang,state})
  }
  return count
}

async function landmarks(){
  const p=await page()
  const keys={Rest:[],Run:[]}
  const [cols,...rows]=lf(await readFile(path('../../../studies/thimble/mooring/keys.tsv'),'utf8'))
    .trim().split('\n').map(s=>s.split('\t'))
  for(const row of rows) {
    const pose=Object.fromEntries(cols.map((k,i)=>[k,Number(row[i])]))
    if(pose.quarter>=0 && pose.quarter<96 && pose.quarter%4===0)
      keys[row[0]][pose.quarter/4]=pose
  }
  const n=await p.evaluate(source=>{
    const el=id=>document.getElementById(id),click=id=>el(id).click()
    const check=(value,label)=>{if(!value) throw Error(label+' '+render_game_to_text())}
    const close=(a,b,label)=>check(Number.isFinite(a) && Math.abs(a-b)<.00001,label+' '+a+' vs '+b)
    const s=()=>JSON.parse(render_game_to_text())
    const jump=q=>{el('seek').value=q;el('seek').dispatchEvent(new Event('input'))}
    const select=cam=>{el('camera').value=cam;el('camera').dispatchEvent(new Event('change'))}
    advanceTime(0)
    let n=0
    for(const facing of [1,-1]) {
      click('reset')
      if(facing<0) {click('left');click('slide');select('picture')}
      for(const action of ['Rest','Run']) {
        click(action.toLowerCase())
        click('reveal')
        const ys=source[action].map(row=>row.jointY)
        const rest=action==='Rest'
        for(const take of 'ABC') {
          document.querySelector('[data-take="'+take+'"]').click()
          for(let q=0;q<=24;q++) {
            jump(q)
            const a=s(),freeze=take==='B',pulse=take===(rest?'A':'C')
            const drawing=freeze?0:q%24,pose=source[action][drawing]
            const shift=pulse && q<12?6*Math.sin(q*Math.PI/12)**2:0
            const table=facing<0?q:0
            const body=table+(rest?0:2.25*q*facing)
            const x=body+shift*facing,y=-shift/5
            const pan=facing>0?0:x,panY=facing>0?0:y
            check(a.shown && a.answer===(rest?'C':'A') && a.take===take,'Revealed choice')
            check(a.frame===q && a.drawing===drawing,'Drawing')
            close(a.body.x,body,'Body')
            close(a.origin.x,x,'Placement')
            close(a.origin.y,y,'Vertical placement')
            close(a.desk,table,'Desk')
            close(a.pan[0],pan,'Horizontal camera')
            close(a.pan[1],panY,'Vertical camera')
            close(a.hip.y,pose.jointY+y,'Hip')
            close(a.hipRange,freeze?0:Math.max(...ys)-Math.min(...ys),'Hip range')
            close(a.rootGap,Math.hypot(shift,y),'Body error')
            close(a.peakRootGap,pulse?Math.hypot(6,1.2):0,'Peak body error')
            const expected=rest?{near:7.37,far:-1.13}:q===24?{near:63}:q<=8?{near:9}:
              q>=12 && q<=20?{far:36}:{}
            const distance=[]
            check(a.soles.length===Object.keys(expected).length,'Support count')
            for(const boot of ['near','far']) {
              const bx=x+facing*pose[boot+'X'],by=y+pose[boot+'Y']
              close(a[boot].x,bx,'Boot X')
              close(a[boot].y,by,'Boot Y')
              close(a[boot].z,pose[boot+'Z'],'Lane')
              close(a[boot].u,400+(bx-pan+7)*1.875,'Projection X')
              close(a[boot].v,225+(47+panY-by)*1.875,'Projection Y')
              if(!(boot in expected)) continue
              const sample=a.soles.find(v=>v.which===boot)
              const mark=table+facing*expected[boot]
              close(sample.target.x,mark,'Desk anchor')
              close(sample.target.y,0,'Desk height')
              close(sample.target.z,pose[boot+'Z'],'Desk lane')
              close(sample.distance,Math.hypot(bx-mark,by),'Boot gap')
              distance.push(Math.hypot(bx-mark,by))
            }
            if(distance.length) close(a.bootGap,Math.max(...distance),'Displayed gap')
            else check(a.bootGap===null,'No stance')
            n++
          }
        }
      }
    }
    return n
  },keys)
  await p.close()
  assert.equal(n,300)
  return n
}

async function pictures() {
  const p=await page('#en',{controlled:true})
  const count=await p.evaluate(()=>{
    const el=id=>document.getElementById(id), click=id=>el(id).click()
    const s=()=>JSON.parse(render_game_to_text())
    const canvas=el('scene'),ctx=canvas.getContext('2d')
    const pixels=()=>new Uint32Array(ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer)
    const take=letter=>document.querySelector('[data-take="'+letter+'"]').click()
    const diff=(a,b)=>{
      if(a.length!==b.length) throw Error('Size mismatch')
      let n=0
      for(let i=0;i<a.length;i++) n+=a[i]!==b[i]
      return n
    }
    const check=(test,explanation)=>{if(!test)throw Error(explanation)}
    const opening=pixels()
    deliver(2000)
    check(!s().playing && !s().shown && diff(opening,pixels())===0,'Initially paused')
    click('play')
    deliver(399)
    check(s().frame===5 && s().playing,'First six drawings')
    deliver(1)
    check(s().frame===6 && s().elapsed===400 && s().playing,'Quarter cycle')
    const pulse=pixels()
    take('B')
    check(!s().playing && s().frame===6 && !diff(opening,pixels()),'Frozen pose')
    take('C')
    const clean=pixels()
    const count=[diff(clean,opening),diff(clean,pulse),diff(pulse,opening)]
    check(count.every(n=>n>60),'Visible changes')
    take('A')
    check(diff(pixels(),pulse)===0,'Switch and return')
    click('check')
    const marked=pixels()
    check(diff(marked,pulse)>10000,'Enlargement on reveal')
    check(s().guess==='A' && s().answer==='C' && s().frame===6,'Checked answer')
    click('hide')
    check(!s().shown && diff(pixels(),pulse)===0,'Remove guide')
    click('play')
    deliver(1200)
    check(!s().playing && s().frame===24 && diff(opening,pixels())===0,'Same endpoints')
    click('play')
    deliver(333)
    click('play')
    deliver(400)
    check(!s().playing && s().frame===4 && s().elapsed===333,'Pause')
    click('play')
    deliver(67)
    check(s().frame===6 && diff(pulse,pixels())===0,'Resume')
    window.dispatchEvent(new Event('blur'))
    deliver(1200)
    check(s().frame===6 && !s().playing,'Blur')
    click('run')
    check(s().frame===0 && !s().shown && !s().playing,'Change action')
    const first=pixels()
    click('play')
    deliver(1600)
    check(s().frame===24 && s().drawing===0 && s().travel===54 && diff(first,pixels())>80,'Stride')
    click('reset')
    check(diff(opening,pixels())===0,'Reset')
    return count
  })
  await p.close()
  return count
}

async function controls() {
  const start='#ko/Run/C/6/picture/slide/left/reveal'
  const p=await page(start,{mobile:true})
  const s=()=>inspect(p), tap=id=>p.locator('#'+id).tap()
  const chosen=await s()
  assert.equal(chosen.lang,'ko')
  assert.equal(chosen.kind,'pulse')
  assert.equal(chosen.frame,6)
  assert.equal(chosen.origin.x,-13.5)
  assert.equal(chosen.body.x,-7.5)
  assert.equal(chosen.origin.u,413.125)
  assert.equal(chosen.bootGap,6.118823)
  assert.equal(chosen.desk,6)
  assert.equal(chosen.guess,null)
  assert.ok((await p.inputValue('#url')).endsWith(start))
  await move(p,0)
  await tap('scene')
  await move(p,400)
  assert.equal((await s()).frame,12)
  await tap('scene')
  const paused=await s()
  assert.equal(paused.playing,false)
  assert.equal(paused.origin.u,chosen.origin.u)
  assert.equal(paused.bootGap,0)
  await tap('hide')
  await tap('reveal')
  assert.equal((await s()).frame,6)
  await p.selectOption('#camera','body')
  const body=await s()
  assert.equal(body.origin.u,401.875)
  assert.equal(body.bootGap,chosen.bootGap)
  await p.selectOption('#camera','room')
  assert.equal((await s()).origin.u,387.8125)
  await tap('native')
  const measures=await p.evaluate(()=>{
    const c=document.getElementById('scene')
    return [c.width,c.height,c.clientWidth,c.clientHeight]
  })
  assert.deepEqual(measures,[160,90,160,90])
  assert.equal((await s()).bootGap,chosen.bootGap)
  await tap('native')
  await tap('reset')
  await p.focus('#scene')
  await p.keyboard.press('Space')
  for(let i=0;i<24;i++) await move(p,1000/60)
  assert.equal((await s()).frame,6)
  await p.keyboard.press('Escape')
  await move(p,2000)
  assert.equal((await s()).frame,6)
  await p.keyboard.press('ArrowRight')
  assert.equal((await s()).frame,7)
  await p.keyboard.press('ArrowLeft')
  assert.equal((await s()).frame,6)
  await p.keyboard.press('End')
  assert.equal((await s()).frame,24)
  await p.keyboard.press('Home')
  assert.equal((await s()).frame,0)
  await p.keyboard.press('c')
  await tap('check')
  const success=await s()
  assert.equal(success.answer,'C')
  assert.equal(success.guess,'C')
  assert.equal(success.bootGap,0)
  assert.ok(success.hipRange>1)
  await p.keyboard.press('b')
  const frozen=await s()
  assert.equal(frozen.kind,'freeze')
  assert.equal(frozen.hipRange,0)
  assert.equal(frozen.bootGap,0)
  assert.equal(frozen.guess,'C')
  await p.selectOption('#lang','pt-BR')
  const current=await s()
  assert.equal(current.lang,'pt-BR')
  assert.equal(current.frame,6)
  assert.equal(current.take,'B')
  assert.equal(current.guess,'C')
  const hash='#pt-BR/Rest/B/6/room/guess-C'
  assert.equal(new URL(await p.inputValue('#url')).hash,hash)
  await p.locator('summary').tap()
  await tap('copy')
  assert.equal(await p.evaluate(()=>window.copiedLink),await p.inputValue('#url'))
  await p.evaluate(()=>{window.deny=true})
  await tap('copy')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'url')
  await p.keyboard.press('a')
  assert.equal((await s()).take,'B')
  await p.evaluate(()=>{location.hash='#it/Run/Z/900/body'})
  await p.waitForFunction(()=>document.documentElement.lang==='en')
  assert.equal((await s()).frame,0)
  await p.evaluate(link=>{location.hash=link},hash)
  await p.waitForFunction(()=>document.documentElement.lang==='pt-BR')
  assert.deepEqual(await s(),current)
  await tap('hide')
  await p.focus('#seek')
  await p.keyboard.press('ArrowRight')
  assert.equal((await s()).frame,7)
  await tap('next')
  await tap('back')
  assert.equal((await s()).frame,7)
  await p.close()
}

async function drags() {
  const p=await page('#de/Run/C/6/body/slide')
  await move(p,0)
  await p.evaluate(()=>{
    const scene=document.getElementById('scene')
    scene.addEventListener('pointerdown',e=>{window.activePointer=e.pointerId})
  })
  const mouse=p.mouse
  const start=async()=>{
    const b=await p.locator('#scene').boundingBox()
    await mouse.move(b.x+b.width*.38,b.y+b.height*.5)
    await mouse.down()
    await mouse.move(b.x+b.width*.63,b.y+b.height*.5,{steps:3})
    assert.equal((await inspect(p)).frame,12)
  }
  for(const what of ['escape','blur','release','cancel','resize','other']) {
    await start()
    if(what==='escape') await p.keyboard.press('Escape')
    if(what==='blur') await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
    if(what==='cancel') await p.evaluate(()=>document.getElementById('scene')
      .dispatchEvent(new PointerEvent('pointercancel',{pointerId:window.activePointer})))
    if(what==='release') {
      await p.evaluate(()=>document.getElementById('scene').releasePointerCapture(window.activePointer))
      await mouse.move(2,2)
    }
    if(what==='resize') {
      await p.setViewportSize({width:1070,height:728})
      await p.waitForFunction(()=>JSON.parse(render_game_to_text()).frame===6)
    }
    if(what==='other') await p.evaluate(()=>document.getElementById('scene')
      .dispatchEvent(new PointerEvent('pointerdown',{pointerId:405,isPrimary:false})))
    await mouse.up()
    const s=await inspect(p)
    assert.equal(s.frame,6,what)
    assert.equal(s.playing,false,what)
  }
  await start()
  await mouse.up()
  assert.equal((await inspect(p)).frame,12)
  assert.equal((await inspect(p)).playing,false)
  await p.focus('#scene')
  if(await p.evaluate(()=>!!document.fullscreenEnabled)) {
    await p.keyboard.press('f')
    await p.waitForFunction(()=>document.fullscreenElement && document.getElementById('full').getAttribute('aria-pressed')==='true')
    await p.keyboard.press('f')
    await p.waitForFunction(()=>!document.fullscreenElement && document.getElementById('full').getAttribute('aria-pressed')==='false')
  }
  await p.close()
}

async function layouts() {
  const p=await page('#en')
  const widths=[280,320,366,390,440,540,640,740,840,929,1000,1120,1280,1460]
  const errors=[]
  for(const width of widths) {
    await p.setViewportSize({width,height:width<800?764:880})
    const issues=await p.evaluate(languages=>{
      const answer=[],doc=document.documentElement
      const el=id=>document.getElementById(id)
      const box=n=>n.getBoundingClientRect()
      const name=n=>n.id || n.dataset.t || n.className || n.tagName
      let lang,mode,zoom
      function flag(...why) {
        if(answer.length<6) answer.push([lang,mode,zoom,...why])
      }
      function inspect() {
        if(doc.scrollWidth>doc.clientWidth+1) flag('Page width',doc.scrollWidth,doc.clientWidth)
        for(const node of document.querySelectorAll(
          'h1,h2,h3,dt,dd,.bench,.pattern,.transport,.stepper,button,select,summary,label,p:not(.sr),input,textarea,output,canvas,#copied,.share,.key,.brand,.explain'
        )) {
          const r=box(node)
          if(!r.width || !r.height || node.classList.contains('sr')) continue
          if(r.left<-.5 || r.right>doc.clientWidth+.5 ||
             node.scrollWidth>node.clientWidth+2 || node.scrollHeight>node.clientHeight+2)
            flag(name(node),node.clientWidth,node.scrollWidth,node.clientHeight,node.scrollHeight)
        }
        function neighbours(selector) {
          const list=[...document.querySelectorAll(selector)].filter(n=>box(n).width>0)
          for(let i=0;i<list.length;i++) for(let j=0;j<i;j++) {
            const a=box(list[i]),b=box(list[j])
            if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 &&
               Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
              flag('Overlap',name(list[i]),name(list[j]))
          }
        }
        neighbours('header>*,#stage>*,details')
        neighbours('.transport button,.transport input,#counter,.bench>*,#scene')
        neighbours('.pattern button,.pattern p:not(.sr),.pattern h2,#proof dl')
        neighbours('.share>*')
      }
      el('notes').open=true
      for(lang of languages) {
        el('lang').value=lang
        el('lang').dispatchEvent(new Event('change'))
        for(mode of ['Rest','Run']) {
          el(mode.toLowerCase()).click()
          if(mode==='Run') {
            document.querySelector('[data-take=C]').click()
            el('reveal').click()
            el('camera').value='picture'
            el('camera').dispatchEvent(new Event('change'))
          }
          for(zoom of ['100%','200%']) {
            doc.style.fontSize=zoom
            inspect()
          }
          doc.style.fontSize=''
        }
      }
      return answer
    },languages)
    if(issues.length) errors.push([width,issues])
  }
  await p.close()
  if(errors.length) console.log(JSON.stringify(errors.slice(0,4)))
  assert.equal(errors.length,0,'Localized layout')
  return widths.length*languages.length*4
}
try {
  console.log(engine,file?'offline':'served',routes(),'routes')
  console.log(await landmarks(),'pose checks')
  console.log('Changed pixels',await pictures())
  await controls()
  await drags()
  console.log('Touch, keys, camera, native size, links, drag recovery')
  console.log(await layouts(),'localized layouts')
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[])
} finally {
  await browser.close()
}
