import { section } from './section.mjs'
import { stationMesh } from './station.mjs'
import { frame, POSTS, CAPE } from "./model.mjs"
import { artwork, randomSequence } from "./coast.mjs"
import { skyPass, waterPass, stationPass, haloPass } from "./shaders.mjs"

export { surface } from "./model.mjs"

function pipeline(gl,[vertex,fragment]) {
  const program=gl.createProgram()
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program,gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const location=name=>gl.getUniformLocation(program,name)
  for (const [unit,name] of ["skyMap","landMap","variation","mirrorMap"].entries())
    gl.uniform1i(location(name),unit)
  const state=location("view"), wave=location("wave"), phase=location("phase")
  function use(shot) {
    const [k,q,a,b,t,s]=shot.terms
    gl.useProgram(program)
    gl.uniform4f(state,shot.cameraX,shot.time,shot.width/shot.height,shot.detail?1:0)
    gl.uniform4f(wave,k,q,a,b)
    gl.uniform2f(phase,t,s)
  }
  return {use,location,dispose(){gl.deleteProgram(program)}}
}

function texture(gl,slot,image) {
  const tx=gl.createTexture()
  gl.activeTexture(gl.TEXTURE0+slot)
  gl.bindTexture(gl.TEXTURE_2D,tx)
  if(image) {
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  } else {
    const rng=randomSequence(5185)
    const buffer=Uint8Array.from({length:256*256*4},()=>rng()*256)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
  }
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(gl.TEXTURE_2D)
  return tx
}

function graphics(gl,plates) {
  const sky=pipeline(gl,skyPass), ocean=pipeline(gl,waterPass)
  const station=pipeline(gl,stationPass), halo=pipeline(gl,haloPass)
  const sideID=station.location("side"),lampID=halo.location("lamp")
  const stationID=ocean.location("stations[0]"),plateID=sky.location("plates")
  const maps=[texture(gl,0,plates.sky),texture(gl,1,plates.cape),texture(gl,2)]
  const vao=gl.createVertexArray(), vbo=gl.createBuffer()
  const mesh=stationMesh(), count=mesh.length/10
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW)
  for(let attribute=0;attribute<4;attribute++){
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute,attribute===3?1:3,gl.FLOAT,false,40,attribute*12)
  }
  gl.bindVertexArray(null)
  const mirror=gl.createTexture(),buffer=gl.createFramebuffer(),depth=gl.createRenderbuffer()
  let w=0,h=0
  function reflect(shot){
    gl.activeTexture(gl.TEXTURE3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    if(shot.width!==w||shot.height!==h) {
      w=shot.width
      h=shot.height
      gl.bindTexture(gl.TEXTURE_2D,mirror)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror,0)
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
        throw new Error("Incomplete station reflection")
    }
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.clearColor(0,0,0,0)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    drawStations(shot,-1)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,mirror)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  function drawStations(shot,side) {
    gl.enable(gl.DEPTH_TEST)
    station.use(shot)
    gl.uniform1f(sideID,side)
    gl.bindVertexArray(vao)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.bindVertexArray(null)
  }
  const limits=ocean.location("limits")
  const depths=[5,17,23,32,45,64,91,132,195,283,420,640,928,CAPE]
  const columns=x=>Math.sign(x)*(
    x<0?columns(-x):x<128?x*4:x<256?512+2*(x-128):x<512?768+x-256:1024+(x-512)/2)
  const stations=new Float32Array(POSTS.flat())
  function draw(shot) {
    gl.viewport(0,0,shot.width,shot.height)
    reflect(shot)
    gl.disable(gl.DEPTH_TEST)
    sky.use(shot)
    gl.uniform1f(plateID,Math.max(0,1.35*Math.log2(540/shot.height)))
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    ocean.use(shot)
    gl.uniform3fv(stationID,stations)
    // Shorter triangles keep bounding boxes local on software rasterisers.
    for(let i=1;i<depths.length;i++){
      const halfWidth=(depths[i]+1)*shot.width/(2*shot.lens)
      const first=Math.floor(columns(shot.cameraX-halfWidth))
      const last=Math.ceil(columns(shot.cameraX+halfWidth))
      gl.uniform2f(limits,depths[i-1],depths[i])
      gl.drawArrays(gl.TRIANGLE_STRIP,(8192+first)*2,(last-first+1)*2)
    }
    drawStations(shot,1)
    gl.disable(gl.DEPTH_TEST)
    halo.use(shot)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    for(const [x,z,s] of POSTS){
      gl.uniform3f(lampID,x,9.5*s,z)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }
    gl.disable(gl.BLEND)
  }
  function dispose() {
    for(const p of [sky,ocean,station,halo]) p.dispose()
    for(const tx of [...maps,mirror]) gl.deleteTexture(tx)
    gl.deleteRenderbuffer(depth)
    gl.deleteFramebuffer(buffer)
    gl.deleteBuffer(vbo)
    gl.deleteVertexArray(vao)
  }
  return {draw,dispose}
}

export function createSea(canvas,{fallback=false,software=false}={}) {
  const gl=fallback?null:canvas.getContext("webgl2",{
    alpha:false,antialias:true,preserveDrawingBuffer:true,
    failIfMajorPerformanceCaveat:!software
  })
  const ctx=gl?null:canvas.getContext("2d",{alpha:false})
  if(!gl&&!ctx)throw new Error("Sea needs a fresh canvas")
  const kind=gl?"webgl2":"section"
  let renderer=gl?graphics(gl,artwork()):section(ctx,artwork())
  let closed=false,last
  function draw(options={}) {
    if(closed)throw new Error("Sea renderer disposed")
    const shot=frame(options,!gl)
    shot.kind=kind
    if(canvas.width!==shot.width) canvas.width=shot.width
    if(canvas.height!==shot.height) canvas.height=shot.height
    last=shot
    if(renderer)renderer.draw(shot)
    return shot
  }
  function lost(event) {
    event.preventDefault()
    renderer=null
  }
  function restored(){
    renderer=graphics(gl,artwork())
    if(last)renderer.draw(last)
  }
  if(gl){
    canvas.addEventListener("webglcontextlost",lost)
    canvas.addEventListener("webglcontextrestored",restored)
  }
  function dispose(){
    if(closed)return
    if(gl){
      canvas.removeEventListener("webglcontextlost",lost)
      canvas.removeEventListener("webglcontextrestored",restored)
    }
    renderer?.dispose()
    renderer=last=null
    closed=true
  }
  return Object.freeze({kind,draw,dispose})
}
