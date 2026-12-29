import { WebGLRenderer, Vector3 } from 'three'
import { wetland } from '../../../web/reed/wetland.mjs'
import { mix } from '../../../web/reed/form.mjs'
import print from './print.glsl'
import { exposure } from '../exposure.mjs'
import { schedule } from '../../../skills/realism-lab/scripts/aperture.mjs'
import { take, point } from './timeline.mjs'

export function movie(w, h, splash = 'legacy') {
  const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
  const v = wetland(renderer, { portrait: true, splash })
  const { camera } = v
  v.size(w, h, [1, 1, 1, 1], 'free')
  const lens = exposure(v)
  lens.output.material.fragmentShader = print
  const gl = renderer.getContext()
  const lights = { value: 0 }
  v.lights.children[0].material.uniforms.enabled = lights
  function match(pose) {
    const { time, target, origin, stop, focal, center = 0, water = 0, anchor } = pose
    camera.position.set(...origin)
    camera.lookAt(...target)
    camera.updateMatrixWorld()
    v.bird.step(time)
    const { a, b, center: body } = v.bird.markers()
    const depth = (p) => -p.applyMatrix4(camera.matrixWorldInverse).z
    let focus = mix(Math.min(depth(a), depth(b)), depth(body), center)
    if (water) focus = mix(focus, depth(new Vector3().fromArray(anchor)), water)
    return { time, focus, focal, stop }
  }
  function render(
    frame,
    {
      n = 192,
      ticks = 24,
      order,
      turn = 0,
      jitter = 1,
      degrees,
      grade = 1,
      diameter = 0.29,
      gem = 0,
      connected = true,
      hardCamera = false,
    } = {},
  ) {
    const shot = take(frame)
    const amount = (degrees ?? point(shot, frame, 0, connected).degrees) / 360
    const series = schedule(n, ticks, { order, turn, jitter })
    lights.value = diameter
    lens.reset()
    for (const { fraction, points } of series) {
      const pose = point(shot, frame, amount * fraction, connected)
      // Isolate the camera change by holding source time and shutter fixed.
      const state = match(
        hardCamera ? { ...point(shot, frame, amount * fraction, false), time: pose.time } : pose,
      )
      for (const [i, position] of points.entries()) {
        lens.sample({ ...state, ...position, reusePose: i > 0, gem })
      }
    }
    lens.print(grade)
  }
  const read = (bytes = new Uint8Array(w * h * 4)) => {
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
    if (gl.isContextLost() || gl.getError()) throw Error('Failed to read the film')
    return bytes
  }
  return { v, lens, renderer, match, gl, render, read, w, h }
}
