import { Shift } from './shift.js'
import { margin } from '../../studies/route/margin.mjs'

// The selected uncertainty rule in studies/route/margin-lock.json.
// Compare to the earlier forecast with Dispatch in dispatch.js.
const Camera = margin({ growth: 2.5, cap: 0.12, bias: 2, angular: 1.04 })
export class Run extends Shift {
  constructor(prefs) {
    super(prefs, true)
  }
  reset(path = null) {
    super.reset(path)
    this.chase = new Camera()
  }
}
