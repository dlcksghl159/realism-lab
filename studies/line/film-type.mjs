/** Render the comparison keys with the same local typefaces as the game. */
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { edits } from './film-cut.mjs'
const home = new URL('../../docs/', import.meta.url),
  stage = new URL('../../.local/line/film/type/', import.meta.url)
await mkdir(stage, { recursive: true })
const font = async (name) =>
  (await readFile(new URL('fonts/' + name + '.woff2', home))).toString('base64')
const crest = await readFile(new URL('line/signal.svg', home), 'utf8')
const css = `
@font-face{font-family:Line;src:url(data:font/woff2;base64,${await font('fraunces')});font-weight:100 900}
@font-face{font-family:Rail;src:url(data:font/woff2;base64,${await font('instrument')});font-weight:400 700}
*{margin:0;box-sizing:border-box}
body{color:#fff0c9;display:grid;width:1920px;height:1080px;font:650 30px Rail,sans-serif}
.tint{position:absolute;inset:0;background:linear-gradient(0deg,#071c18f7 0%,#061713b8 10%,transparent 23%)}
.compare{display:flex;align-items:center;gap:32px;position:absolute;bottom:63px;height:96px;left:50%;transform:translateX(-50%);white-space:nowrap;text-shadow:0 2px 6px #0415108a}
h2{font:580 54px/1 Line;letter-spacing:-.025em}
.no{font:670 35px/1 Rail;color:#ffd585;letter-spacing:.09em;border:2px solid #ffe1a5;padding:8px 10px;border-radius:8px}
.state{display:flex;position:absolute;align-items:center;bottom:79px;height:64px;font:700 37px/1 Rail;gap:19px;text-shadow:0 2px 8px #071910}
.state:before{content:"";display:block;width:23px;height:23px;border-radius:50%;border:4px solid currentColor;box-shadow:0 2px 7px #0719105c}
.off{right:99px;color:#fff8e4;flex-direction:row-reverse}
.on{left:99px;color:#ffda86}
.on:before{background:currentColor}
.title{display:grid;align-content:center;justify-items:center;text-align:center;padding-right:1062px;
 background:linear-gradient(90deg,#041f1cf7,#07291fea 16%,#092821ab 31%,transparent 56%),linear-gradient(0deg,#051e1877,transparent 28%,transparent 74%,#14130244)}
h1{font:655 189px/.868 Line;letter-spacing:-.055em;font-variation-settings:'SOFT' 42,'WONK' 1,'opsz' 120;text-shadow:0 4px 14px #0b1a10a6}
h1 span{display:flex;align-items:center;justify-content:center;gap:34px;font:650 55px/.96 Line;letter-spacing:-.02em;color:#ffcf74;margin:0 0 17px}
h1 span:before,h1 span:after{content:"";display:block;height:9px;width:116px;border-block:2px solid #edc574;transform:skew(-29deg)}
h1 span:after{transform:skew(29deg)}
h1 b{display:block;font-size:1.074em;font-weight:inherit}
p{color:#ffe8b7;font-size:33px;font-weight:550;margin-top:54px;letter-spacing:.026em}
footer{display:flex;align-items:center;gap:14px;font:600 29px Line;color:#fff4d0;margin-top:93px}
footer svg{width:58px;height:58px}
`
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  await p.setContent(
    '<!doctype html><html lang="en"><meta charset="utf-8"><style>' +
      css +
      '</style><body></body></html>',
  )
  const shot = async (name, text) => {
    await p.evaluate(async (html) => {
      document.body.innerHTML = html
      await document.fonts.load('650 55px Line')
      await document.fonts.load('700 37px Rail')
      await document.fonts.ready
    }, text)
    await p.screenshot({ path: fileURLToPath(new URL(name + '.png', stage)), omitBackground: true })
  }
  let n = 0
  for (const { name, caption } of edits)
    if (caption)
      await shot(
        name,
        `<div class="tint"></div><div class="compare"><span class="no">0${++n}</span><h2>${caption}</h2></div>`,
      )
  await shot('on', '<span class="state on">On</span>')
  await shot('off', '<span class="state off">Off</span>')
  await shot(
    'title',
    `<div class="title"><h1><span>The</span>Orchard<b>Line</b></h1><p>A miniature railway puzzle</p><footer>${crest}Realism Lab</footer></div>`,
  )
} finally {
  await browser.close()
}
