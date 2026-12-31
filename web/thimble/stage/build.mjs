/** Build the two offline installations directly from the published strips and keys. */
import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const at = name => new URL(name,import.meta.url)
const read = async name => (await readFile(at(name),'utf8')).replaceAll('\r\n','\n')
const source = '../../../studies/thimble/mooring/'
const tags = ['en','ko','ja','zh-Hans','zh-Hant','fr','de','es','pt-BR']
const fields = s => s.match(/\{\w+\}/g)?.sort() || []
const text = {}
const [html,css,rows]=await Promise.all(['page.html','page.css',source+'keys.tsv'].map(read))
for(const tag of tags) {
  const t = text[tag]=JSON.parse(await read('text/'+tag+'.json'))
  assert.deepEqual(Object.keys(t),Object.keys(text.en),tag)
  for(const [key,value] of Object.entries(t)) {
    assert.ok(typeof value==='string' && value.trim() && !/[<>]/.test(value),tag+' '+key)
    assert.deepEqual(fields(value),fields(text.en[key]),tag+' '+key)
  }
}
for(const m of html.matchAll(/data-(?:t|label|tip)="(\w+)"/g)) assert.ok(text.en[m[1]],m[1])
const langs=tags.map(tag=>'<option lang="'+tag+'" value="'+tag+'">'+text[tag].name+'</option>').join('')
const keys={Run:[],Rest:[]}
const [head,...data]=rows.trim().split('\n').map(row=>row.split('\t'))
for(const values of data) {
  const row=Object.fromEntries(head.map((k,i)=>[k,values[i]]))
  const q=Number(row.quarter)
  if(q%4!==0 || q<0 || q>=96 || !Object.hasOwn(keys,row.action)) continue
  const poses=keys[row.action]
  assert.equal(poses.length,q/4)
  poses.push(['jointY','nearX','farX','nearZ','farZ'].map(k=>Number(row[k])))
}
const define={__TEXT__:JSON.stringify(text),__KEYS__:JSON.stringify(keys)}
let encoded=0
for(const [action,poses] of Object.entries(keys)) {
  assert.equal(poses.length,24)
  assert.ok(poses.flat().every(Number.isFinite))
  const png=await readFile(at(source+action+'.png'))
  assert.equal(png.readUInt32BE(16),1152)
  assert.equal(png.readUInt32BE(20),48)
  const uri='data:image/png;base64,'+png.toString('base64')
  define['__'+action.toUpperCase()+'__']=JSON.stringify(uri)
  encoded+=uri.length
}
const bundle=await build({
  entryPoints:[fileURLToPath(at('page.mjs'))],
  define,bundle:true,write:false,format:'iife',charset:'utf8',target:'es2020',minify:true,
})
const js=bundle.outputFiles[0].text
assert.ok(!/<\/script/i.test(js))
const logo=html.match(/<svg class="logo".*?<\/svg>/s)[0]
  .replace('class="logo"', 'xmlns="http://www.w3.org/2000/svg"').replace(/\s+/g,' ')
const out=html.replace('<!-- options -->',()=>langs)
  .replace('data:image/svg+xml,ICON',()=> 'data:image/svg+xml,'+encodeURIComponent(logo))
  .replace('/* style */',()=>css)
  .replace('/* script */',()=>js)
assert.ok(Buffer.byteLength(out)<320000)
for(const dest of ['../../../docs/footing/index.html','../../../skills/realism-lab/scripts/footing.html']) {
  if(process.argv.includes('--check')) assert.ok((await read(dest))===out,'Rebuild '+dest)
  else {
    await mkdir(new URL('.',at(dest)),{recursive:true})
    await writeFile(at(dest),out)
  }
}
console.log(tags.length,'languages, both copies',Buffer.byteLength(out),'bytes including',encoded,'of embedded PNG data')
