// Local, read-only browser checks. Pass --webkit or --firefox to change engine.
// --layout checks all nine translations in one page without replaying the tour.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright';

const root=new URL('.',import.meta.url);
const modes=process.argv.slice(2);
assert(modes.every(k=>['--webkit','--firefox','--layout'].includes(k)));
const engine=modes.includes('--webkit')?webkit:modes.includes('--firefox')?firefox:chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--disable-gpu']}: {})});
const runtime=[], network=[], issues=[];
const langs=['en','ko','ja','zh-Hans','zh-Hant','fr','de','pt-BR','es'];
const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});
page.on('pageerror',e=>runtime.push(e.message));
page.on('request',r=>{if(!r.url().startsWith('file:'))network.push(r.url())});
const open=async lang=>{
  await page.goto(new URL('index.html?via=local&lang='+lang+'#inspect',root).href);
  assert.deepEqual(runtime,[]);
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.title(),await page.locator('h1').innerText());
};
const choose=(id,v)=>page.locator('#'+id).selectOption(v);
const click=id=>page.locator('#'+id).click();
const read=()=>page.evaluate(()=>({
  lang:document.documentElement.lang, method:$('method').value,finish:$('section').value,
  beam:$('beam').value, angle:+$('angle').value, on:$('on').checked,
  phase:$('phase').value, lamps:$('lamps').value, aperture:$('aperture').value, peak:graph.peak,
  mean:row.mean, step:row.step, radius:$('radius').value,changes:$('changes').value,near:nearCurve.peak,key:$('story').textContent, error:!$('fallback').hidden
}));
async function layout(lang,width,zoom){
  await page.setViewportSize({width,height:900});
  const warnings=await page.evaluate(async zoom=>{
    document.documentElement.style.fontSize=zoom+'%';
    await document.fonts.ready;
    const warnings=[],vw=document.documentElement.clientWidth;
    const measure=document.createElement('canvas').getContext('2d');
    const visible=[...document.querySelectorAll('header,footer,h1,h2,h3,summary,canvas,button,select,input,figure,figcaption,label,.track,.swatches,dt,dd,p,a,.utility,ul,li,output,svg')].filter(e=>e.getClientRects().length);
    if(document.documentElement.scrollWidth>vw)warnings.push('document overflow');
    for(const e of visible){
      const {x,right,height}=e.getBoundingClientRect();
      const name=e.id||e.className||e.tagName;
      if(x<-.5||right>vw+.5)warnings.push('outside '+name+' '+x+'..'+right);
      if(e.clientWidth>0 && e.scrollWidth>e.clientWidth+1)warnings.push('overflow '+name+' '+e.clientWidth+'..'+e.scrollWidth);
      if(e.matches('select,button,input:not([type=checkbox])')&&height<43)warnings.push('short '+name);
      if(e.matches('select')){
        const style=getComputedStyle(e);
        measure.font=[style.fontWeight,style.fontSize,style.fontFamily].join(' ');
        const longest=[...e.options].reduce((a,b)=>measure.measureText(b.text).width>measure.measureText(a).width?b.text:a,'');
        const needed=measure.measureText(longest).width+parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+15;
        if(needed>e.clientWidth+2)warnings.push('short select '+name+' '+longest+' '+e.clientWidth+'..'+Math.ceil(needed));
      }
    }
    for(const e of document.querySelectorAll('[aria-label]'))if(!e.getAttribute('aria-label').trim())warnings.push('missing '+e.id);
    if(document.body.innerText.includes('undefined')||document.body.innerText.includes('{'))warnings.push('untranslated');
    return warnings;
  },zoom);
  if(warnings.length)issues.push({lang,width,zoom,warnings});
}
async function compareTables(){
  const tsv=async name=>(await readFile(new URL(name+'.tsv',root),'utf8')).trim().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
  const tables=[await tsv('sweep'),await tsv('ambiguity'),await tsv('calibration'),await tsv('near-traces')];
  const [a,b,c,d]=await page.evaluate(([samples,relief,fitRows,nearRows])=>{
    const runs=new Map();
    const worst=(items,predict,start)=>Math.max(...items.map(r=>Math.max(...predict(r).map((v,i)=>Math.abs(v-Number(r[i+start]))))));
    return [
      worst(samples,([f,n,p,l,m,k])=>{
        const s=trial(f,m,+n,+p,+k,l==='slit'?1.4:8);
        return [s.mean,s.step,s.worst,s.active,s.reversed,s.lost]
      },6),
      worst(relief,([shape,name,,,l,lamps])=>{
        const s=opposite(shape,({left:'flankL',right:'flankR'})[name]||name,lamps==='1'?'single':'double',l==='slit'?1.4:8);
        return [s.peak,s.mean]
      },6),
      worst(fitRows,([f])=>[...fit(f).peaks,fit(f).depth],4),
      worst(nearRows,([radius,mode,angle])=>{
        const key=radius+'|'+mode;
        if(!runs.has(key))runs.set(key,pointSweep(radius==='far'?'far':'r'+radius,mode));
        const {cut,stud}=runs.get(key),j=Number(angle)+31.5;
        return [cut[j],stud[j],cut[j]-stud[j]]
      },3)
    ]
  },tables);
  assert(Math.max(a,b,c,d)<6e-11,[a,b,c,d].join(', '));
  console.log('Page and tables agree',...tables.map(t=>t.length),'rows. Largest error',Math.max(a,b,c,d));
}
async function interact(lang,index){
  assert.equal((await read()).error,false);
  assert(await page.evaluate(()=>$('choice').toDataURL()!==$('truth').toDataURL()));
  await page.locator('#angle').press('ArrowRight');
  assert.equal((await read()).angle,-2.5);
  await click('minus');assert.equal((await read()).angle,-3.5);
  await click('on');assert(await page.locator('#angle').isDisabled());
  await click('on');
  for(const [finish,method] of [['pool','measured'],['deep','borrowed'],['deep','measured'],
      ['inlay','borrowed'],['inlay','smooth'],['satin','known'],['satin','variable'],['pool','clay']]){
    await click('tour');
    const s=await read();
    assert.deepEqual([s.finish,s.method],[finish,method]);
    if(method==='smooth'||method==='variable')assert(await page.evaluate(()=>$('choice').toDataURL()===$('truth').toDataURL()));
  }
  await choose('beam','broad');await choose('section','lean');await choose('method','measured');
  await choose('size','1');await choose('taps','1');await choose('phase','1');
  await page.locator('summary').click();
  await choose('lamps','double');assert((await read()).peak<1e-10);
  await choose('aperture','offset');
  await choose('radius','far');assert(await page.locator('#changes').isDisabled());
  assert((await read()).near<1e-10);
  await choose('radius','r500');await choose('changes','distance');
  assert(Math.abs((await read()).near-.000084007682)<1e-10);
  await choose('radius','r56');await choose('changes','direction');
  assert(Math.abs((await read()).near-.039394055515)<1e-10);
  const state=await read();
  assert(Math.abs(state.peak-.0767657549)<1e-10);
  assert.equal(state.lang,lang);
  const other=langs[(index+1)%langs.length];
  await choose('language',other);
  const switched=await read();
  const {lang:_,key:__,...rest}=state;
  const {lang:___,key:____,...now}=switched;
  assert.deepEqual(now,rest);assert.equal(switched.lang,other);assert.notEqual(switched.key,state.key);
  const current=new URL(page.url());
  assert.equal(current.searchParams.get('via'),'local');assert.equal(current.hash,'#inspect');
  if(current.searchParams.get('lang')!==other)throw new Error('Language URL did not update in '+engine.name());
  await choose('language',lang);await choose('patch','sphere');
  assert(Math.abs((await read()).peak-.1064103777)<1e-10);
  await click('reset');
  const s=await read();
  assert(Math.abs(s.near-.094147436667)<1e-10);
  assert.deepEqual([s.lang,s.finish,s.method,s.beam,s.angle,s.phase,s.lamps,s.aperture],[lang,'pool','clay','slit',-3.5,'0','single','center']);
}
try{
  console.log(engine.name(),browser.version());
  for(const [i,lang] of langs.entries()){
    if(i===0||!modes.includes('--layout'))await open(lang);
    else await choose('language',lang);
    if(!modes.includes('--layout')&&i===0)await compareTables();
    if(!modes.includes('--layout'))await interact(lang,i);
    for(const [w,z] of [[320,200],[375,200],[320,100],[860,100],[1280,100]])await layout(lang,w,z);
    console.log(lang,issues.filter(x=>x.lang===lang).length,'layouts flagged');
  }
  if(!modes.includes('--layout')){
    await page.addInitScript(()=>{window.Path2D=undefined});
    await open('ko');
    assert.equal((await read()).error,true);await click('tour');assert.equal((await read()).method,'measured');
    await choose('language','ja');assert.equal((await read()).lang,'ja');
  }
  assert.deepEqual(runtime,[]);assert.deepEqual(network,[]);
  if(issues.length)console.log(JSON.stringify(issues));
  assert.equal(issues.length,0);
  console.log('Controls, translations and page boundaries pass.');
}finally{await browser.close()}
