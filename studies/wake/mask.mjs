// A separate single-sample ID pass. Color and geometry answer different questions.
import { renderer, makeProgram, geometry, seaGrid, full, small } from '../../web/wake/renderer.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { buoy, pennant } from '../../web/wake/buoy.mjs'
import { axes } from '../../web/wake/space.mjs'
import modelVertex from '../../web/wake/body.vert.glsl'
import seaVertex from '../../web/wake/water.vert.glsl'

const bodyID = `in vec3 localV;
out vec4 id;
void main(){
  float lamp=pass==0&&localV.y>=1.01&&localV.y<=1.295 ? 1. : 0.;
  id=vec4(1.,lamp,0.,1.);
}`
const waterID = 'out vec4 id; void main(){ id=vec4(0.,0.,1.,1.); }'
const clippedID = bodyID
  .replace('out vec4 id;', 'in vec2 uvV; flat in int typeV; out vec4 id;')
  .replace('float lamp=', 'if(outsideTail(typeV,uvV))discard; float lamp=')
function mask(gl, opt, cut) {
  const ship = makeProgram(gl, modelVertex, cut ? clippedID : bodyID)
  const steel = geometry(gl, buoy(opt.detail))
  const flag = geometry(gl)
  const water = makeProgram(gl, seaVertex, waterID)
  const sea = geometry(gl, seaGrid(opt.density), true)
  function paint(scene, cam) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LESS)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    ship.start(cam, scene, 0)
    ship.transform(scene.body)
    steel.draw()
    flag.upload(pennant(scene.ribbon, scene.t))
    ship.start(cam, scene, 3)
    ship.transform(axes)
    flag.draw()
    water.start(cam, scene, 0)
    sea.draw()
    gl.bindVertexArray(null)
    gl.clearColor(0, 0, 0, 0)
  }
  return {
    paint,
    close() {
      for (const obj of [ship, steel, flag, water, sea]) obj.destroy()
    },
  }
}
export const shots = [
  ['glint', { t: 0.231, azimuth: 0.123, elevation: 0.111 }],
  ['crest', { t: 1.61, s: 88, angle: 60, azimuth: 0.098, elevation: 0.134 }],
  ['turn', { t: 1.957, trial: 'camera', rate: 12, azimuth: 0.406, elevation: 0.085 }],
  ['silk', { t: 4.733, trial: 'cloth', hz: 24, azimuth: -0.192, elevation: 0.092 }],
  ['high', { t: 5.57, s: 76, angle: 60, azimuth: -0.438, elevation: 0.461 }],
  ['cross', { t: 6.295, angle: 37, s: 62, azimuth: 0.291, elevation: 0.213 }],
]
function sequence(key, t, settings) {
  return Array.from({ length: 12 }, (_, i) => [
    key + '-' + String(i).padStart(2, '0'),
    { ...settings, t: t + i / 24 },
  ])
}
export const follow = [
  ...shots,
  ['keen', { t: 2.944, azimuth: 1.212, elevation: 0.13 }],
  ['broad', { t: 3.237, azimuth: 0.244, elevation: 0.096, angle: 60, s: 90 }],
  ['crab', { t: 0.367, azimuth: -0.675, elevation: 0.16, s: 27 }],
  ['brake', { t: 5.974, trial: 'camera', rate: 30, azimuth: 0.082, angle: 60 }],
  ['reed', { t: 7.824, trial: 'cloth', hz: 60, elevation: 0.289, s: 74 }],
  ['back', { t: 6.543, azimuth: 2.629, elevation: 0.183 }],
  ...sequence('cloth', 3.07, { trial: 'cloth', angle: 60, s: 81, azimuth: 0.083 }),
  ...sequence('ride', 1.83, { trial: 'camera', rate: 24, azimuth: 0.381 }),
]
export function capture(canvas, option, second = false, updated = false, cut = false) {
  const clock = updated ? undefined : ({ hz, subject }) => ({ hz, subject })
  const choices = second ? follow : shots
  const gfx = renderer(canvas, option, cut ? undefined : 'void main(){}')
  const id = mask(
    gfx.gl,
    option === 0 ? small : { ...full, ...(typeof option === 'object' ? option : {}) },
    cut,
  )
  const views = choices.map(([, x]) => createTrial(x, clock).sample(x.t))
  function take(i) {
    const scene = views[i]
    const cam = gfx.draw(scene, choices[i][1])
    const photo = canvas.toDataURL('image/png')
    id.paint(scene, cam)
    const labels = canvas.toDataURL('image/png')
    if (gfx.gl.getError() || gfx.gl.isContextLost()) throw Error('Capture error')
    return [photo, labels]
  }
  return {
    take,
    close() {
      id.close()
      gfx.destroy()
    },
  }
}
