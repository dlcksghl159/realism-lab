import { lab, views } from './pictures.mjs'
window.pupilCosts = () => {
  const { gl, shot, pose } = lab()
  const data = [],
    pixel = new Uint8Array(4)
  const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
  const series = [
    ['post', 1],
    ['spiral24', 24],
    ['spiral64', 64],
    ['spiral256', 256],
  ]
  for (let j = -4; j < 12; j++) {
    for (let k = 0; k < 4; k++) {
      const v = views[(k + j + 4) % 4]
      const values = pose(v, 6.3)
      for (let a = 0; a < 4; a++) {
        const order = [0, 1, 3, 2][a]
        const [method, n] = series[(order + j + k + 4) % 4]
        const p = n === 1 ? { ...values, mode: 'post' } : values
        wait()
        const start = performance.now()
        shot.render(p, n)
        const issued = performance.now()
        wait()
        data.push({
          index: j,
          name: v.name,
          position: a,
          method,
          submit: +(issued - start).toFixed(4),
          ms: +(performance.now() - start).toFixed(4),
        })
      }
    }
  }
  if (gl.isContextLost() || gl.getError()) throw Error('GPU error during measurements')
  return data
}
