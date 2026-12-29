import { Matrix4 } from 'three'
import { pivot } from './ritual.mjs'

export function arm(meta) {
  const aim = new Matrix4(),
    rotate = new Matrix4()
  const undo = new Matrix4().makeRotationY(-meta.angle)
  const [x, y, z] = meta.lip
  const fromLip = new Matrix4().makeTranslation(-x, -y, -z)
  return function at(time, matrix) {
    const { lip, pass, pitch } = pivot(meta, time)
    return matrix
      .makeTranslation(...lip)
      .multiply(aim.makeRotationY(-pass))
      .multiply(rotate.makeRotationZ(-pitch))
      .multiply(undo)
      .multiply(fromLip)
  }
}
