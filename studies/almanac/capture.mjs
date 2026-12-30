// Capture only the original procedural art and actual app placements. MIT.
// --save replaces the three saved WebP files.
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const save=process.argv[2]==='--save';
const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
try{
 const page=await browser.newPage({viewport:{width:1380,height:1200},deviceScaleFactor:2});
 await page.goto(new URL('index.html?lang=en',import.meta.url).href);
 const scene=await page.evaluate(()=>{
   const ctx=layer(1576,672);
   ctx.fillStyle='#f8f3e4';ctx.fillRect(0,0,1576,672);
   ctx.imageSmoothingQuality='high';
   ctx.drawImage($('chart'),0,0,672,672);
   ctx.drawImage($('relief'),680,0,896,672);
   return ctx.canvas.toDataURL('image/webp',.96)
 });
 await page.addStyleTag({content:'#aim{position:fixed;left:32px;top:276px;z-index:10;width:var(--test);height:var(--test)}'});
 async function trace(width,source,mode,e,n,step){
   await page.evaluate(([w,s,m])=>{
     $('source').value=s;$('mode').value=m;
     document.documentElement.style.setProperty('--test',w+'px');
     begin();printNote()
   },[width,source,mode]);
   const click=(x,y)=>page.mouse.click(32+x,276+width-y);
   if(mode!=='plain'){
     await page.locator('#ruler').check();
     if(mode==='stamped')await page.locator('#survey').selectOption(source);
     await click(width/4,width*3/4)
   }
   await click(e,n);
   if(step)await page.keyboard.press(step);
   await page.keyboard.press('Enter');
   await page.mouse.move(0,0);
   const data=await page.evaluate(()=>{
     if(!pin)throw Error('No pin');
     return {east:$('east').textContent,north:$('north').textContent,
       m:[pin.x/pin.d,pin.y/pin.d]}
   });
   const image=await page.locator('#aim').screenshot();
   return {...data,picture:'data:image/png;base64,'+image.toString('base64')}
 }
 async function plate(test,labels,w){
   return page.evaluate(async ([runs,labels,w])=>{
     const W=(w+12)*runs.length-12,c=layer(W,w+96);
     c.fillStyle='#f8f3e4';c.fillRect(0,0,W,w+96);c.imageSmoothingQuality='high';
     for(const [i,r] of runs.entries()){
       const image=new Image();image.src=r.picture;await image.decode();
       const x=i*(w+12);
       c.drawImage(image,x,0,w,w);
       c.fillStyle='#164457';c.fillRect(x,w,w,96);
       c.textAlign='center';c.fillStyle='#f3cf85';c.font='600 21px system-ui';
       c.fillText(labels[i],x+w/2,w+32);
       c.fillStyle='#fff5da';c.font='30px Georgia, serif';
       c.fillText('E  '+r.east+'     N  '+r.north,x+w/2,w+74)
     }
     return c.canvas.toDataURL('image/webp',.96)
   },[test,labels,w])
 }
 const baseline=[
   await trace(240,'I','plain',154,90),
   await trace(240,'I','ruler',177,71),
   await trace(240,'I','ruler',177,71,'ArrowDown')
 ];
 const wrong=[
   await trace(600,'H','ruler',443,177),
   await trace(600,'H','stamped',386,226)
 ];
 assert.deepEqual(baseline.map(r=>r.m),[[770,450],[885,355],[885,354]]);
 assert.deepEqual(wrong.map(r=>r.m),[[886,354],[772,452]]);
 assert(wrong.every(r=>r.east==='64.3'&&r.north==='37.7'));
 const first=await plate(baseline,['Plain chart','Island ruler','One meter south'],392);
 const match=await plate(wrong,['Island ruler','Harbor ruler'],576);
 for(const [name,uri] of Object.entries({scene,first,match})){
   assert(uri.startsWith('data:image/webp;base64,'));
   const data=Buffer.from(uri.split(',')[1],'base64');
   console.log(name,data.length,'bytes');
   if(save)await writeFile(new URL(name+'.webp',import.meta.url),data)
 }
}finally{await browser.close()}
