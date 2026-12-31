# The rooftop crossing

A courier jumps from the brick chimney toward the twin flues. The two bright slopes keep the boots visible against the village. The clock tower, bridge and river give depth to a fixed side view. All shapes and the paper grain are drawn locally with Canvas 2D.

## Drawing one instant

```js
import { createRoof } from './roof.mjs'

const roof = createRoof(canvas)
roof.draw({ prepare: 1 })
const pose = roof.draw({ u: .46, phase: .18, heightPhase: .53, mark: true })
roof.draw({ u: 1, phase: 1, settle: .34 })
roof.dispose()
```

Use a dedicated canvas. The first illustrated draw paints the valley, so draw the opening pose before starting the clock. Each call chooses one complete frame. It also returns the root, joints and boot ends in 960 × 540 drawing coordinates. The caller supplies timing and can seek in either direction.

| Input | Meaning |
| --- | --- |
| `width`, `height` | Positive integer backing dimensions. The defaults are 960 and 540. Keep a 16∶9 shape to preserve proportions. |
| `u` | Horizontal progress from zero to one. The root moves from x = 260 to x = 700. |
| `phase` | Pose from takeoff through flight to first contact. Defaults to zero. |
| `heightPhase` | Defaults to `phase`. Set it to `u` to keep the same flight path while retiming the pose. |
| `prepare` | With progress and phases at zero, run from one down to zero for the crouch and push. |
| `settle` | With progress and phases at one, run from zero up to one for compression and recovery. |
| `mark`, `rig` | Show the root ring or draw the joint view. Both default to false. |

For `h = heightPhase`, the root is at `(260 + 440u, 397 − 584h(1 − h))`. It rises 146 units at halfway. The rear toe pivots at (260, 397) before takeoff. The leading heel catches at (700, 397). Both boots tuck above the reference point in flight. The pelvis moves separately, so tracking the head or either boot gives a different curve.

The illustrator's poses drive the boots, hips and arms. Each knee sits at the intersection of two circles of radius 39.5 around the hip and ankle. The scarf trails in two waves and the bag swings past the torso during recovery. These are authored movements for a timing comparison. They supply no measurements of a jumper's forces or balance.

## Offline check

With Node, Playwright and the corresponding browser already installed, run either command from this directory.

```sh
node check.mjs
node check.mjs chrome
```

The check loads the local module in an offline page. It walks 3,003 poses, checks that changing height alone translates the joints, and tests the marker. It also looks for a patch of amber at 320 × 180 and replays seven pictures after resizes and out-of-order seeks. Each comparison uses the same browser.

The contact check samples 201 positions on each roof at two sizes. It compares the last row above the roof with bare snow, allowing for a partly covered pixel at the toe. It also looks for dark sole pixels in the strip below. The colour thresholds and ankle angles are drawing checks. Judging the jump by eye remains a separate task.
