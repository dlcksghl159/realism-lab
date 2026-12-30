import {
 Color, DataTexture, RedFormat, LinearFilter, LinearMipmapLinearFilter, DoubleSide, Mesh, MeshDepthMaterial, ShaderMaterial, Vector2, Vector3, Vector4, Matrix4,
 PlaneGeometry, DepthTexture, WebGLRenderer, WebGLRenderTarget, HalfFloatType, UnsignedByteType, NearestFilter,
 OrthographicCamera, PerspectiveCamera, Scene, NoBlending, DepthFormat, UnsignedIntType,
} from 'three'
import {cart} from './cart.mjs'
import {house,sign} from './house.mjs'
import {rig,signX,SIGN_Y,SIGN_Z} from './lens.mjs'
import vertexShader from './surface.vert'
import fragmentShader from './surface.frag'
import grade from './grade.frag'

// Soft, static occlusion estimated from planter footprints only.
// The same world position keeps this cue when an occluder leaves the frame.
function footprints(centers){
 const w=384,h=768,scale=w/8,mask=new Uint8Array(w*h)
 mask.fill(255)
 for(const [x,z,r] of centers) {
   const x0=(x+4)*scale-.5, z0=(z+9)*scale-.5, extent=3*r*scale
   for(let i=Math.max(0,Math.floor(z0-extent)); i<=Math.min(h-1,z0+extent); i++)
   for(let j=Math.max(0,Math.floor(x0-extent)); j<=Math.min(w-1,x0+extent); j++){
     const edge=Math.max(0,Math.hypot(i-z0,j-x0)/(r*scale)-1)
     const dim=.69*Math.exp(-12*edge)+.28*Math.exp(-2.5*edge*edge)
     mask[i*w+j]=Math.round(mask[i*w+j]*(1-dim))
   }
 }
 const data=new DataTexture(mask,w,h,RedFormat)
 data.magFilter=LinearFilter
 data.minFilter=LinearMipmapLinearFilter
 data.generateMipmaps=true
 data.needsUpdate=true
 return data
}

function depthMap(w,h) {
 const depth=new DepthTexture(w,h,UnsignedIntType)
 depth.format=DepthFormat
 depth.magFilter=depth.minFilter=NearestFilter
 return depth
}
const u=value=>({value})
export function make(canvas,low=false) {
 const renderer=new WebGLRenderer({
  canvas,powerPreference:'high-performance',antialias:false,alpha:false,preserveDrawingBuffer:true
 })
 renderer.autoClear=true
 let fault
 renderer.debug.onShaderError=(gl,program,v,f)=>{
  fault = [gl.getProgramInfoLog(program),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f)].filter(Boolean).join('\n')
 }
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const scene=new Scene(),camera=new PerspectiveCamera()
 scene.background=new Color(1.75,2.04,2.4)
 const d=low?1024:3072
 const depth=new MeshDepthMaterial({side:DoubleSide,colorWrite:false,blending:NoBlending})
 const shadow=new WebGLRenderTarget(d,d,{depthBuffer:true,depthTexture:depthMap(d,d)})
 const film=new WebGLRenderTarget(16,16,{
   depthBuffer:true,type:hdr?HalfFloatType:UnsignedByteType,
   depthTexture:depthMap(16,16),samples:low?0:4
 })
 const light=new OrthographicCamera(-7.25,7.25,7.25,-7.25,.5,29)
 const dir=new Vector3(-.58,1,-.47).normalize()
 const target=new Vector3(0,.5,-1.75)
 light.position.copy(target).addScaledVector(dir,14)
 light.lookAt(target)
 light.updateMatrixWorld()
 const uniforms={
  lightMap:u(shadow.depthTexture),lightVP:u(new Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)),
  sun:u(dir),texel:u(new Vector2(1/d,1/d)),cab:u(new Vector3())
 }
 const mat=new ShaderMaterial({uniforms,vertexShader,fragmentShader,side:DoubleSide})
 const lens=new Vector4()
 const outputMat=new ShaderMaterial({
   uniforms:{plate:u(film.texture),depths:u(film.depthTexture),lens:u(lens),lite:u(low?1:0)},
   depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 st; void main(){ st=uv;gl_Position=vec4(position.xy,0.,1.); }',
   fragmentShader:grade
 })
 const display=new Scene()
 const plane=new Mesh(new PlaneGeometry(2,2),outputMat)
 plane.frustumCulled=false
 display.add(plane)
 const trim=house(mat,low)
 const floorShade=footprints(trim.userData.feet)
 uniforms.floorShade=u(floorShade)
 const truck=cart(mat)
 const signs=[]
 for(const side of [-1,0,1])for(const turn of [false,true]){
  const m=sign(mat,turn)
  m.position.set(signX(side),SIGN_Y,-SIGN_Z)
  m.userData={turn,side}
  signs.push(m)
  scene.add(m)
 }
 scene.add(trim,truck.root)
 let size='',shadowKey=''
 function set(state,w,h){
   const r=rig(state,state.t)
   const k=w+'x'+h
   if(k!==size){
     renderer.setSize(w,h,false)
     film.setSize(w,h)
     size=k
   }
   camera.position.set(r.x,r.y,-r.z)
   camera.rotation.set(-r.pitch,0,0)
   camera.near=r.near
   camera.far=36
   camera.fov=r.fov
   camera.aspect=r.aspect
   camera.updateProjectionMatrix()
   lens.set(r.sx,r.sy,r.near,camera.far)
   truck.animate(state.t,state.press)
   uniforms.cab.value.copy(truck.root.position)
   for(const m of signs)m.visible=(m.userData.side===state.side||(state.repeat&&m.userData.side===0))&&m.userData.turn===state.turn
 }
 function render(state,w,h){
   set(state,w,h)
   const key=[state.t,state.press,state.turn,state.side,state.repeat].join(',')
   if(key!==shadowKey){
    renderer.setRenderTarget(shadow)
    scene.overrideMaterial=depth
    renderer.render(scene,light)
    scene.overrideMaterial=null
    shadowKey=key
   }
   renderer.setRenderTarget(film)
   renderer.render(scene,camera)
   const triangles=renderer.info.render.triangles
   renderer.setRenderTarget(null)
   renderer.render(display,light)
   if(fault)throw Error(fault)
   return triangles
 }
 function dispose(){
   scene.traverse(m=>{if(m.geometry)m.geometry.dispose()})
   for(const o of [depth,mat,plane.geometry,outputMat,film,shadow,floorShade])o.dispose()
   renderer.dispose()
 }
 return {render,dispose,hdr}
}
