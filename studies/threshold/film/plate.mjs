import { overhead, judge, title } from './graphics.mjs'
import { expose } from './camera.mjs'
import { at, pose } from './edit.mjs'
import { make } from '../../../web/glass/render.mjs'
import { drawPlan } from '../../../web/glass/plan.mjs'

let width, height, main, image, hothouse, ctx, drawing
export function prepare(w) {
  width = w
  height = (w / 16) * 9
  main = document.createElement('canvas')
  image = document.createElement('canvas')
  image.width = width
  image.height = height
  drawing = document.createElement('canvas')
  drawing.width = width * 2
  drawing.height = height * 2
  ctx = image.getContext('2d', { alpha: false })
  hothouse = make(main)
  if (!hothouse.hdr) throw Error('Half-float texture required')
}
export function frame(f, count = 8) {
  const p = pose(f + 0.5)
  const state = { side: -1, turn: true, repeat: true }
  ctx.save()
  ctx.setTransform(width / 1920, 0, 0, width / 1920, 0, 0)
  if (p.eye) {
    for (let i = 0; i < count; i++) {
      const v = at(f, i, count)
      expose(v)
      hothouse.render(
        { ...state, t: v.t, press: v.press, view: 'lens', near: 0.013, lens: v.fov },
        width,
        height,
      )
    }
    expose(null)
    ctx.drawImage(main, 0, 0, 1920, 1080)
    if (p.i === 8) title(ctx, p)
  } else if (p.t !== undefined) {
    drawPlan(
      drawing.getContext('2d'),
      { ...state, t: p.t, press: p.press },
      drawing.width,
      drawing.height,
    )
    overhead(ctx, p, drawing)
  } else {
    judge(ctx, p)
  }
  ctx.restore()
  return image.toDataURL('image/png').split(',')[1]
}
