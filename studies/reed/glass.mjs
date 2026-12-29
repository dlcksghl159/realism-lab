import { lab, views, error } from './pictures.mjs'
window.apertureTest = (exportPairs) => {
  const { w, h, gl, renderer, read, size, pose, shot } = lab()
  const rows = [],
    pairs = []
  for (const view of views) {
    size()
    const p = pose(view, 1e12)
    shot.render({ ...p, mode: 'sharp' })
    const sharp = read()
    shot.render(p, 16)
    const control = error(sharp, read(), w, h)
    rows.push({ name: view.name, stop: 0, focus: +p.focus.toFixed(3), mode: 'pinhole', ...control })
    for (const stop of [3.5, 6.3, 16]) {
      size()
      const p = pose(view, stop)
      const save = (key) => {
        if (exportPairs && stop === 6.3)
          pairs.push([view.name + '-' + key, renderer.domElement.toDataURL()])
      }
      shot.render(p, 1024)
      const reference = read()
      save('aperture')
      for (const [mode, n, turn] of [
        ['rotation', 1024, 0.173],
        ['spiral24', 24, 0],
        ['spiral64', 64, 0],
        ['spiral256', 256, 0],
        ['post', 1, 0],
        ['scaled', 1, 0],
      ]) {
        if (mode === 'scaled') size(false)
        shot.render(n === 1 ? { ...p, mode: 'post' } : p, n, turn)
        const image = read()
        if (mode === 'post' || mode === 'spiral24') save(mode)
        rows.push({
          name: view.name,
          stop,
          focus: +p.focus.toFixed(3),
          mode,
          ...error(reference, image, w, h),
        })
      }
    }
  }
  if (gl.getError() || gl.isContextLost()) throw Error('Renderer unavailable')
  return { rows, pairs }
}
