// Read-only user flows for the standalone page. MIT.
import assert from 'node:assert/strict';
import { chromium,firefox,webkit } from 'playwright';

const langs=['en','ko','ja','zh-Hans','zh-Hant','fr','de','pt-BR','es'];
const flags=process.argv.slice(2);
assert(flags.every(k=>['--layout','--webkit','--firefox'].includes(k)));
const engine=flags.includes('--firefox')?firefox:flags.includes('--webkit')?webkit:chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--disable-gpu']}:{})});
const page=await browser.newPage({viewport:{width:1260,height:960},reducedMotion:'reduce',hasTouch:true});
const issues=[],errors=[],external=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',r=>{if(!r.url().startsWith('file:'))external.push(r.url())});
const open=async lang=>{
  await page.goto(new URL('index.html?version=local&lang='+lang+'#read',import.meta.url).href);
  assert.equal(await page.locator('html').getAttribute('lang'),lang);
  assert.equal(await page.title(),await page.locator('h1').innerText());
  assert.deepEqual(errors,[])
};
const click=id=>page.locator('#'+id).click();
const choose=(id,v)=>page.locator('#'+id).selectOption(v);
const state=()=>page.evaluate(()=>({
  xy:[point.x/point.d,point.y/point.d],pin,angle,selected,observed:readout(),
  sheet:$('survey').value,writer:$('source').value,mode:$('mode').value,
  elapsed,started,art:!!atlas
}));
async function layout(lang,width,zoom){
  await page.setViewportSize({width,height:900});
  const warnings=await page.evaluate(async zoom=>{
    document.documentElement.style.fontSize=zoom+'%';
    await document.fonts.ready;
    const warnings=[],vw=document.documentElement.clientWidth;
    const measure=document.createElement('canvas').getContext('2d');
    const visible=[...document.querySelectorAll('header,footer,h1,h2,summary,canvas,button,select,input,details,label,.pair,.panel,.values,.numbers,.options,.tools,section,p,a,.utility,ul,li,svg')].filter(e=>e.getClientRects().length);
    if(document.documentElement.scrollWidth>vw)warnings.push('document overflow');
    for(const e of visible){
      const {x,right,height}=e.getBoundingClientRect();
      const name=e.id||e.className||e.tagName;
      if(x<-.5||right>vw+.5)warnings.push('outside '+name+' '+x+'..'+right);
      if(e.clientWidth>0 && e.scrollWidth>e.clientWidth+1)warnings.push('overflow '+name+' '+e.clientWidth+'..'+e.scrollWidth);
      if(e.matches('select,button,summary,input:not([type=checkbox])')&&height<43)warnings.push('short '+name);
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

async function exercise(lang,i){
  await page.setViewportSize({width:375,height:880});
  assert((await state()).art);
  await click('ruler');await choose('survey','H');
  await page.locator('#aim').tap({position:{x:144,y:118}});
  const aim=(await state()).xy;
  assert(Math.abs(aim[0]-600)>10);
  await page.locator('#aim').press('ArrowRight');
  await page.locator('#aim').press('Shift+ArrowDown');
  await page.locator('#aim').press('Enter');
  const set=await state();
  assert(set.pin);assert(Math.abs(set.xy[0]-aim[0]-1)<.001);assert(Math.abs(set.xy[1]-aim[1]+50)<.001);
  const step=await page.locator('[data-step=W]');await step.click();
  await click('cw');assert.equal((await state()).angle,135);
  const before=await state();
  const name=await page.title(),other=langs[(i+1)%langs.length];
  await choose('language',other);assert.notEqual(await page.title(),name);
  assert.deepEqual(before,await state());await choose('language',lang);
  const url=new URL(page.url());
  assert.equal(url.searchParams.get('version'),'local');assert.equal(url.hash,'#read');assert.equal(url.searchParams.get('lang'),lang);
  await click('next');assert.equal((await state()).selected,1);
  await page.locator('summary').click();await choose('source','I');
  await choose('mode','player');assert.deepEqual((await state()).observed,[500,500]);
  await choose('mode','plain');assert.equal((await state()).observed,null);
  await choose('mode','ruler');await click('ruler');assert((await state()).observed);
  await click('timer');assert((await state()).started!==null);
  await click('ruler');await click('pin');
  assert((await state()).elapsed>0);await click('clear');assert.equal((await state()).pin,null);
  await click('timer');await click('prev');assert.equal((await state()).started,null);
  await click('reset');assert.equal((await state()).angle,45);
  await page.locator('summary').click();
}
async function unchanged(){
  await click('ruler');
  await page.locator('#aim').click({position:{x:270,y:216}});
  await click('pin');
  await page.mouse.move(0,0);
  const board=page.locator('.boards');
  const shot=async()=>board.screenshot({animations:'disabled'});
  const old=await shot(),a=await state();
  await click('next');await page.mouse.move(0,0);
  const news=await shot(),b=await state();
  assert.notEqual(a.selected,b.selected);assert.deepEqual(a.pin,b.pin);
  assert(old.equals(news),'Clue change altered the boards');
  await choose('survey','H');await page.mouse.move(0,0);
  assert(old.equals(await shot()),'Changing rulers moved the boards');
  await click('reset')
}
try{
  console.log(engine.name(),browser.version());
  for(const [i,lang] of langs.entries()){
    if(!i||!flags.includes('--layout'))await open(lang);else await choose('language',lang);
    if(!flags.includes('--layout')){
      if(!i)await unchanged();
      await exercise(lang,i)
    }else if(!i)await page.locator('summary').click();
    for(const [w,z] of [[320,200],[375,200],[320,100],[960,100],[1260,100]])await layout(lang,w,z);
    console.log(lang,issues.filter(v=>v.lang===lang).length,'layouts flagged')
  }
  if(!flags.includes('--layout')){
    await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null});
    await open('ko');assert(await page.locator('#fallback').isVisible());
    await click('ruler');await page.locator('#aim').press('Shift+ArrowRight');await click('pin');
    assert.deepEqual((await state()).observed,[525,500]);
    await choose('language','ja');assert((await state()).pin)
  }
  assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  if(issues.length)console.log(JSON.stringify(issues));
  assert.equal(issues.length,0);
  console.log('Controls, locale changes and layouts passed.')
}finally{await browser.close()}
