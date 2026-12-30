// Read-only browser checks for The moth keeper's palette. MIT.
import assert from 'node:assert/strict';
import {chromium,firefox,webkit} from 'playwright';
import {readFile} from 'node:fs/promises';

const get=filename=>readFile(new URL(filename,import.meta.url),'utf8');
const rows=(await get('catalog.tsv')).trim().replaceAll('\r','').split('\n').slice(1).map(row=>row.split('\t'));
const ids=rows.map(row=>row[1]);
const engine=process.argv.includes('--webkit')?webkit:process.argv.includes('--firefox')?firefox:chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--disable-gpu']}:{})});
const p=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:1280,height:960}});
const issue=[],requests=[],errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url())});
const path=new URL('index.html',import.meta.url);
const languages='en ko ja zh-Hans zh-Hant es pt-BR de fr'.split(' ');
const open=async (lang,suffix='')=>{
  await p.goto(path.href+'?lang='+lang+'&other=kept'+suffix+'#test');
  assert.equal(await p.locator('html').getAttribute('lang'),lang);
  assert.equal(await p.title(),await p.locator('h1').textContent())
};
const click=id=>p.locator('#'+id).click();
const checked=id=>p.locator('#'+id).isChecked();
const state=()=>p.evaluate(()=>({
  current:[...document.querySelectorAll('.choice :checked')].map(n=>n.id),
  codes:[...document.querySelectorAll('#colors span')].map(n=>n.innerText.split(' ')[0]),
  ordered:[...document.querySelectorAll('.choice input')].map(n=>n.id),
  lamp:document.querySelector('.lamps :checked').id,
  disabled:document.getElementById('H08').disabled,
  blocked:document.getElementById('save').disabled,
  lock:document.getElementById('restore').disabled,
  look:new URL(location.href).searchParams.get('look')
}));
const select=lang=>p.locator('#language').selectOption(lang);
const caption=mode=>p.locator('input[name=labels][value='+mode+']').click();
const bound=()=>p.evaluate(()=>[...document.querySelectorAll('.choice')].map(n=>{
  const q=n.getBoundingClientRect();return [q.x+scrollX,q.y+scrollY,q.width,q.height]
}));
const highlighted=()=>p.evaluate(()=>document.activeElement.id);
const setScreen=async (w,z)=>{
  await p.setViewportSize({width:w,height:960});
  await p.evaluate(async z=>{document.documentElement.style.fontSize=z+'%';await document.fonts.ready},z)
};
async function layout(tag,width,zoom){
  await setScreen(width,zoom);
  const violations=await p.evaluate(()=>{
    const errors=[],vw=document.documentElement.clientWidth;
    if(document.documentElement.scrollWidth>vw+1)errors.push('Document overflow');
    const elements=document.querySelectorAll('h1,select,.parts,legend,.choice,button,label,p,footer,summary,.lamps,.code,.shade,.tools,#colors span,.actions span,.stock');
    for(const node of elements){
      if(!node.getClientRects().length||node.classList.contains('hide'))continue;
      const {x,width,height}=node.getBoundingClientRect(),style=getComputedStyle(node);
      const key=node.id||node.className||node.textContent.slice(0,28);
      if(x<-.6||x+width>vw+.6)errors.push([key,'outside',x,width,vw]);
      if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)errors.push([key,'overflow',node.scrollWidth,node.clientWidth]);
      if(node.matches('button,.lamps label,.choice,summary,select,.tools label')&&height<43)errors.push([key,'short',height]);
      if(node.matches('select')){
        const measure=document.createElement('canvas').getContext('2d');
        measure.font=[style.fontWeight,style.fontSize,style.fontFamily].join(' ');
        const need=Math.max(...[...node.options].map(n=>measure.measureText(n.textContent).width))
          +parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+15;
        if(need>node.clientWidth+2)errors.push([key,'select',need,node.clientWidth])
      }
    }
    if(document.body.innerText.match(/undefined|\{[a-z]+\}/))errors.push('Missing text');
    return errors
  });
  if(violations.length)issue.push([tag,width,zoom,violations])
}

async function exercise(tag,k){
  await open(tag);await setScreen(375,100);
  assert.equal((await state()).lock,true);
  await p.locator('#S51').tap();await p.locator('#H08').tap();
  await click('save');
  const receipt=await state();assert.deepEqual(receipt.codes,['S51','H08']);
  assert.equal(receipt.look,'S51-H08');
  await p.locator('#H08').press('ArrowRight');assert(await checked('H37'));
  await click('view');assert.equal(await highlighted(),'neutral');
  await p.keyboard.press('ArrowRight');assert(await checked('night'));
  await click('backTo');assert.equal(await highlighted(),'H37');
  await click('restore');assert(await checked('H08'));
  assert((await p.getByRole('img').getAttribute('aria-labelledby'))==='painting');
  const painting=await p.locator('#painting').textContent();
  assert(painting.includes('H08')&&painting.includes('S51'));
  await p.locator('summary').click();
  const translations=await p.evaluate(tag=>JSON.parse(document.getElementById('words').textContent)[tag],tag);
  const bounds=await bound();
  for(const mode of ['names','plain','both']){
    await caption(mode);
    const after=await bound();
    assert(after.every((rect,i)=>rect.every((v,k)=>Math.abs(v-bounds[i][k])<.001)),'Chip positions changed');
    for(const code of ids){
      const role=p.getByRole('radio',{name:code+' '+translations[code],exact:true});
      assert.equal(await role.count(),1);
      assert.equal(await role.getAttribute('id'),code)
    }
    const marks=await p.evaluate(()=>[...document.querySelectorAll('.choice')].map(n=>[n.querySelector('.code'),n.querySelector('.shade')].map(e=>getComputedStyle(e).visibility==='visible')));
    assert(marks.every(([a,b])=>a===(mode==='both')&&b===(mode!=='plain')))
  }
  await click('sort');
  const sorted=await state();
  assert.deepEqual(sorted.current,receipt.current);
  assert.deepEqual(sorted.ordered,[...ids.slice(0,6).sort(),...ids.slice(6).sort()]);
  await click('limit');
  const limited=await state();
  assert.deepEqual(limited.codes,receipt.codes);assert.deepEqual(limited.current,['S51']);
  assert(limited.disabled&&limited.blocked);
  const second=languages[(k+1)%languages.length];
  await select(second);
  assert.deepEqual(await state(),limited);
  assert.notEqual(await p.locator('#painting').textContent(),painting);
  await select(tag);
  const url=new URL(p.url());
  assert.equal(url.searchParams.get('other'),'kept');assert.equal(url.hash,'#test');
  assert.equal(url.searchParams.get('lang'),tag);
  assert.equal(url.searchParams.get('look'),receipt.look);
  for(const [w,z] of [[320,200],[375,200],[320,100],[860,100],[1280,100]])await layout(tag,w,z);
  await setScreen(320,200);
  await p.locator('#H14').tap();assert(await checked('H14'));
  await click('restore');assert((await state()).blocked);
  await caption('names');await caption('both');
  await setScreen(1280,100);await p.reload();
  const reopened=await state();
  assert.deepEqual(reopened.codes,receipt.codes);
  assert(reopened.blocked&&reopened.disabled);
  await click('H45');
  await p.locator('#H45').press('ArrowRight');
  assert(await checked('H37'),'Skip disabled');
  await p.keyboard.press('ArrowLeft');assert(await checked('H45'));
  await p.keyboard.press('Tab');assert.equal(await highlighted(),'save');
  await click('restore');assert((await state()).blocked);
  await p.locator('summary').click();await click('limit');
  assert.deepEqual((await state()).current,receipt.codes);
  await click('S26');await click('save');
  await p.reload();const replay=await state();
  assert.deepEqual(replay.current,['S26','H08']);assert.deepEqual(replay.codes,replay.current)
}

async function focus(){
  await open('en');await p.locator('summary').click();
  const toggle=id=>p.evaluate(id=>document.getElementById(id).click(),id);
  await click('H08');await p.locator('#H08').focus();
  await toggle('sort');assert.equal(await highlighted(),'H08');
  await toggle('limit');assert.equal(await highlighted(),'H14');
  assert((await state()).blocked);
  await p.keyboard.press('Space');assert(await checked('H14'));
  await p.keyboard.press('Shift+Tab');assert.equal(await highlighted(),'S37');
  await open('en','&look=S51-H08&short=1');
  const tree=await p.locator('main').ariaSnapshot();
  assert(tree.includes('radio "H08 Black" [disabled]')&&tree.includes('radio "S51 Purple" [checked]'));
  assert(tree.includes('status: H08 black is unavailable'));
  await p.locator('#S51').focus();await p.keyboard.press('Tab');
  assert.equal(await highlighted(),'H45');assert((await state()).blocked);
  await open('en','&look=H08-S26');
  assert.equal((await state()).lock,true);assert((await p.locator('#status').textContent()).includes('unknown'))
}

try{
  console.log(engine.name(),browser.version());
  for(const [k,tag] of languages.entries()){
    await exercise(tag,k);console.log(tag,'tested')
  }
  await focus();assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  if(issue.length)console.log(JSON.stringify(issue));
  assert.equal(issue.length,0);
  console.log('Nine locales, five layouts, labelled and disabled choices, keyboard, touch, save, reload and restore passed.')
}finally{await browser.close()}
