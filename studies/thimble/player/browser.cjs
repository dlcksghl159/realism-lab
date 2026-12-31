// MIT. Run with the project's Playwright Chromium. Set LAB_URL to exercise a served copy. No saved data.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

const local=p=>path.join(__dirname,p);
const url=process.env.LAB_URL?new URL('step/',process.env.LAB_URL).href:pathToFileURL(local('index.html')).href;
const langs=['en','ko','ja','zh-Hans','zh-Hant','es','pt-BR','de','fr'];
const pageFile=fs.readFileSync(local('index.html'),'utf8');
const pack=JSON.parse(pageFile.match(/<script type="application\/json" id="plates">(.+?)<\/script>/)[1]);

function oracle() {
  // Independent unpacking. Send the originals into the test, never into a page request.
  const images={};
  for(const [key,item] of Object.entries(pack.art)) for(const seed of [13,307]) {
    const encoded=Buffer.from(item[seed],'base64');
    const pixels=[];
    for(let i=0;i<encoded.length;){
      const block=encoded[i++],count=(block%128+1)*4;
      if(block>127) for(let j=0;j<count/4;j++)pixels.push(44,58,64,0);
      else{pixels.push(...encoded.subarray(i,i+count));i+=count}
    }
    images[key+'.'+seed]={dots:item.dots,bytes:pixels};
  }
  const [header,...rows]=fs.readFileSync(local('../windows/matches.tsv'),'utf8').trim().split(/\r?\n/);
  const names=header.split('\t');
  return {images,rows:rows.map(row=>Object.fromEntries(row.split('\t').map((val,i)=>[names[i],val])))};
}
function artTest({images,rows}) {
  const $=id=>document.getElementById(id);
  const state=()=>JSON.parse(window.render_game_to_text());
  const ok=(v,m)=>{if(!v) throw Error(m)};
  const click=id=>$(id).click();
  const select=(id,v)=>{$(id).value=String(v);$(id).dispatchEvent(new Event('input'))};
  const context=$('scene').getContext('2d');
  function verify(shot,side,view,label){
    const n=shot.size;
    for(const {x,y,scale} of shot.regions){
      const d=n*scale, actual=context.getImageData(x,y,d,d).data;
      for(let i=0;i<d*d;i++){
        const c=Math.floor(i%d/scale),r=Math.floor(i/(d*scale));
        const j=n*r+(side===1?c:n-c-1);
        const pix=label==='rgb'?null:label==='soles'?view.dots.filter(k=>k===j).length:
          Number(view.bytes[4*j+3]>=128&&(label==='whole'||r>=.75*n));
        const channels=pix===null?view.bytes.slice(4*j,4*j+3):
          !pix?[44,58,64]:pix===2?[255,104,46]:label==='soles'?[255,198,94]:[246,229,189];
        for(let k=0;k<3;k++){
          if(actual[4*i+k]!==channels[k]) throw Error('Pixel mismatch '+[x,y,scale,r,c,label,side]);
        }
      }
    }
  }
  const opening=state();
  ok(opening.measures.map(row=>row[0]).join()==='192,12,7,0','Opening comparison');
  ok($('diff').querySelectorAll('rect[stroke="#ffba4e"]').length===14,'Seven cells on each outline');
  ok($('diff').querySelectorAll('circle').length===4,'Two dots on each outline');
  let count=0;
  for(const n of [24,48])for(const q of [0,1])for(const seed of [13,307]) {
    click('size'+Number(n===48));click('grid'+q);click('seed'+Number(seed===307));
    for(const tick of [0,4,8,10,12,16,20,22]){
      click('cut'+Number(tick===4||tick===16));
      select('entry',tick);
      for(const face of [1,-1]){
        click('face'+Number(face===1));
        const shot=state();
        ok(shot.sequence[0]===tick&&shot.slot===0,'Source time');
        verify(shot,face,images[[n,q,tick,seed].join('.')],'rgb');
        count++;
      }
    }
  }
  click('reset');
  for(const cue of ['whole','lower','soles']) {
    click(cue);verify(state(),1,images['24.0.10.13'],cue);
  }
  click('reset');
  let total=0;
  for(const row of rows)for(const seed of [13,307]){
    click('size'+Number(row.size==='48'));click('grid'+row.rightQuarters);
    click('cut'+Number(row.cut==='close'));click('hold'+Number(row.holds==='equal'));
    click('length'+Number(row.ticks==='4'));click('seed'+Number(seed===307));
    const measured=$(row.cue+'2').textContent;
    ok(measured===row['paired'+seed]+' / 24','Bad overlap '+JSON.stringify(row));
    total++;
  }
  click('reset');
  const original=state();
  click('order1');
  ok(state().sequence.join()===[...original.sequence].reverse().join(),'Reverse every exposure');
  click('backstep');
  const xs=[];
  for(let k=0;k<24;k++){
    select('seek',k);
    const shot=state();
    ok(shot.face===1&&shot.order===-1&&shot.travel===-1,'Backpedal controls');
    verify(shot,1,images['24.0.'+shot.sequence[k]+'.13'],'rgb');
    xs.push(shot.regions[0].x);
  }
  ok(xs.every((x,i)=>x===xs[23]+Math.round((23-i)*54/128)),'Reverse path');
  click('face0');
  ok(state().travel===-1&&state().order===-1&&state().face===-1,'Facing independent');
  click('travel2');
  ok(state().order===-1&&state().face===-1,'Travel independent');
  return {count,total};
}

function pairTest({images}) {
  const $=id=>document.getElementById(id);
  const click=id=>$(id).click();
  const read=()=>JSON.parse(window.render_game_to_text());
  const check=(v,m)=>{if(!v)throw Error(m)};
  const ctx=$('scene').getContext('2d');
  const known=new Map();
  for(const pose of [0,8,10,12,20,22]) for(const facing of [-1,1]){
    const data=images['24.0.'+pose+'.13'].bytes;
    let index='';
    for(let y=0;y<24;y++)for(let x=0;x<24;x++){
      const i=(24*y+(facing===1?x:23-x))*4;
      index+=String.fromCharCode(...data.slice(i,i+3));
    }
    known.set(index,{pose,facing});
  }
  check(known.size===12,'Reference plate uniqueness');
  function identify(rect){
    const {x,y,size,scale}=rect;
    const d=size*scale;
    const px=ctx.getImageData(x,y,d,d).data;
    let index='';
    for(let i=0;i<size*size;i++){
      const start=4*scale*(Math.floor(i/size)*d+i%size);
      index+=String.fromCharCode(px[start],px[start+1],px[start+2]);
    }
    return known.get(index);
  }
  click('blind');click('length1');click('scale0');
  const strip=[0,0,0,0,0,0,0,0,8,8,10,10,12,12,12,12,12,12,12,12,20,20,22,22];
  const expected=[], actual=[];
  for(let start=0;start<24;start++)for(const face of [1,-1])for(const order of [1,-1]){
    const clip=strip.concat(strip).slice(start,start+4);
    if(order<0)clip.reverse();
    expected.push([face,...clip].join());
  }
  let ties=0;
  for(let trial=0;trial<96;trial++){
    const a=[],b=[];
    check($('result').textContent===''&&read().covered,'Covered and hidden before playing');
    check($('inspect').hidden&&$('edit').hidden&&$('layer').hidden,'No source controls');
    for(let t=0;t<4;t++){
      click('next');
      const view=read();
      check(!view.revealed&&!view.answer&&!view.covered,'Answer state');
      for(const privateKey of ['face','entry','order','sequence','measures'])
        check(!(privateKey in view),'Hidden comparison leaked '+privateKey);
      check(!document.querySelector('#tape .edge,#tape .alt'),'Strip leaked the holds');
      check(!/pose|forward|backward/i.test($('pose').textContent),'No pose labels');
      check(view.regions.every(r=>r.scale===1),'Actual size');
      a.push(identify(view.regions[0]));b.push(identify(view.regions[1]));
    }
    const f=a[0].facing,poses=a.map(x=>x.pose);
    check([...a,...b].every(x=>x.facing===f),'Unmatched noses');
    check(poses.join()===b.reverse().map(x=>x.pose).join(),'Reverse entire visible clip');
    actual.push([f,...poses].join());
    click('reveal');
    const tied=new Set(poses).size===1;
    check(read().revealed&&/^Identical/.test(read().answer)===tied,'Tie handling');
    if(tied) ties++;
    else {
      const forward=strip.some((_,i)=>strip.concat(strip).slice(i,i+4).join()===poses.join());
      check(read().answer[0]===(forward?'A':'B'),'Direction label');
    }
    click('again');
  }
  check(actual.sort().join('|')===expected.sort().join('|'),'Every start, facing and assignment');
  check(ties===40,'Four-tick count');
  click('length0');
  const full=[];
  for(let tick=0;tick<24;tick++){
    click('next');
    full.push(read().regions.map(identify));
  }
  const nose=full[0][0].facing;
  check(full.every(([a,b],i)=>a.pose===full[23-i][1].pose&&a.facing===nose&&b.facing===nose),
    'Both 24-tick clips must mirror exposure order and keep one heading');
  check(new Set(full.map(([a])=>a.pose)).size===6,'Full comparison includes six sources');
  return ties;
}
async function behavior(page) {
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
  await page.goto(url+'?keys');
  await page.focus('#scene');await page.keyboard.press('ArrowRight');
  assert.equal((await state()).slot,1);
  await page.click('#jump');assert.equal((await state()).slot,2);
  await page.focus('#entry');await page.keyboard.press('ArrowRight');
  assert.equal((await state()).entry,11);
  await page.focus('#lang');
  for(const key of ['f','ArrowLeft','d','ArrowRight']) await page.keyboard.press(key);
  assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false);
  assert.equal((await state()).slot,0);
  await page.selectOption('#lang','en');
  await page.click('#blind');await page.click('#length1');
  await page.selectOption('#speed','1');
  await page.click('#play');await page.waitForFunction(()=>!JSON.parse(window.render_game_to_text()).running);
  const completed=await state();
  assert.ok(completed.covered&&!completed.last.early&&completed.last.skipped<=3);
  await page.click('#length0');await page.selectOption('#speed','8');
  await page.click('#play');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!JSON.parse(window.render_game_to_text()).running);
  assert.equal((await state()).last.early,true);
  await page.reload();
  assert.equal((await state()).running,false);
  assert.equal((await state()).speed,1/8);
  // Synthetic callbacks and visibility are deliberate adverse inputs, not a measured monitor trace.
  await page.evaluate(()=>{
    let queued, next=0;
    const btn=id=>document.getElementById(id).click();
    const read=()=>JSON.parse(window.render_game_to_text());
    const check=(ok,m)=>{if(!ok) throw Error(m)};
    const save=window.requestAnimationFrame, cancel=window.cancelAnimationFrame;
    window.requestAnimationFrame=callback=>{queued=callback;return ++next};
    window.cancelAnimationFrame=()=>{queued=null};
    btn('blind');document.getElementById('speed').value='1';btn('play');
    queued(500);queued(550);queued(850);queued(900);
    const state=read();
    // Submissions at slots 0, 3 and 21. The closing callback is the time boundary.
    check(state.covered&&!state.running&&state.last.skipped===21&&state.last.gap===300,'Skipped updates');
    btn('play');queued(910);queued(932);
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
    check(!read().running&&read().covered&&read().last.early&&!queued,'Hidden page cancellation');
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    check(!read().running,'No automatic restart');
    window.requestAnimationFrame=save;window.cancelAnimationFrame=cancel;
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
}

async function layouts(page) {
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
  const sizes=[[320,100],[320,200],[390,150],[700,100],[930,100],[1248,100]];
  const seen=new Set();
  let total=0;
  for(const [i,lang] of langs.entries()){
    await page.goto(url+'?pass='+i+'#'+lang);
    const title=await page.title();
    assert.ok(!seen.has(title));seen.add(title);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('#lang').inputValue(),lang);
    const opening=await state();
    assert.ok(!opening.running&&opening.slot===0);
    await page.evaluate(()=>{
      document.querySelectorAll('details').forEach(d=>d.open=true);
      for(const id of ['home','lang','scene','seek','prev','next','speed','layer'])
        if(!document.getElementById(id).getAttribute('aria-label'))throw Error('Missing accessible name '+id);
      if(/undefined|null|\{[01]\}/.test(document.body.innerText))throw Error('Missing copy');
    });
    for(const mode of ['free','blind']){
      await page.click('#'+mode);
      await page.click('#size1');
      if(mode==='blind')await page.click('#next');
      for(const [width,zoom] of sizes) {
        await page.setViewportSize({width,height:775});
        await page.evaluate(z=>{document.documentElement.style.fontSize=z+'%'},zoom);
        await page.waitForFunction(()=>document.querySelector('canvas').width===
          Math.floor(document.getElementById('board').getBoundingClientRect().width));
        const result=await page.evaluate(()=>{
          const canvas=document.querySelector('canvas'),rect=canvas.getBoundingClientRect();
          const nodes=document.querySelectorAll('html,main,header,section,.pick,button,.set,.transport,.transport aside,table,footer');
          const overflow=[...nodes].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2)
            .map(e=>[e.id||e.tagName,e.clientWidth,e.scrollWidth]);
          const speed=document.getElementById('speed');
          if(speed.clientWidth<parseFloat(getComputedStyle(speed).fontSize)*4)
            overflow.push(['speed',speed.clientWidth]);
          return {overflow,scale:rect.width/canvas.width};
        });
        assert.deepEqual(result.overflow,[],[lang,width,zoom,mode,JSON.stringify(result.overflow)].join(' '));
        assert.equal(result.scale,1);
        const view=await state();
        assert.equal(view.regions[0].scale===1,mode==='free');
        assert.ok(view.regions[1].scale>=2);
        total++;
      }
    }
    const before=await state(), next=langs[(i+1)%langs.length];
    await page.selectOption('#lang',next);
    assert.equal(new URL(page.url()).hash,'#'+next);
    assert.deepEqual(await state(),before);
    await page.click('#reveal');
    assert.ok((await state()).answer);
    await page.evaluate(c=>location.hash=c,lang);
    await page.waitForFunction(c=>document.documentElement.lang===c,lang);
    assert.equal((await state()).revealed,true);
    await page.click('#free');
    assert.equal((await state()).size,48);
    assert.equal((await state()).entry,10);
  }
  return total;
}
async function main(){
  const {openBrowser}=await import('../../../tests/engines.mjs');
  const browser=await openBrowser({headless:true,channel:'chromium'});
  const issues=[];
  try {
    const page=await browser.newPage({viewport:{width:1248,height:850}});
    page.on('request',r=>{if(r.url().split('#')[0].split('?')[0]!==url) issues.push(r.url())});
    page.on('pageerror',e=>issues.push(String(e)));
    await page.goto(url);
    const fixture=oracle();
    const results=await page.evaluate(artTest,fixture);
    assert.deepEqual(results,{count:128,total:256});
    console.log('Matched 128 reflected and original views and 256 published overlap totals.');
    const ties=await page.evaluate(pairTest,fixture);
    console.log('Validated a complete 96-pair deck with',ties,'exact four-tick ties.');
    await behavior(page);
    console.log('Passed keyboard, playback, reduced motion, synthetic delay and hidden-page checks.');
    const count=await layouts(page);
    console.log('Verified nine editions and',count,'mode and layout combinations.');
    assert.deepEqual(issues,[]);
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
