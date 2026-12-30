// MIT. Run with the project's Playwright and Node 22. No network requests.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const z = require('node:zlib');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const local = name => path.join(__dirname,name);
const write = process.argv.includes('--write');

function u32(n) {
  const data=Buffer.alloc(4);
  data.writeUInt32BE(n);
  return data;
}
function chunk(tag,data) {
  const block=Buffer.concat([Buffer.from(tag),data]);
  return Buffer.concat([u32(data.length),block,u32(z.crc32(block))]);
}
function png({width,height,rows}) {
  const bytes=Buffer.from(rows,'base64');
  assert.equal(bytes.length,(3*width+1)*height);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,2,0,0,0])])),
    chunk('IDAT',z.deflateSync(bytes,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}

async function capture() {
  const $=id=>document.getElementById(id), stage=$('scene');
  const g=stage.getContext('2d'), state=()=>JSON.parse(window.render_game_to_text());
  const jump=t=>{
    $('rail').value=t;
    $('rail').dispatchEvent(new Event('input'));
  };
  function canvas(w,h) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    return c.getContext('2d');
  }
  function raw(ctx) {
    const {width,height}=ctx.canvas;
    const rgba=ctx.getImageData(0,0,width,height).data;
    const bytes=new Uint8Array((3*width+1)*height);
    let i=0;
    for(let y=0;y<height;y++) {
      i++;
      for(let x=0;x<width;x++) {
        const at=(y*width+x)*4;
        bytes[i++]=rgba[at];
        bytes[i++]=rgba[at+1];
        bytes[i++]=rgba[at+2];
      }
    }
    let output='';
    for(let i=0;i<bytes.length;i+=16384)
      output+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {width,height,rows:btoa(output)};
  }
  function windows() {
    return [173,451,797,1075].map(x=>g.getImageData(x-82,227,165,61));
  }
  function read(patch) {
    // Decode a mark by the midpoint of its extreme colored pixels.
    const red=[], black=[];
    for(let i=0;i<patch.data.length;i+=4) {
      if(patch.data[i]===206) red.push(i/4%165);
      if(patch.data[i]===18) black.push(i/4%165);
    }
    const gap=Math.min(...red)+Math.max(...red)-Math.min(...black)-Math.max(...black);
    if(!Number.isFinite(gap)||gap===0) throw Error('Missing or tied marks');
    return gap/2;
  }
  async function signature(patches) {
    const bytes=new Uint8Array(patches.length*165*61*3);
    let pos=0;
    for(const {data} of patches) {
      for(let i=0;i<data.length;i+=4) {
        bytes[pos++]=data[i];
        bytes[pos++]=data[i+1];
        bytes[pos++]=data[i+2];
      }
    }
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
  }
  function checkText(v,gaps) {
    const high=x=>x>0?'Left':'Right';
    if(high(gaps[0])!==v.a || high(gaps[2])!==v.b || gaps[0]!==-gaps[1] || gaps[2]!==-gaps[3])
      throw Error('Paint and text disagree at tick '+v.tick);
  }
  const hero=raw(g);
  const data=[[],[]];
  for(const mode of [0,1]) {
    $(mode?'held':'live').click();
    for(let t=0;t<360;t++) {
      jump(t);
      const v=state(), patches=windows(), gaps=patches.map(read);
      checkText(v,gaps);
      data[mode].push({left:v.p,ink:v.ink,gaps,hash:await signature(patches)});
    }
  }
  let samples='tick,left,ink,live_rgb,held_rgb\n';
  data[0].forEach((v,t)=>{
    samples+=[t,v.left,v.ink,v.hash,data[1][t].hash].join(',')+'\n';
  });

  const paper='#f7efd9', dark='#123338', rust='#a43320', gold='#e0a24a', teal='#22645f';
  function text(ctx,s,x,y,size,c=dark,bold=650,face='system-ui') {
    ctx.font=bold+' '+size+'px '+face;
    ctx.fillStyle=c;
    ctx.textBaseline='middle';
    ctx.textAlign='center';
    ctx.fillText(s,x,y);
  }
  function rect(ctx,x,y,w,h,c) {
    ctx.fillStyle=c;
    ctx.fillRect(x,y,w,h);
  }
  const atlas=canvas(1080,1018);
  rect(atlas,0,0,1080,1018,paper);
  rect(atlas,0,0,1080,64,dark);
  text(atlas,'Steam',75,32,22,paper,700,'Georgia');
  text(atlas,'Ink',179,32,22,paper,700,'Georgia');
  text(atlas,'A   ·   Shared ink',430,32,24,paper,700,'Georgia');
  text(atlas,'B   ·   Split ink',861,32,24,paper,700,'Georgia');
  const cols=[250,447,682,879];
  text(atlas,'L / R',75,88,15);
  text(atlas,'px',179,88,15);
  for(let j=0;j<4;j++) text(atlas,j%2?'RIGHT':'LEFT',cols[j]+82,88,15);
  $('live').click();
  for(let p=0;p<6;p++) {
    for(let ink=0;ink<2;ink++) {
      jump(12*ink);
      for(let n=0;n<Math.abs(p-2);n++) $(p>2?'left':'right').click();
      const patches=windows(), y=112+(2*p+ink)*72;
      const match=p===2&&ink===1;
      if(match) rect(atlas,10,y-4,1060,69,'#f0cb86');
      if(!ink) rect(atlas,10,y-6,1060,1,'#b3a88d');
      text(atlas,p+' / '+(5-p),75,y+30,21,dark,700,'Georgia');
      text(atlas,ink?'11':'0',179,y+30,19,dark);
      patches.forEach((patch,j)=>{
        rect(atlas,cols[j]-1,y-1,167,63,match?rust:'#b3a88d');
        atlas.putImageData(patch,cols[j],y);
      });
    }
  }
  text(atlas,'The gold row is the opening scene. Each pair of pointers comes directly from the instrument.',540,992,17,dark,500);

  const pulse=canvas(1248,398);
  rect(pulse,0,0,1248,398,paper);
  const x=t=>228+(t-240)*27;
  rect(pulse,x(255),15,27*6,364,'#f1d197');
  text(pulse,'Pressure pulse',x(258),36,19,rust,700,'Georgia');
  text(pulse,'TICK',99,76,16);
  for(let i=240;i<276;i+=3) text(pulse,String(i),x(i)+13,76,17);
  const rows=['Steam','A   ·   Live','B   ·   Live','A   ·   Held','B   ·   Held'];
  for(let row=0;row<5;row++) {
    const y=102+row*48;
    text(pulse,rows[row],102,y+16,21,dark,700,'Georgia');
    for(let i=240;i<276;i++) {
      const high=row===0?data[0][i].left>=3:data[row>=3?1:0][i].gaps[row%2?0:2]>0;
      rect(pulse,x(i)+1,y,26,34,high?rust:teal);
      text(pulse,high?'L':'R',x(i)+14,y+17,15,paper,700);
    }
  }
  for(let i=240;i<276;i+=12) rect(pulse,x(i)-1,93,2,243,dark);
  text(pulse,'High tank by tick',113,364,17,dark,550);
  text(pulse,'L   =   left',302,364,17,rust);
  text(pulse,'R   =   right',449,364,17,teal);
  text(pulse,'Dark lines mark the 5 Hz drawings.',908,364,17,dark,550);
  const repair=canvas(1120,704);
  rect(repair,0,0,1120,704,paper);
  rect(repair,0,0,1120,55,dark);
  text(repair,'Shift notch',112,27,21,paper,700,'Georgia');
  // Use only the split left gauge in the opening scene.
  $('live').click();
  jump(12);
  const left=windows()[2].data;
  const color=(x,y)=>left[4*((y+30)*165+x+82)];
  for(const [j,delta] of [11,12,13,14,22].entries()) {
    const x0=251+j*176;
    text(repair,'+'+delta+' px',x0+57,27,20,paper);
    for(let row=0;row<4;row++) {
      const y0=67+row*152, sample=row?3:1, cell=sample*2;
      const positions=[[],[]];
      if(!j) {
        text(repair,row?'Third size':'Native',112,y0+44,22,dark,700,'Georgia');
        text(repair,row?'x phase '+(row-1):'All pixels',112,y0+76,17,dark,500);
      }
      rect(repair,x0-3,y0-3,120,120,'#d8bc85');
      rect(repair,x0,y0,114,114,'#fff0c8');
      for(let b=0;b<57/sample;b++) for(let a=0;a<57/sample;a++) {
        const x=a*sample-27+(row?row-1:0), y=b*sample-27+(row?1:0);
        const top=color(x,y)===206, bottom=color(x-delta,y)===18;
        if(!top&&!bottom) continue;
        positions[Number(bottom)].push(a);
        rect(repair,x0+a*cell,y0+b*cell,cell,cell,top?'#ce3922':'#12252a');
      }
      const mid=xs=>(Math.min(...xs)+Math.max(...xs))/2;
      const gap=mid(positions[1])-mid(positions[0]);
      text(repair,gap?gap+' px':'TIE',x0+57,y0+132,16,gap?teal:rust);
    }
  }
  text(repair,'Magnified crops of B’s left gauge. Each number gives the horizontal margin in output pixels.',560,685,17,dark,500);

  // Sweep all phases of the same six-tick pulse under manual control.
  const latencies=[];
  $('held').click();
  for(let phase=0;phase<12;phase++) {
    jump(phase);
    $('left').click();
    let first=null;
    for(let t=0;t<=6;t++) {
      if(t===6) $('right').click();
      const gaps=windows().map(read);
      checkText(state(),gaps);
      if(t<6 && gaps[0]>0 && first===null) first=t;
      $('step').click();
    }
    latencies.push(first);
  }
  return {hero,atlas:raw(atlas),pulse:raw(pulse),repair:raw(repair),samples,latencies};
}

async function main() {
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1365,height:850}});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(!r.url().startsWith('file:')) errors.push(r.url())});
    await page.goto(pathToFileURL(local('index.html')).href);
    const result=await page.evaluate(capture);
    assert.deepEqual(result.latencies,[0,null,null,null,null,null,null,5,4,3,2,1]);
    console.log('Recovered both displayed tank readings from 720 paired samples.');
    console.log('First held high by pulse phase',result.latencies);
    const state=async()=>JSON.parse(await page.evaluate(()=>window.render_game_to_text()));
    await page.reload();
    await page.keyboard.press('ArrowLeft');
    assert.equal((await state()).p,3);
    await page.keyboard.press('ArrowRight');
    assert.equal((await state()).p,2);
    await page.keyboard.press('Space');
    assert.equal((await state()).tick,13);
    await page.keyboard.press('d');
    assert.equal((await state()).tick,24);
    await page.click('#pulse');
    assert.equal((await state()).tick,255);
    await page.click('#held');
    assert.equal((await state()).a,'Right');
    await page.click('#live');
    assert.equal((await state()).a,'Left');
    await page.evaluate(()=>window.advanceTime(100));
    assert.equal((await state()).a,'Right');
    await page.click('#play');
    await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).tick>261);
    await page.click('#play');
    assert.equal((await state()).running,false);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.click('#pulse');
    assert.equal((await state()).reduced,true);
    for(const width of [320,390,700,701,768,1365]) {
      await page.setViewportSize({width,height:780});
      await page.waitForFunction(w=>document.querySelector('canvas').width===(w<=700?624:1248),width);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
      await page.click('#right');
      assert.equal((await state()).p,2);
      await page.click('#left');
      assert.equal((await state()).p,3);
      // Stacking the rigs must retain the native mark pixels.
      const gaps=await page.evaluate(()=>{
        const g=document.querySelector('canvas').getContext('2d');
        return [0,1].map(i=>{
          const x=g.canvas.width===624?173:173+624*i;
          const y=g.canvas.width===624?257+444*i:257;
          const patch=g.getImageData(x-82,y-30,165,61).data;
          const xs=color=>Array.from({length:patch.length/4},(_,n)=>n)
            .filter(n=>patch[4*n]===color).map(n=>n%165);
          return Math.min(...xs(206))-Math.min(...xs(18));
        });
      });
      assert.deepEqual(gaps,[11,33]);
    }
    assert.deepEqual(errors,[]);
    console.log('Keyboard, pump, pulse, playback, reduced motion and six widths passed.');
    if(write) {
      fs.writeFileSync(local('comparison.png'),png(result.hero));
      fs.writeFileSync(local('atlas.png'),png(result.atlas));
      fs.writeFileSync(local('pulse.png'),png(result.pulse));
      fs.writeFileSync(local('repair.png'),png(result.repair));
      fs.writeFileSync(local('samples.csv'),result.samples);
      console.log('Rebuilt four figures and the raw window signatures.');
    } else {
      const expected=fs.readFileSync(local('samples.csv'),'utf8').replace(/\r\n/g,'\n');
      assert.equal(result.samples,expected);
      console.log('All window signatures match samples.csv.');
    }
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
