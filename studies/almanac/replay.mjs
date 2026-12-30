// Replays the fixed reader through real Chromium input. CSS puts the chart
// at integer screen coordinates so a CSS-pixel contact is unambiguous.
// The Playwright clock is synthetic. No participant timing is collected.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const table=async name=>{
  const lines=(await readFile(new URL(name+'.tsv',import.meta.url),'utf8')).trim().split(/\r?\n/);
  const keys=lines.shift().split('\t');
  return lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],v])));
};
const rows=await table('pins'),anchors=await table('anchors');
const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
const page=await browser.newPage({viewport:{width:1520,height:1430}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));

async function geometry(){
 const result=await page.evaluate(items=>{
   let groundError=0,screenError=0;
   for(const row of items){
     const x=Number(row.east_m),y=Number(row.north_m);
     const p={x,y,d:1};angle=Number(row.azimuth_deg);
     const h=ground(x,y);
     const [u,v]=position(p,true);
     groundError=Math.max(groundError,Math.abs(h-Number(row.height_m)));
     screenError=Math.max(screenError,Math.abs(u-Number(row.relief_x)),Math.abs(v-Number(row.relief_y)))
   }
   angle=45;
   const rect={left:37.5,right:412.5,top:92.25,bottom:467.25,width:375,height:375};
   const outside=[[37,302],[413,302],[182,92],[169,468]].every(([x,y])=>pointAt(x,y,rect)===null);
   const corner=[[37.5,92.25],[412.5,467.25]].map(([x,y])=>pointAt(x,y,rect)).map(p=>[p.x/p.d,p.y/p.d]);
   return {groundError,screenError,outside,corner}
 },anchors);
 assert(result.outside);
 assert.deepEqual(result.corner,[[0,1200],[1200,0]]);
 assert(result.groundError<1e-8&&result.screenError<1e-8);
 console.log(anchors.length,'independent anchors. Height error',result.groundError,'projection error',result.screenError);
}

// Only the card text and visible ruler readings inform this calculation.
const digits=ids=>page.evaluate(names=>names.map(id=>{
 const value=Number(document.getElementById(id).textContent);
 return Number.isFinite(value)?Math.round(10*value):null
}),ids);
const read=()=>digits(['east','north']);
async function enter(mode,w,fine){
 const log=[];
 async function wait(key){log.push(key);await page.clock.fastForward(250)}
 async function aim(px,py,action){
   await wait(action);await page.mouse.click(32+px,276+w-py)
 }
 const clue=await digits(['clueE','clueN']);
 const moving=mode==='stamped'||mode==='ruler';
 let guess=clue.map(n=>n/1000);
 if(moving){
   await wait('open');await page.locator('#ruler').check();
   const stamp=await page.locator('#stamp').textContent();
   if(mode==='stamped'&&stamp.startsWith('H')){
     await wait('switch');await page.locator('#survey').selectOption('H')
   }
   const first=await read();
   await aim(w/4,w*3/4,'probe');
   const second=await read();
   guess=clue.map((n,i)=>.5+(i?.25:-.25)*(n-first[i])/(second[i]-first[i]))
 }
 const px=guess.map(n=>Math.floor(w*n+.5+1e-10));
 await aim(...px,'place');
 let values=await read();
 if(moving&&fine){
   for(const axis of [0,1])while(clue[axis]!==values[axis]){
     const key=axis?(clue[axis]>values[axis]?'N':'S'):(clue[axis]>values[axis]?'E':'W');
     await wait(key);
     await page.keyboard.press(({W:'ArrowLeft',N:'ArrowUp',E:'ArrowRight',S:'ArrowDown'})[key]);
     values=await read();
     assert(log.length<15,'Ruler digit never reached')
   }
 }
 await wait('pin');await page.keyboard.press('Enter');
 return {px,values,log}
}

try{
 await page.clock.install({time:new Date('2025-01-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2025-01-01T00:05:00Z'));
 await page.goto(new URL('index.html?lang=en',import.meta.url).href);
 await page.addStyleTag({content:'#aim{position:fixed;left:32px;top:276px;z-index:10;width:var(--test-width);height:var(--test-width)}'});
 await geometry();
 let count=0,maxError=0;
 for(const row of rows){
   const w=Number(row.width_px);
   // Set the experimental condition. The reader starts with an untouched
   // chart and never receives the author's intended position.
   await page.evaluate(({width,mode,source,index})=>{
     $('mode').value=mode;$('source').value=source;selected=index;
     document.documentElement.style.setProperty('--test-width',width+'px');
     printNote();stopClock();begin();
     const r=$('aim').getBoundingClientRect();
     if(r.x!==32||r.y!==276||r.width!==width||r.height!==width)throw Error('Contact frame')
   },{width:w,mode:row.aid,source:row.survey,index:Number(row.id)-1});
   await page.locator('#timer').click();
   const {px,values,log}=await enter(row.aid,w,row.pass==='fine');
   const result=await page.evaluate(()=>{
     if(!pin)return null;
     const flag=$('modelMarks').querySelector('.flag');
     const [u,v]=position(pin,true);
     return {point:[pin.x/pin.d,pin.y/pin.d],duration:elapsed,
       layout:Math.max(Math.abs(parseFloat(flag.style.left)/100-u),Math.abs(parseFloat(flag.style.top)/100-v))}
   });
   assert(result,'No pin');
   assert.deepEqual(px,[+row.east_px,+row.north_px]);
   const expected=[row.shown_e,row.shown_n].map(x=>x==='-'?null:Math.round(10*Number(x)));
   assert.deepEqual(values,expected);
   assert.equal(log.join(' '),row.sequence);
   assert.equal(result.duration,+row.scheduled_ms);
   const delta=Math.max(Math.abs(result.point[0]-row.east_m),Math.abs(result.point[1]-row.north_m));
   assert(delta<.000001);assert(result.layout<.000001);
   maxError=Math.max(maxError,delta);
   if(++count%108===0)console.log(count,'placements verified')
 }
 assert.equal(count,432);assert.deepEqual(errors,[]);
 console.log('Every displayed pair, contact, action sequence and virtual duration matches. Max axis discrepancy in m',maxError)
}finally{await browser.close()}
