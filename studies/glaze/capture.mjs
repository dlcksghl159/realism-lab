// Render only our own procedural scene. MIT. --save replaces the three WebP plates.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const root=new URL('.',import.meta.url);
const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
const save=process.argv[2]==='--save';
try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.goto(new URL('index.html?lang=en',root).href);
  const plates=await page.evaluate(()=>{
    if(!$('fallback').hidden)throw Error('Studio rendering is unavailable');
    const encode=c=>c.toDataURL('image/webp',.96);
    const pair=stages=>{
      const c=document.createElement('canvas');
      c.width=872;c.height=332*stages.length-8;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#f6f3e9';ctx.fillRect(0,0,c.width,c.height);
      for(const [i,stage] of stages.entries()){
        guide(stage);
        ctx.drawImage($('choice'),0,i*332);
        ctx.drawImage($('truth'),440,i*332)
      }
      return encode(c)
    };
    return {caddy:encode($('art')),first:pair([0]),transfer:pair([2,4,6])}
  });
  for(const [name,uri] of Object.entries(plates)){
    assert(uri.startsWith('data:image/webp;base64,'));
    const bytes=Buffer.from(uri.split(',')[1],'base64');
    console.log(name,bytes.length,'bytes');
    if(save)await writeFile(new URL(name+'.webp',root),bytes)
  }
}finally{await browser.close()}
