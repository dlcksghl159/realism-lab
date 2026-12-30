// MIT · Optional local Chromium cross-check. --save replaces the two original illustrations and views.tsv.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const local = name => new URL(name, import.meta.url)
const save = process.argv.includes('--save')
const browser = await chromium.launch()
try {
  const page = await browser.newPage({viewport:{width:1320,height:960}})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (r.url() !== local('index.html').href) errors.push(r.url()) })
  await page.goto(local('index.html').href)
  const rows = await page.evaluate(function views() {
  const rows = []
  for(const view of ['front','rear']) for(const width of [960,320]) {
    const scene = Tray.frame(width,view)
    for(const tray of ['parallel','catch','bar']) for(const rule of ['stage','all','first','last']) {
      const cue = Tray.supports(tray,rule,0)[2].cue
      for(const [clock,times] of [['wall',[0,80,140]],['age',[0,20,40,60,80,100,120]]]) {
        for(const tick of times) {
          const time = clock === 'wall' ? tick : cue+tick
          const pixels = scene.coverage({tray,rule,time})
          rows.push([tray,rule,clock,tick,view,width,cue,time,...pixels])
        }
      }
    }
  }
  return rows
})
  const columns = 'tray rule clock tick_ms view width cue_ms wall_ms fixed skin cut1 cut2 room_skin room_cut1 room_cut2 birth_cut2'
  const table = [columns.split(' '),...rows].map(r => r.join('\t')+'\n').join('')
  assert.equal(rows.length,480)
  const witnesses = await page.evaluate(() => {
    let tested = 0
    function diff(a,b) {
      let n=0
      for(let i=0;i<a.length;i+=4) {
        if (a[i]!==b[i] || a[i+1]!==b[i+1] || a[i+2]!==b[i+2] || a[i+3]!==b[i+3]) n++
      }
      return n
    }
    for(const view of ['front','rear']) for(const width of [960,320]) {
      const scene = Tray.frame(width,view)
      for(const rule of ['stage','all','first','last']) {
        for(const time of [0,65,80,120,140,160,210]) {
          const data = {tray:'catch',rule,time,flat:true}
          const c = scene.coverage(data)
          const ref = scene.render({...data,method:'stock'}).slice()
          for(const [method,plain,n] of [['room',false,c[4]+c[5]+c[6]],['birth',false,c[7]],['stock',true,c[2]+c[3]]]) {
            const changed = diff(ref,scene.render({...data,method,plain}))
            if(changed!==n) throw Error([view,width,rule,time,method,n,changed].join(' '))
            tested++
          }
        }
      }
      const first = scene.render({tray:'catch',rule:'first',method:'birth',time:0}).slice()
      for(const rule of ['stage','all','first','last']) for(const method of ['room','birth','stock']) {
        if(diff(first,scene.render({tray:'catch',rule,method,time:0}))) throw Error('Initial images differ')
        tested++
      }
    }
    return tested
  })
  const readRows = async name => (await readFile(local(name+'.tsv'),'utf8')).trim().split(/\r?\n/).slice(1).map(row=>row.split('\t'))
  const probes = await page.evaluate(({support,grain})=>{
    for(const row of support) {
      const [tray,rule,name,first,clear,cue,early,late,volume] = row
      const measured = Tray.supports(tray,rule,(+cue + +clear)/2).find(c=>c.name===name)
      const fields = ['first','clear','cue','early','late','volume']
      if([first,clear,cue,early,late,volume].some((v,i)=>Math.abs(+v-measured[fields[i]])>1e-7)) {
        throw Error('Support disagreement '+row)
      }
    }
    for(const [age,group,method,count,shifted,wrong,delta,pairs,split,both] of grain) {
      const r = Tray.scan(+age,method,1+['fixed','skin','cut1','cut2'].indexOf(group))
      if(+wrong!==r.wrong||+split!==r.disagreement||+both!==r.both) {
        throw Error('Material disagreement '+[age,group,method])
      }
    }
    return support.length+grain.length
  },{support:await readRows('support'),grain:await readRows('grain')})
  assert.deepEqual(errors,[])
  if(save) {
    const pictures = await page.evaluate(()=>{
      const panel=document.createElement('canvas')
      panel.width=1288
      panel.height=968
      const draw=panel.getContext('2d')
      draw.fillStyle='#0d1b26'
      draw.fillRect(0,0,panel.width,panel.height)
      const bad=scene.toDataURL('image/webp',.955)
      const press=id=>document.getElementById(id).click()
      const select=value=>document.querySelector('input[value="'+value+'"]').click()
      const capture=(x,y)=>draw.drawImage(scene,x,y,640,480)
      press('hold')
      capture(0,0)
      select('last')
      capture(648,0)
      press('inspect')
      capture(0,488)
      select('stock')
      capture(648,488)
      return {'bad.webp':bad,'panels.webp':panel.toDataURL('image/webp',.965)}
    })
    assert.deepEqual(errors,[])
    for(const [name,src] of Object.entries(pictures)) {
      assert.ok(src.startsWith('data:image/webp;base64,'))
      await writeFile(local(name),Buffer.from(src.split(',')[1],'base64'))
    }
    await writeFile(local('views.tsv'),table)
  } else {
    const saved=(await readFile(local('views.tsv'),'utf8')).replaceAll('\r\n','\n')
    assert.ok(saved===table,'View counts changed')
  }
  console.log('Chromium',browser.version(),rows.length,'views,',witnesses,'pixel comparisons,',probes,'Python and JavaScript comparisons.')
} finally { await browser.close() }
