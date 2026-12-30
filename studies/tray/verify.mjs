// MIT · Optional browser interactions and language checks. No files written.
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'

const tags = ['en','ko','ja','zh-Hant','zh-Hans','fr','de','pt-BR','es']
const uri = new URL('index.html',import.meta.url)
const engine = process.argv.includes('--webkit') ? webkit : process.argv.includes('--firefox') ? firefox : chromium
const browser = await engine.launch()
const failures=[]
let states=0, elements=0, unchanged=0
try {
  const page = await browser.newPage({viewport:{width:320,height:800},hasTouch:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  page.on('request', request=>{if (request.url().split('?')[0]!==uri.href) failures.push(request.url())})
  page.on('pageerror', error=>failures.push(error.message))
  const go = async (tag,width,scale=200) => {
    await page.setViewportSize({width,height:800})
    await page.goto(uri.href+'?lang='+tag+'&w='+width+'#support')
    await page.evaluate(scale=>{document.documentElement.style.fontSize=scale+'%'},scale)
  }
  const id = name=>page.locator('#'+name)
  const read = ()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const tap = name=>id(name).tap()
  const choice = key=>page.locator('input[value="'+key+'"]').tap()
  const number = async name=>Number((await id(name).textContent()).split(' ')[0])
  const jump = async tag=>{
    const old=await read()
    await page.evaluate(()=>{window.pixelCheck=document.querySelector('canvas').toDataURL()})
    await id('locale').selectOption(tag)
    const updated=await read()
    assert.deepEqual({...old,lang:tag},updated)
    const url = new URL(page.url())
    assert.equal(url.searchParams.get('lang'),tag)
    assert.equal(url.searchParams.get('w'),String(page.viewportSize().width))
    assert.equal(url.hash,'#support')
    assert.ok(await page.evaluate(()=>window.pixelCheck===document.querySelector('canvas').toDataURL()))
    unchanged++
  }
  async function audit(tag,scale=200) {
    const status = await page.evaluate(({tag,scale})=>{
      const node=id=>document.getElementById(id), root=document.documentElement
      const t=JSON.parse(node('words').textContent)[tag]
      const data=JSON.parse(window.render_game_to_text())
      const issues=[]
      if(root.lang!==tag || document.title!==t.title+' · Realism Lab' || data.lang!==tag ||
        node('locale').value!==tag || node('locale').getAttribute('aria-label')!==t.language) issues.push('language')
      if(root.scrollWidth>innerWidth || parseFloat(getComputedStyle(root).fontSize)!==16*scale/100) issues.push('page width or size')
      if(/undefined|\{\w+\}|\[object Object\]/.test(document.body.innerText))issues.push('substitution')
      for(const item of document.querySelectorAll('[data-text]')) {
        if(item.textContent!==t[item.dataset.text])issues.push(item.dataset.text)
      }
      for(const item of document.querySelectorAll('[data-label]')) {
        if(item.getAttribute('aria-label')!==t[item.dataset.label])issues.push(item.dataset.label)
      }
      for(const c of data.cups) {
        const values=[...node(c.name).querySelectorAll('[data-value]')].map(v=>v.textContent)
        const label=c.volume>0?t.cross:data.time>=c.cue&&data.time>=c.clear?t.free:data.time>=c.clear?t.float:t.held
        if(values[0]!==c.cue+' ms'||values[1]!==c.clear+' ms'||values[2]!==label)issues.push('readings '+c.name)
      }
      const opened=data.time>=data.cups[2].cue+80
      if(!node('art').getAttribute('aria-label') || !node('caption').textContent ||
        !node('time').getAttribute('aria-valuetext').includes(String(data.time)) ||
        node('results').hidden===opened || node('playText').textContent!==t.play)issues.push('state')
      const selector='button,input,select,output,label,.status>span,summary,legend,a,strong,h1,h2,p,figcaption,[data-text]'
      const visible=[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length)
      for(const el of visible) {
        if(el.closest('.heads') && getComputedStyle(el.closest('.heads')).position==='absolute')continue
        const r=el.getBoundingClientRect()
        const target=el.matches('button,select,label,summary,input[type=range]')
        if(r.x<-.5 || r.right>innerWidth+.5 || el.scrollWidth>el.clientWidth+1 ||
          el.scrollHeight>el.clientHeight+1 || (target && (r.width<40||r.height<40))) {
          issues.push([el.outerHTML.slice(0,86),r.x,r.width,r.height,el.scrollWidth,el.scrollHeight])
        }
        if(el.matches('select')) {
          const ctx=document.createElement('canvas').getContext('2d')
          const css=getComputedStyle(el)
          ctx.font=css.font
          const w=el.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-17
          if(ctx.measureText(el.selectedOptions[0].textContent).width>w+.5)issues.push('native selector label')
        }
      }
      return {issues,count:visible.length,view:data.view,width:innerWidth}
    },{tag,scale})
    assert.deepEqual(status.issues,[],[tag,status.width,scale,status.view].join(' · '))
    states++
    elements+=status.count
  }

  await go('invalid',320)
  assert.equal((await read()).lang,'en')
  for(const [i,tag] of tags.entries()) {
    const next=tags[(i+1)%tags.length]
    for(const width of [320,375]) {
      await go(tag,width)
      const start=await read()
      assert.equal(start.time,65)
      assert.equal(start.playing,false)
      assert.equal(start.cups[2].volume,535.9375)
      await page.locator('summary').tap()
      await audit(tag)
      await tap('hold')
      await audit(tag)
      await choice('last')
      assert.equal(await number('early'),0)
      assert.equal((await read()).cups[2].cue,90)
      await tap('inspect')
      assert.equal((await read()).time,210)
      assert.deepEqual(await Promise.all(['matches','bad','errors'].map(number)),[128,100,200])
      await audit(tag)
      await jump(next)
      await audit(next)
      await jump(tag)
      await choice('stock')
      assert.equal(await number('errors'),0)
      await choice('veneer')
      assert.equal(await number('errors'),256)
      await tap('carry')
      assert.equal(await number('errors'),0)
      await audit(tag)
      await choice('solid')
      await tap('carry')
      await choice('room')
      assert.deepEqual(await Promise.all(['matches','bad','errors'].map(number)),[9,6,198])
      await tap('rear')
      await tap('flat')
      await audit(tag)
      await tap('start')
      assert.equal((await read()).time,0)
      await choice('parallel')
      await choice('stage')
      assert.equal(await number('early'),40)
      assert.equal(await number('late'),40)
      await id('time').press('PageUp')
      assert.ok((await read()).time>0)
      await id('time').press('Home')
      await tap('teeth')
      await audit(tag)
      await choice('bar')
      await choice('all')
      assert.equal(await number('early'),0)
      assert.equal(await number('late'),0)
      await id('time').press('End')
      assert.equal((await read()).time,210)
      await audit(tag)
    }
  }
  await go('ko',1320,100)
  await id('play').press('Space')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).time>2)
  await id('play').press('Space')
  const paused=await read()
  assert.ok(!paused.playing && paused.time>0 && paused.time<210)
  await jump('en')
  await tap('play')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).time===210)
  assert.ok(!(await read()).playing)
  await audit('en',100)
  assert.deepEqual(failures,[])
  console.log(engine.name(),browser.version(),tags.length,'languages,',states,'screens,',
    elements,'element checks and',unchanged,'unchanged images after language switches.')
} finally {await browser.close()}
