// Render original Godot bytes through hardware bilinear sampling and blending.
// The page contains no network resources. Output is a new local capture directory.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { gzipSync, gunzipSync } from 'node:zlib'
import { chromium } from 'playwright'
const root = path.dirname(fileURLToPath(import.meta.url))
if (!process.argv[2]) throw Error('Supply a fresh output folder')
const dest = path.resolve(process.argv[2])
fs.mkdirSync(dest, { recursive: true })
const index = JSON.parse(fs.readFileSync(path.join(root, 'engines.json')))
const hash = Object.entries(index).find(([v]) => v.startsWith('4.8.'))[1]
const sha = (b) => createHash('sha256').update(b).digest('hex')
const bytes = gunzipSync(fs.readFileSync(path.join(root, hash.slice(0, 16) + '.json.gz')))
assert.equal(hash, sha(bytes))
const source = JSON.parse(bytes)
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage()
  const info = await page.evaluate((data) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
    })
    if (!gl) throw Error('A WebGL 2 render context is needed')
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
    gl.disable(gl.DITHER)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    const target = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, target)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 64, 64)
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw Error('Missing framebuffer')
    const program = gl.createProgram()
    function attach(kind, text) {
      const s = gl.createShader(kind)
      gl.shaderSource(s, text)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program, s)
    }
    attach(
      gl.VERTEX_SHADER,
      `#version 300 es
 void main(){
  vec2 p=vec2(gl_VertexID==1?3.0:-1.0,gl_VertexID==2?3.0:-1.0);
  gl_Position=vec4(p,0.0,1.0);
 }
 `,
    )
    attach(
      gl.FRAGMENT_SHADER,
      `#version 300 es
 precision highp float;
 uniform highp sampler2D image;
 uniform vec2 offset;
 uniform vec2 turn;
 uniform float scale;
 uniform int grid;
 out vec4 pixel;
 vec4 atPoint(vec2 p){
   vec2 a=(p-offset-32.0)/scale;
   float denom=32.0*turn.x-a.x*turn.y;
   if(denom<=0.0)return vec4(0.0);
   float u=32.0*a.x/denom;
   float v=a.y*(32.0+u*turn.y)/32.0;
   if(max(abs(u),abs(v))>8.0)return vec4(0.0);
   return textureLod(image,vec2(u,v)/16.0+0.5,0.0);
 }
 void main(){
   vec4 value=vec4(0.0);
   for(int y=0;y<grid;y++)
   for(int x=0;x<grid;x++){
     vec2 off=(vec2(x,y)+0.5)/float(grid)-0.5;
     value+=atPoint(gl_FragCoord.xy+off);
   }
   pixel=value/float(grid*grid);
 }
 `,
    )
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const loc = (name) => gl.getUniformLocation(program, name)
    const textures = {}
    for (const [key, hex] of Object.entries(data)) {
      const n = 16 * Number(key.split('-')[1])
      const t = gl.createTexture()
      textures[key] = t
      const img = Uint8Array.from(hex.match(/../g), (v) => parseInt(v, 16))
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }
    gl.enable(gl.BLEND)
    window.draw = ([art, scale, angle, phase, density, mode, grid]) => {
      const texture = textures[[art, density, mode === 'twice' ? 'premul' : mode].join('-')]
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform2fv(
        loc('offset'),
        [
          [0, 0],
          [0.25, 0.5],
          [0.5, 0.75],
          [0.75, 0.25],
        ][phase],
      )
      const rad = (angle * Math.PI) / 180
      gl.uniform2f(loc('turn'), Math.cos(rad), Math.sin(rad))
      gl.uniform1f(loc('scale'), scale)
      gl.uniform1i(loc('grid'), grid)
      const b = art === 'white' ? 1 : 0
      gl.clearColor(b, b, b, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.blendFuncSeparate(
        mode === 'premul' ? gl.ONE : gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ZERO,
      )
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const bytes = new Uint8Array(64 * 64 * 4)
      gl.readPixels(0, 0, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Draw failed')
      return btoa(String.fromCharCode(...bytes))
    }
    return { renderer, version: gl.getParameter(gl.VERSION) }
  }, source)
  const jobs = []
  for (const grid of [1, 4])
    for (const art of ['white', 'pair'])
      for (const scale of [1, 2, 3])
        for (const angle of [0, 55, 74])
          for (const phase of [0, 1, 2, 3])
            for (const density of [1, 2, 3])
              for (const mode of grid === 1 ? ['raw', 'repair', 'premul', 'twice'] : ['premul'])
                jobs.push([art, scale, angle, phase, density, mode, grid])
  const data = []
  for (let k = 0; k < jobs.length; k += 48) {
    const strings = await page.evaluate(
      (part) => part.map((job) => window.draw(job)),
      jobs.slice(k, k + 48),
    )
    for (const s of strings) data.push(Buffer.from(s, 'base64'))
  }
  const raw = Buffer.concat(data)
  assert.equal(raw.length, jobs.length * 64 * 64 * 4)
  const summary = {
    ...info,
    engine: browser.version(),
    input: hash,
    frames: jobs.length,
    sha256: sha(raw),
  }
  console.log(summary)
  fs.writeFileSync(path.join(dest, 'rgba.gz'), gzipSync(raw, { level: 9 }), { flag: 'wx' })
  fs.writeFileSync(path.join(dest, 'renderer.json'), JSON.stringify(summary, null, 2) + '\n', {
    flag: 'wx',
  })
} finally {
  await browser.close()
}
