// Optional integration check. Uses only the repository's local Playwright and Chromium.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'

const root = new URL('./',import.meta.url)
const trace = JSON.parse(execFileSync('python',[
  '-B','-S',fileURLToPath(new URL('check.py',root)),'--browser'
], {encoding:'utf8', maxBuffer:4*1024*1024}))

const errors = []
const browser = await chromium.launch()
try {
  const page = await browser.newPage({offline:true, reducedMotion:'reduce',viewport:{width:980,height:870}})
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => {
    if (!r.url().startsWith(root.href)) errors.push(r.url())
  })
  await page.goto(new URL('index.html?lang=ko#narrow',root).href)
  const value = selector => page.locator(selector).inputValue()
  // Compare all RGBA bytes when changing language, time or variant.
  const remember = () => page.locator('#lane').evaluate(c => {
    window.proof = new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
  })
  const unchanged = () => page.locator('#lane').evaluate(c => {
    const pixels = new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
    return pixels.every((p,i) => p === window.proof[i])
  })
  assert.equal(await value('#locale'), 'ko')
  assert.equal(await value('#lesson'), 'narrow')
  assert.equal(await value('#time'), '70')
  await remember()
  if (process.argv.includes('--capture')) {
    const still = await page.locator('#lane').evaluate(source => {
      const c = document.createElement('canvas')
      c.width = source.width * .75
      c.height = source.height * .75
      const g = c.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(source, 0, 0, c.width, c.height)
      return c.toDataURL('image/webp',.88)
    })
    assert(still.startsWith('data:image/webp;base64,'))
    writeFileSync(new URL('kiln.webp',root), Buffer.from(still.split(',')[1], 'base64'))
  }
  const tested = await page.evaluate(rows => {
    let frames = 0, occupied = 0
    const canvas = document.createElement('canvas')
    canvas.width = 1664
    canvas.height = 688
    const c = canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    function paint(pass, frame) {
      KilnArt.render(canvas, pass, frame)
      return new Uint32Array(c.getImageData(336,221,1120,246).data.buffer)
    }
    for (const [key,ref] of Object.entries(rows)) {
      const [run, mode, k, source, store] = key.split('-')
      const pass = Tracks.roll(run, mode, Number(k), source, store)
      if (JSON.stringify(pass.events) !== JSON.stringify(ref.events)) throw Error('event ' + key)
      if (ref.frames.length !== pass.end + 1) throw Error('cut ' + key)
      for (let t = 0; t <= pass.end; t++) {
        const frame = Tracks.frame(pass, t)
        const observed = String.fromCharCode(...frame.ink.map(a => 65 + a))
        if (observed !== ref.frames[t]) throw Error('frame ' + key + ' at ' + t)
        frames++
      }
      // At 7 m the cart has cleared the entire requested strip. Compare
      // each 32 x 54 patch with the very same render after withholding ink.
      const last = Tracks.frame(pass, pass.end)
      if (last.x !== 700) throw Error('axle ' + key)
      const ink = paint(pass, last)
      const bare = paint(pass, {...last,ink:Array(70).fill(0)})
      last.ink.forEach((alpha,i) => {
        const start = (i%35)*32 + (i>=35 ? 192*1120 : 0)
        let changed = 0
        for (let y=0; y<54; y++) {
          const offset = start + 1120*y
          for (let x=offset; x<offset+32; x++) if (ink[x] !== bare[x]) changed++
        }
        if ((changed > 0) !== (alpha > 0)) throw Error('paint ' + key + ' cell ' + i)
        if (changed) occupied++
      })
    }
    return {passes:Object.keys(rows).length,frames,occupied}
  },trace)
  console.log(tested)

  const languages = ['en','ko','ja','zh-Hant','zh-Hans','fr','de','pt-BR','es']
  const lang = code => page.selectOption('#locale',code)
  const choose = key => page.selectOption('#lesson',key)
  const values = id => page.locator('#'+id+' .value').allTextContents()
  assert.equal(await value('#time'), '70')
  await lang('en')
  assert.deepEqual(await values('a'), ['5.9 m','30','30'])
  assert.deepEqual(await values('b'), ['5.9 m','9','9'])
  assert(await unchanged())
  await page.click('#zoomA')
  assert(!await unchanged())
  await page.locator('#b').press('Enter')
  assert(await unchanged())
  await page.click('#reset')
  await page.locator('#time').press('ArrowRight')
  assert.equal(await value('#time'),'1')
  await page.click('#next')
  assert.equal(await value('#time'),'2')
  await page.click('#prev')
  await remember()
  for (const code of languages) {
    await lang(code)
    assert.equal(await value('#time'),'1')
    assert(await unchanged())
    assert.equal(await page.locator('html').getAttribute('lang'), code)
    assert.equal(new URL(page.url()).searchParams.get('lang'),code)
  }
  await lang('en')
  await choose('clock')
  assert.deepEqual(await values('a'), ['2.9 m','30','0'])
  assert.deepEqual(await values('b'), ['5.9 m','60','26'])
  await page.click('[data-dose="2"]')
  assert.deepEqual(await values('b'), ['3.9 m','40','6'])
  await page.selectOption('#drive','steady')
  assert.equal(await value('#time'),'70')
  await page.click('[data-dose="3"]')
  assert.deepEqual(await values('a'), await values('b'))
  await choose('slots')
  assert.deepEqual(await values('a'), ['3.9 m','60','30'])
  assert.deepEqual(await values('b'), ['3.9 m','60','40'])
  await choose('clean')
  assert.deepEqual(await values('b'), ['None','0','0'])
  await choose('reach')
  await page.click('#prev')
  await page.click('#play')
  await page.waitForFunction(() => document.getElementById('playText').textContent === 'Play')
  assert.equal(await value('#time'),'70')
  await page.click('#age')
  await page.waitForFunction(() => +document.getElementById('time').value > 72)
  await page.click('#play')
  const paused = await value('#time')
  assert(+paused > 72 && +paused < 310)
  await page.locator('#time').press('End')
  assert.deepEqual(await values('a'), ['1.9 m','20','0'])
  await page.click('#cut')
  assert.equal(await value('#time'),'70')

  let layouts = 0
  for (const width of [320,375,768,1024,1400]) {
    await page.setViewportSize({width,height:800})
    for (const scale of [100,200]) {
      const problems = await page.evaluate(({scale,languages}) => {
        const bad = []
        const doc = document.documentElement
        doc.style.fontSize = scale+'%'
        document.querySelector('details').open = true
        const select = (id,key) => {
          const field = document.getElementById(id)
          field.value = key
          field.dispatchEvent(new Event('change'))
        }
        for (const [i,key] of Object.keys(Tracks.choices).entries()) {
          select('lesson',key)
          for (const code of languages) {
            select('locale',code)
            const labels = YardWords[code]
            const label = code+' '+key+' '+innerWidth+' '+scale
            if (document.getElementById('caseValue').textContent !== labels.cases[i]) bad.push(label+' name')
            if (doc.scrollWidth > doc.clientWidth+1) bad.push(label+' page')
            for (const el of document.querySelectorAll('h1,button,.picker,.variantHead,.metrics,p,summary')) {
              if (el.scrollWidth > el.clientWidth+2 || el.scrollHeight > el.clientHeight+2) {
                bad.push(label+' '+(el.id || el.className || el.tagName))
              }
            }
            if (/undefined|\{[xabkd]\}/.test(document.body.innerText)) bad.push(label+' translation')
          }
        }
        return bad
      }, {scale,languages})
      if (problems.length) errors.push(...problems)
      layouts += 8*languages.length
    }
  }
  assert.deepEqual(errors.slice(0,20),[])
  console.log('Verified offline controls, rendering and '+layouts+' layouts.')
} finally {
  await browser.close()
}
