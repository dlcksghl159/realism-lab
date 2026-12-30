// MIT. Exercise the standalone file without contacting the linked sites or writing output.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=pathToFileURL(path.join(__dirname,'index.html')).href;
const languages=['en','ko','ja','zh-Hans','zh-Hant','es','pt-BR','de','fr'];
const titles=['The twitching needle','흔들리는 바늘','揺れる針','跳动的指针','跳動的指針',
  'La aguja inquieta','O ponteiro trêmulo','Der zitternde Zeiger','L’aiguille qui tremble'];

async function main() {
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1248,height:800},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(!r.url().startsWith('file:')) errors.push(r.url())});
    const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
    const language=code=>page.waitForFunction(c=>document.documentElement.lang===c,code);
    const rail=t=>page.evaluate(n=>{
      const input=document.getElementById('rail');
      input.value=String(n);
      input.dispatchEvent(new Event('input'));
    },t);
    const layout=async(width,percent)=>{
      await page.setViewportSize({width,height:760});
      await page.waitForFunction(w=>document.querySelector('canvas').width===(w<=700?624:1248),width);
      const over=await page.evaluate(p=>{
        document.documentElement.style.fontSize=p+'%';
        const nodes=[...document.querySelectorAll('html,main,header,select,h1,fieldset,.radios,button,section,details,.readings,footer')];
        return nodes.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.tagName,e.clientWidth,e.scrollWidth]);
      },percent);
      assert.deepEqual(over,[],page.url()+' overflow at '+width+' px and '+percent+'% '+JSON.stringify(over));
    };
    function painted() {
      const c=document.getElementById('scene'),g=c.getContext('2d');
      const gaps=[];
      let label='';
      for(let i=0;i<2;i++) {
        const u=c.width===624?0:624*i, v=c.width===624?444*i:0;
        const top=g.getImageData(u+219,v+101,186,32).data;
        // Ink masks in the brass plates must change when the lettering changes.
        label+=Array.from({length:top.length/4},(_,k)=>top[k*4]>175?'1':'0').join('');
        for(const x of [173,451]) {
          const p=g.getImageData(u+x-82,v+227,165,61).data;
          const edge=red=>{
            const cols=[];
            for(let n=0;n<p.length;n+=4) if(p[n]===red) cols.push(n/4%165);
            return Math.min(...cols);
          };
          gaps.push(edge(206)-edge(18));
        }
      }
      return {gaps,label};
    }

    await page.goto(file);
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.deepEqual(await page.locator('#edition option').evaluateAll(items=>items.map(x=>x.value)),languages);
    assert.equal(await page.locator('#home').getAttribute('href'),'https://dlcksghl159.github.io/realism-lab/');
    assert.equal(await page.locator('#study').getAttribute('href'),
      'https://github.com/dlcksghl159/realism-lab/tree/main/studies/steam-gauge/');
    const original=await page.evaluate(painted);
    let english;
    for(const [i,code] of languages.entries()) {
      await page.goto('about:blank');
      await page.goto(file+'#'+code);
      await language(code);
      assert.equal(await page.locator('#edition').inputValue(),code);
      assert.equal(await page.locator('h1').textContent(),titles[i]);
      const view=await page.evaluate(painted);
      assert.deepEqual(view.gaps,[-11,11,11,-11]);
      if(i) assert.notEqual(view.label,original.label);
      const copy=await page.evaluate(()=>{
        const result={};
        for(const key of ['lead','left','right','steam','readsA','readsB','step','draw','pulse',
          'hint','guide','how','timings','example','study','credits','actual','play','clock']) {
          result[key]=document.getElementById(key).textContent;
        }
        for(const key of ['home','edition','scene','pump','left','right','track','rail']) {
          result[key+'Label']=document.getElementById(key).getAttribute('aria-label');
        }
        return result;
      });
      if(!i) english=copy;
      for(const [key,value] of Object.entries(copy)) {
        assert.ok(value && !/undefined|null/.test(value),code+' missing '+key);
        if(i) assert.notEqual(value,english[key],code+' still English in '+key);
      }
      await page.click('#guide');
      for(const [width,scale] of [[320,100],[320,200],[390,150],[700,100],[701,200],[1024,150],[1280,100]]) {
        await layout(width,scale);
        assert.deepEqual((await page.evaluate(painted)).gaps,original.gaps);
      }
      await page.click('#pulse');
      await page.click('#held');
      await page.click('#left');
      const before=await state();
      assert.equal(before.tick,255);
      assert.equal(before.p,4);
      assert.equal(before.shown,2);
      assert.equal(before.live,false);
      assert.equal(before.source,'pump');
      const next=languages[(i+1)%languages.length];
      await page.focus('#edition');
      await page.selectOption('#edition',next);
      await language(next);
      assert.equal(new URL(page.url()).hash,'#'+next);
      assert.deepEqual(await state(),before);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'edition');
      assert.ok(await page.locator('details').evaluate(d=>d.open));
      await page.evaluate(c=>location.hash=c,code);
      await language(code);
      assert.deepEqual(await state(),before);
      await page.click('#draw');
      assert.equal((await state()).shown,4);
    }
    console.log('Passed nine direct links, 63 layout checks, localized canvas and controls, and retained manual state.');

    await page.focus('#edition');
    const start=await state();
    for(const key of ['d','f','ArrowLeft','ArrowRight']) await page.keyboard.press(key);
    assert.deepEqual(await state(),start);
    assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false);
    await rail(120);
    await page.focus('#rail');
    await page.keyboard.press('ArrowRight');
    assert.equal((await state()).tick,121);
    await page.keyboard.press('d');
    assert.equal((await state()).tick,121);
    assert.equal((await state()).source,'trace');
    await page.focus('#guide');
    await page.keyboard.press('Space');
    assert.equal((await state()).tick,121);
    assert.equal(await page.locator('details').evaluate(d=>d.open),false);
    await page.focus('#scene');
    await page.keyboard.press('d');
    assert.equal((await state()).tick,132);
    await page.keyboard.press('ArrowLeft');
    assert.equal((await state()).source,'pump');
    await rail(120);
    await page.click('#play');
    const moving=await state();
    assert.equal(moving.running,true);
    await page.selectOption('#edition','ko');
    await language('ko');
    assert.equal((await state()).running,true);
    assert.ok((await state()).tick>=moving.tick);
    await page.click('#play');
    const stopped=await state();
    await page.evaluate(()=>location.hash='unknown');
    await language('en');
    assert.deepEqual(await state(),stopped);
    assert.deepEqual(errors,[]);
    console.log('Passed native focus and keys, live language switching and unknown-hash fallback.');
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
