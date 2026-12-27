import { Shift } from './shift.js'
import { makeGuard } from './protect.js'
import { padding } from './envelope.js'

const Guard = makeGuard(padding)

export class Dispatch extends Shift {
  constructor(prefs) {
    super(prefs, true)
  }
  reset(path = null) {
    super.reset(path)
    this.chase = new Guard()
  }
}
