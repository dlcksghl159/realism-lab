/** Optional offline checks of the actual page. Requires the repo's Playwright and Chromium. */
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch({headless:true});
const url = new URL("index.html", import.meta.url).href;
const issues = [];
const start = async options => {
  const p = await browser.newPage({offline:true, viewport:{width:1280,height:720}, ...options});
  p.on("request", r => { if (/^https?:/.test(r.url())) issues.push(r.url()); });
  p.on("pageerror", e => issues.push(e.message));
  p.on("console", m => { if (m.type()==="error") issues.push(m.text()); });
  await p.goto(url);
  await p.evaluate(()=>window.advanceTime(0));
  return p;
};
const read = p => p.evaluate(()=>JSON.parse(window.render_game_to_text()));
const step = (p,...intervals) => p.evaluate(intervals=>{
  intervals.forEach(ms=>window.advanceTime(ms));
  return JSON.parse(window.render_game_to_text());
}, intervals);
const pixel = (p,x,y) => p.evaluate(([x,y])=>
  [...document.querySelector("canvas").getContext("2d").getImageData(x,y,1,1).data], [x,y]);
const near = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-6, actual+" ≠ "+expected);

async function checkKeys(p) {
  const cases = [
    ["Left","B2",112,124], ["Right","D2",176,124], ["Up","C1",144,92], ["Down","C3",144,156]
  ];
  for(const [direction,id,x,y] of cases) for(const release of [4,80,720]) {
    await p.keyboard.press("r");
    const behind=await pixel(p,37,79);
    const key="Arrow"+direction;
    await p.keyboard.down(key);
    const begin=await step(p,0);
    assert.equal(begin.thread,12);
    assert.deepEqual(begin.labels.map(t=>[t.slot,t.amount,t.x,t.y,t.alpha]),
      [[0,-1,32,94,1],[1,-2,256,94,1]]);
    assert.deepEqual(await pixel(p,37,94),[255,218,108,255]);
    assert.deepEqual(await pixel(p,263,94),[255,218,108,255]);
    if(release<120) {
      await step(p,release);
      await p.keyboard.up(key);
      await step(p,120-release);
    } else await step(p,120);
    await p.keyboard.press(direction==="Left"?"ArrowRight":"ArrowLeft");
    const middle=await step(p,120);
    assert.deepEqual(middle.poses,[1,2,3]);
    assert.deepEqual(middle.labels.map(t=>[t.x,t.y,t.alpha]),[[32,79,.75],[256,79,.75]]);
    const blended=await pixel(p,37,79);
    assert.ok([255,218,108].every((v,i)=>Math.abs(.75*v+.25*behind[i]-blended[i])<2));
    const landed=await step(p,120,120);
    assert.deepEqual(landed.poses,[1,2,3,4]);
    assert.deepEqual([landed.tile,landed.actor.x,landed.actor.y,landed.actor.pose],[id,x,y,0]);
    assert.deepEqual([landed.thread,landed.steps],[13,1]);
    assert.deepEqual(landed.labels.map(t=>[t.slot,t.amount,t.x,t.y,t.alpha]),[[0,1,x,y-30,1]]);
    assert.notEqual(landed.labels[0].id,begin.labels[0].id);
    assert.deepEqual(await pixel(p,x+5,y-30),[148,255,189,255]);
    if(release===720) await p.keyboard.down(key);
    const fading=await step(p,120,120);
    if(release===720) await p.keyboard.up(key);
    assert.deepEqual(fading.labels.map(t=>[t.x,t.y,t.alpha]),[[x,y-45,.75]]);
    const after=await step(p,120,120);
    assert.equal(after.steps,1);
    assert.equal(after.labels.length,0);
  }
  console.log("12 press traces with sampled charge, pose, arrival and refund checks");
}

async function checkArt(p) {
  const differences=await p.evaluate(()=>{
    const counts=[];
    for(const dir of ["up","down","left","right"]) {
      const sprites=[0,1,2,3].map(i=>{
        const c=makeLayer(40,48,()=>courier(20,33,dir,i,8*i));
        return new Uint32Array(c.getContext("2d").getImageData(0,0,40,48).data.buffer);
      });
      for(let i=0;i<4;i++) for(let j=i+1;j<4;j++) {
        counts.push(sprites[i].filter((pixel,k)=>!!pixel!==!!sprites[j][k]).length);
      }
    }
    return counts;
  });
  assert.equal(differences.length,24);
  assert.ok(Math.min(...differences)>0);
  console.log("24 pose pairs, minimum distinct silhouette area",Math.min(...differences),"art pixels");
}

async function postcard(p) {
  const png=await p.evaluate(()=>{
    switchView(true);
    $("gap").checked=false;
    compare();
    const paper=makeLayer(W*2+4,H,()=>{ box(0,0,W*2+4,H,"#f9f3df"); });
    for(const [index,n] of [7,29].entries()) {
      seek(n);
      paper.getContext("2d").drawImage(board,index*(W+4),0);
    }
    return paper.toDataURL().split(",")[1];
  });
  await writeFile(new URL("postcard.png",import.meta.url),Buffer.from(png,"base64"));
}

async function checkPoolAndRoute(p) {
  const safe=await p.evaluate(()=>{
    const pool=new Labels();
    const old=pool.issue(0,[32,94],-1);
    pool.expire(480);
    const next=pool.issue(480,[144,62],1);
    pool.retire(old);
    const reset=new Labels();
    const freshItem=reset.issue(0,[32,94],-1);
    reset.retire(old);
    return pool.slots[0]===next && reset.slots[0]===freshItem;
  });
  assert.ok(safe);
  await p.keyboard.press("r");
  await p.keyboard.press("w");
  await step(p,0,120,120,120,120);
  await p.keyboard.press("w"); // top edge
  assert.equal((await read(p)).steps,1);
  await p.keyboard.press("a");
  const triple=await step(p,0);
  assert.deepEqual(triple.labels.map(t=>t.amount),[1,-1,-2]);
  const second=await step(p,120,120,120,120);
  assert.deepEqual(second.labels.map(t=>t.slot),[1]);
  await p.keyboard.press("d");
  await step(p,120);
  await p.keyboard.press("u");
  const cancelled=await read(p);
  assert.deepEqual([cancelled.tile,cancelled.steps,cancelled.thread,cancelled.labels.length],["B1",2,11,0]);
  await p.keyboard.press("a");
  await step(p,120);
  await p.keyboard.press("r");
  const reset=await step(p,120,120,120,120);
  assert.deepEqual([reset.steps,reset.tile,reset.thread,reset.labels.length],[0,"C2",15,0]);
  for(const [path,outcome,left] of [["aawssddddww","won",9],["aadawssddddww","won",5],["aadadad","empty",1]]) {
    await p.keyboard.press("r");
    for(const key of path) {
      await p.keyboard.press(key);
      await step(p,0,180,190,400,120); // each gap is capped at 120 ms
    }
    const finish=await read(p);
    assert.deepEqual([finish.state,finish.steps,finish.thread],[outcome,path.length,left]);
    await p.keyboard.press("s");
    assert.equal((await read(p)).steps,path.length);
    await p.locator("#undo").click();
    const undone=await read(p);
    assert.deepEqual([undone.state,undone.steps],["idle",path.length-1]);
  }
  console.log("Reuse, reset, full pool, edge, interruption, two wins and a loss");
}

async function replay(p) {
  await p.keyboard.press("r");
  await p.keyboard.press("d");
  const paused=await step(p,0,70);
  await p.locator("#study").click();
  const scrub=n=>p.locator("#time").evaluate((el,n)=>{
    el.value=n;
    el.dispatchEvent(new Event("input"));
  },n);
  for(const gap of [true,false]) {
    await p.locator("#gap").setChecked(gap);
    for(const mode of ["turn","elapsed","courier"]) {
      await p.locator("#clock").selectOption(mode);
      for(const clip of ["local","shared","fade","stale"]) {
        await p.locator("#clip").selectOption(clip);
        await scrub(0);
        const birth=await read(p);
        const slow=gap && mode!=="elapsed";
        const late=gap && mode==="turn";
        near(birth.land,(slow?41:29)*1000/60);
        near(birth.pay,(late?41:29)*1000/60);
        assert.deepEqual(birth.labels.map(t=>t.x),clip==="shared"?[32,32]:[32,256]);
        await scrub(12);
        const early=await read(p);
        near(early.sample,(gap?7:12)*1000/60);
        assert.equal(early.labels[0].y===94,clip==="fade");
        await scrub(late?41:29);
        const refunded=await read(p);
        assert.deepEqual(refunded.labels.map(l=>[l.x,l.amount,l.slot]),
          [[clip==="shared"||clip==="stale"?32:176,1,0]]);
        assert.equal(refunded.actor.pose!==0,gap && mode==="courier");
        await scrub(72);
        const final=await read(p);
        assert.deepEqual(final.poses,gap && mode==="elapsed"?[1,4]:[1,2,3,4]);
        assert.equal(final.labels.length,0);
      }
    }
  }
  await p.locator("#watch").click();
  const running=await step(p,200);
  assert.equal(running.state,"running");
  near(running.wall,100);
  await p.locator("#watch").click();
  assert.equal((await step(p,500)).wall,running.wall);
  await p.locator("#next").click();
  assert.ok((await read(p)).wall>running.wall);
  await p.keyboard.press("Escape");
  assert.deepEqual(await read(p),paused);
  const after=await step(p,120,120,120,50);
  assert.equal(after.state,"idle");
  console.log("24 replay settings, stopped time, seek, play, pause and resume");
}

async function phone() {
  const p=await start({isMobile:true, hasTouch:true, reducedMotion:"reduce",
                       viewport:{width:320,height:568}});
  assert.equal((await read(p)).skipMotion,true);
  const rect=await p.locator("canvas").boundingBox();
  await p.touchscreen.tap(rect.x+176/288*rect.width,rect.y+124/192*rect.height);
  assert.equal((await read(p)).tile,"D2");
  await p.locator("#still").uncheck();
  await p.locator("button[data-dir=left]").tap();
  assert.equal((await step(p,0,120,120,120,120)).tile,"C2");
  for(const [width,height] of [[320,568],[320,790],[390,844],[800,390],[900,640],[1440,900]]) {
    await p.setViewportSize({width,height});
    for(const size of [100,200]) {
      await p.evaluate(size=>document.documentElement.style.fontSize=size+"%",size);
      for(const mode of ["route","study"]) {
        await p.locator("#"+mode).tap();
        const metrics=await p.evaluate(()=>({
          overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
          buttons:[...document.querySelectorAll("button,select")].filter(n=>n.clientHeight)
            .filter(n=>{
              const rect=n.getBoundingClientRect();
              return n.offsetHeight<44 || n.scrollWidth>n.clientWidth+1 ||
                rect.left<0 || rect.right>document.documentElement.clientWidth;
            }).map(n=>n.id||n.dataset.dir)
        }));
        assert.deepEqual(metrics,{overflow:0,buttons:[]},[width,size,mode,JSON.stringify(metrics)].join(" "));
      }
    }
  }
  await p.close();
  console.log("Touch, reduced motion, 24 viewport / text size / view combinations");
}

try {
  const p=await start();
  await checkKeys(p);
  await checkArt(p);
  await checkPoolAndRoute(p);
  await replay(p);
  await phone();
  await p.keyboard.press("r");
  await p.evaluate(()=>window.advanceTime(null));
  await p.locator("[data-dir=right]").click();
  await p.waitForFunction(()=>JSON.parse(window.render_game_to_text()).steps===1);
  assert.deepEqual((await read(p)).poses,[1,2,3,4]);
  assert.deepEqual(issues,[]);
  console.log("Pointer walk on browser time, no network requests or page errors. Chromium",browser.version());
  if(process.argv.includes("--postcard")) await postcard(p);
} finally {
  await browser.close();
}
