/* Optional local checks with the repository's Playwright installation. MIT. */
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const load = (name, encoding = "utf8") => fs.readFileSync(path.join(__dirname, name), encoding);
const html = load("index.html");
const images = {};
for (const file of fs.readdirSync(path.join(__dirname,"png"))) {
  if (file.endsWith(".png")) images[file] = load("png/"+file, "base64");
}
const wiring = JSON.parse(load("wiring.json"));

async function compare({images, wiring, words}) {
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const fail = message => {throw Error(lang+" "+message);};
  const number = new Intl.NumberFormat(lang);
  const formatted = (key,values)=>words[key].replace(/\{([a-z]+)\}/g,(_,n)=>number.format(values[n]));
  // Compare the RLE views to the browser's own PNG decoder.
  const decoded = {};
  for (const [name, source] of Object.entries(images)) {
    const img = new Image();
    img.src = "data:image/png;base64,"+source;
    await img.decode();
    decoded[name] = img;
  }
  const scratch = document.createElement("canvas");
  scratch.width=192; scratch.height=112;
  const ctx=scratch.getContext("2d", {willReadFrequently:true});
  const baseline = name => {
    ctx.drawImage(decoded["pass.png"],0,0);
    ctx.drawImage(decoded[name],39,22);
    return ctx.getImageData(0,0,192,112).data;
  };
  const pixels = id => $(id).querySelector("canvas").getContext("2d")
    .getImageData(0,0,192,112).data;
  const lenses = [[],[]];
  for (const [side,x] of [51,139].entries()){
    for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
      if(i*i+j*j<=17 && !(j===-1&&(i===-1||i===-2)) && !(j===-2&&i===-1))
        lenses[side].push((74+j)*192+x+i);
    }
  }
  function oracle(name,dir,edit){
    const set=new Set();
    for (let side=0;side<2;side++) {
      lenses[side].forEach((index,n)=>{
        let front=(dir==="west")===(side===0);
        if(name==="swap"|| (name==="half" && n<27)|| (name==="shared" && dir==="west"))
          front=!front;
        if(edit==="both" || (edit!=="none" && (name==="merge"||front===(edit==="lead"))))
          set.add(index);
      });
    }
    return set;
  }
  function verify(id,base,mask,trace,row,context){
    const img=pixels(id);
    for(let p=0;p<192*112;p++){
      const i=p*4;
      const color=(img[i]<<16)+(img[i+1]<<8)+img[i+2];
      const neutral=(base[i]<<16)+(base[i+1]<<8)+base[i+2];
      if(trace ? (color===0xffffff)!==mask.has(p) :
        color!==(mask.has(p)?0x48f1c8:neutral))
        fail(context+" "+id+" at "+p);
    }
    const imgName=$(id).querySelector("canvas").getAttribute("aria-label");
    const l=[...mask].filter(p=>p%192<96).length,r=mask.size-l;
    const alt=(id==="source"?"altSource":"altDest")+(trace?"Mask":"");
    if(imgName!==words[alt]+" "+formatted("altCounts",{l,r}))fail(context+" label");
    const slips=$(id).querySelectorAll(".slips span");
    if(slips[0].textContent!==formatted("left",{n:l}) ||
       slips[1].textContent!==formatted("right",{n:r}))fail(context+" side counts");
    const slots=formatted("slots",{a:row.lead,b:row.tail});
    if($(id).querySelector(".caption span").textContent!==slots)fail(context+" controls");
  }
  let count=0;
  for (const name of Object.keys(wiring))for(const dir of ["east","west"]){
    const a=baseline(dir+".png"), b=baseline(wiring[name][dir].source);
    for(const edit of ["none","lead","tail","both"])for(const trace of [false,true]){
      $("case").value=name;
      document.querySelector('input[value="'+dir+'"]').checked=true;
      document.querySelector('input[value="'+edit+'"]').checked=true;
      $("mask").checked=trace;
      $("case").dispatchEvent(new Event("change"));
      const key=[name,dir,edit,trace].join("/");
      const expected=oracle("original",dir,edit), actual=oracle(name,dir,edit);
      verify("source",a,expected,trace,wiring.original[dir],key);
      verify("dest",b,actual,trace,wiring[name][dir],key);
      const m=[...expected].filter(p=>!actual.has(p)).length;
      const e=[...actual].filter(p=>!expected.has(p)).length;
      const cut=name==="shift";
      const status=m||e?formatted("bad",{m,e}):cut?words.cutout:edit==="none"?words.plain:words.match;
      const checks={
        status,
        base:cut?formatted("different",{n:2195}):words.same,
        slots:["bank","merge","shift"].includes(name)?words.differ:words.same,
        counts:cut||expected.size!==actual.size?words.differ:words.same
      };
      for(const [field,label] of Object.entries(checks)){
        if($(field).textContent!==label)fail(key+" "+field);
      }
      if($("status").hasAttribute("data-problem")!==!!(m||e||cut))fail(key+" warning");
      if(document.documentElement.scrollWidth>innerWidth)fail(key+" overflow");
      count++;
    }
  }
  return count;
}

async function inspect(browser, width, touch) {
  const ctx=await browser.newContext({offline:true,viewport:{width,height:900},
    isMobile:touch, hasTouch:touch,deviceScaleFactor:touch?2:1});
  const errors=[];
  await ctx.route("**/*",r=>{errors.push(r.request().url());return r.abort();});
  const page=await ctx.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  await page.setContent(html);
  assert.equal(await page.getByRole("combobox",{name:"Handoff"}).count(),1);
  assert.equal(await page.getByRole("radio").count(),6);
  assert.equal(await page.getByRole("img",{name:/pixels changed/}).count(),2);
  assert.equal(await page.getByRole("group",{name:"Palette edit"}).count(),1);
  assert.equal(await page.locator('[aria-live="polite"][aria-atomic="true"]').count(),1);
  if(touch){
    await page.getByRole("radio",{name:"Both amber"}).tap();
    assert.equal(await page.locator("#status").textContent(),"Both amber pictures match");
    await page.getByRole("radio",{name:"Lead mint"}).tap();
    assert.match(await page.locator("#status").textContent(),/54 missed/);
  }else{
    const key=button=>page.keyboard.press(button);
    await key("Tab");await key("Tab");await key("ArrowDown");
    assert.equal(await page.locator("#case").inputValue(),"wired");
    await key("Tab");await key("ArrowRight");
    assert(await page.getByRole("radio",{name:/East/}).isChecked());
    assert(await page.locator("input:focus-visible").count());
    await key("Tab");await key("ArrowLeft");
    assert(await page.getByRole("radio",{name:"Both amber"}).isChecked());
    await key("Tab");await key("Space");
    assert(await page.getByRole("checkbox",{name:"Trace edited pixels"}).isChecked());
    await key("Tab");await key("Enter");
    assert(await page.locator("#preset[open]").count());
    assert.equal(await page.locator("#new li").count(),14);
  }
  const count = await page.evaluate(compare,{images,wiring,words:translations.en});
  assert.equal(count,128);
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log(width+" CSS pixels, "+count+" states passed");
}

const translations=JSON.parse(html.split('<script id="languages" type="application/json">')[1].split("</script>")[0]);
const workshopURL=pathToFileURL(path.join(__dirname,"index.html")).href;

function editionLayout(words){
  const $=id=>document.getElementById(id);
  const verify=(ok,what)=>{if(!ok)throw Error(document.documentElement.lang+" / "+innerWidth+" / "+what);};
  const fmt=(key,v)=>words[key].replace(/\{([a-z]+)\}/g,(_,n)=>v[n].toLocaleString(document.documentElement.lang));
  verify(document.title.endsWith(words.title),"title");
  verify(document.querySelector(".views").getAttribute("aria-label")===words.pair,"chart label");
  verify($("languageLabel").textContent===$("language").selectedOptions[0].textContent,"native name");
  verify(document.querySelectorAll(".strip [aria-label]").length===29,"chip names");
  verify(document.querySelector("#old li").getAttribute("aria-label")===fmt("swatch",{i:1,hex:"191932"}),"chip language");
  for(const node of document.querySelectorAll("[data-t]"))verify(node.textContent===words[node.dataset.t],node.dataset.t);
  for(const row of $("case").options)verify(row.textContent===words.labels[row.value],"case "+row.value);
  for(const key of ["caseLabel","languageLabel","status","explain","base","slots","counts"]){
    verify($(key).textContent && !/[{}]/.test($(key).textContent),"message "+key);
  }
  verify(document.documentElement.scrollWidth<=innerWidth+1,"page overflow");
  for(const node of document.querySelectorAll("[data-t],.btn,.select,.caption,.slips,.facts,.select span,#status,#explain")){
    if(!node.getClientRects().length)continue;
    const rect=node.getBoundingClientRect();
    verify(rect.left>=-1 && rect.right<=innerWidth+1,"outside page "+node.textContent.slice(0,40));
    verify(node.scrollWidth<=node.clientWidth+1 || node.clientWidth===0,"clipping "+node.textContent.slice(0,40));
  }
  const dir=document.querySelector('input[name="route"]:checked').value;
  const key=$("case").value;
  const tag=key==="shared"?(dir==="west"?"sharedWest":"sharedEast"):key+"Note";
  verify($("explain").textContent===words[tag]+($("mask").checked?" "+words.traceLegend:""),"explanation");
  verify($("caseLabel").textContent===words.labels[key],"selection");
  for(const [i,canvas] of document.querySelectorAll("canvas").entries()){
    const alt=(i?"altDest":"altSource")+($("mask").checked?"Mask":"");
    verify(canvas.getAttribute("aria-label").startsWith(words[alt]+" "),"image alternative");
  }
}

async function checkEditions(browser){
  const ctx=await browser.newContext({offline:true,viewport:{width:320,height:900}});
  const errors=[];
  await ctx.route("**/*",r=>{
    if(r.request().url().split("#")[0]===workshopURL)return r.continue();
    errors.push(r.request().url().slice(0,150));
    return r.abort();
  });
  const page=await ctx.newPage();
  page.on("pageerror",e=>errors.push(e.message));
  const change=(id,code)=>page.locator("#"+id).selectOption(code);
  const language=()=>page.locator("html").getAttribute("lang");
  const live=()=>page.evaluate(()=>[
    ...[...document.querySelectorAll("details")].map(node=>node.open),
    ...[...document.querySelectorAll("input")].map(node=>node.checked),
    document.getElementById("case").value,
    ...[...document.querySelectorAll("canvas")].map(node=>node.toDataURL())
  ]);
  const codes=Object.keys(translations);
  for(const [i,code] of codes.entries()){
    await page.goto("about:blank");
    await page.goto(workshopURL+"#"+code);
    assert.equal(await language(),code);
    const words=translations[code];
    for(const label of [words.language,words.handoff]){
      assert.equal(await page.getByRole("combobox",{name:label,exact:true}).count(),1);
    }
    assert.equal(await page.getByRole("link",{name:words.home}).getAttribute("href"),"https://dlcksghl159.github.io/realism-lab/");
    assert.equal(await page.getByRole("link",{name:words.article}).getAttribute("href"),"https://github.com/dlcksghl159/realism-lab/tree/main/studies/palette-roles/");
    assert.equal(await page.getByRole("link",{name:words.article}).getAttribute("hreflang"),"en");
    assert.equal(await page.getByRole("group",{name:words.travel,exact:true}).count(),1);
    assert.equal(await page.getByRole("group",{name:words.edit,exact:true}).count(),1);
    for(const key of ["east","west","none","lead","tail","both"]){
      assert.equal(await page.getByRole("radio",{name:words[key],exact:true}).count(),1);
    }
    await change("case","half");
    await page.getByRole("radio",{name:words.east,exact:true}).check();
    await page.getByRole("radio",{name:words.tail,exact:true}).check();
    await page.getByRole("checkbox",{name:words.trace,exact:true}).check();
    await page.locator("summary").nth(0).click();
    await page.locator("summary").nth(1).click();
    const before=await live(), next=codes[(i+1)%codes.length];
    await change("language",next);
    assert.equal(await language(),next);
    assert.equal(new URL(page.url()).hash,"#"+next);
    assert.ok((await live()).every((v,i)=>v===before[i]),"lost state from selector in "+code);
    await page.evaluate(target=>{location.hash=target;},code);
    await page.waitForFunction(want=>document.documentElement.lang===want,code);
    assert.ok((await live()).every((v,i)=>v===before[i]),"lost state from URL in "+code);
    for(const [width,zoom] of [[1200,100],[390,100],[320,100],[320,200]]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(z=>{document.documentElement.style.fontSize=z+"%";},zoom);
      for(const id of Object.keys(wiring)){
        await change("case",id);
        await page.evaluate(editionLayout,words);
      }
    }
    await page.evaluate(()=>{document.documentElement.style.fontSize="100%";});
    assert.equal(await page.evaluate(compare,{images,wiring,words}),128);
  }
  await page.goto("about:blank");
  await page.goto(workshopURL);
  assert.equal(await language(),"en");
  await page.keyboard.press("Tab");
  assert(await page.locator("#language:focus").count());
  await page.keyboard.press("ArrowDown");
  assert.equal(await language(),"ko");
  await page.keyboard.press("Tab");
  assert(await page.locator("#case:focus").count());
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.locator("#case").inputValue(),"wired");
  assert.deepEqual(errors,[]);
  await ctx.close();
  console.log("9 direct links, article links, keyboard, preserved state and 288 layouts passed");
  console.log("1,152 localized states passed with image, label, side counts and status checks");
}

(async()=>{
  const browser=await chromium.launch({args:["--disable-background-networking",
    "--disable-component-update","--disable-sync","--host-resolver-rules=MAP * ~NOTFOUND"]});
  try{
    for(const width of [320,390,768,1200])await inspect(browser,width,width<600);
    await checkEditions(browser);
  }finally{
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
