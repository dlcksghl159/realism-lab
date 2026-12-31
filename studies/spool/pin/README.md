# What stays under the pointer?

Hold the near edge of the paper label. Keep the pointer still. Lift the spool 12 mm and turn it a quarter turn. **Following the center of the cap lets the spot you touched slip 44.40 pixels.** Moving the spool to keep that spot under the pointer closes the gap.

![Four crops of the same pointer position. The yellow spot starts inside the crosshair, moves right when the center follows, stays inside when the grip follows, then falls short at the table stop.](contact.svg)

The [diagram](picture.mjs) uses a 960 × 600 oblique board. Its surfaces are simplified. The crosshair is the pointer and the yellow dot marks a point on the paper. The red tie shows the turn. Each crop has the same scale.

## Let the center move

The starting foot is at `(x, z) = (−42, 0)` mm. The grip is `(0, 26, 6)` mm relative to the foot. After the lift and turn the foot must reach **(−44.98, 22.59)** to keep contact. Moving toward the camera compensates for the apparent rise.

At a lift of 20 mm the required center is **(−42.96, 33.64)**. The table stops it at z = 26. The remaining gap is 28.68 px. Here the limit first binds at about 14.47 mm of lift. If the game needs uninterrupted contact, try reducing lift near the boundary. If the stop is part of play, show the actual position and let the player pull back. Keep the game's placement rule separate.

| View | Pointer travel in px | Lift | Turn | Scale the delta | Follow the center | Keep the grip |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Overhead | (+200, −20) | 0 mm | 0° | 0.00 | 0.00 | 0.00 |
| Overhead | (0, 0) | 12 mm | 90° | 50.91 | 50.91 | 0.00 |
| Oblique | (+200, −20) | 0 mm | 0° | 11.56 | 3.40 | 0.00 |
| Oblique | (0, 0) | 12 mm | 0° | 56.84 | 1.58 | 0.00 |
| Oblique | (0, 0) | 12 mm | 90° | 82.12 | 44.40 | 0.00 |
| Oblique | (+200, −20) | 12 mm | 90° | 86.89 | 43.85 | 0.00 |

The last three columns measure the projected grip's distance to the pointer in rendered pixels. Each row starts at the same pose. The first method divides travel by the scale at the board origin, including the oblique view's vertical foreshortening. The second moves the projected cap center by the pointer's travel, accounting for height and perspective. The third tracks the point on the paper. All three work for plain overhead translation.

## Capture once, solve each frame

[pin.mjs](pin.mjs) has no dependencies. Use millimetres and radians. Positive yaw turns +X toward −Z. The [oblique room](../../../web/spool/volume/room.mjs) supplies a world hit and a projection after drawing. Use the pose that produced the hit.

```js
import { localGrip, pin } from './pin.mjs'

// On press, keep this local point for the whole gesture.
const grip = localGrip(room.pick(down.u, down.v), drawnPose)

// On each update, including the release sample.
const pose = pin(room.project, grip, pointer, { h: 12, yaw: Math.PI / 2 })
if (pose) room.draw({ ...settings, x: pose.x, z: pose.z, h: pose.h, yaw: pose.yaw })
```

Use the yaw actually drawn. The rooms suppress rotation when the mark is off. The [overhead room](../../../web/spool/flat/room.mjs) turns the tie over stationary painted detail. Decide which layer owns the hit. Its projection is `u = width / 2 + scale * x`, `v = height / 2 + scale * z` with `scale = min(width / 160, height / 100)`. Convert pointer and projection to the same content rectangle, pixel density and origin.

- `localGrip(hit, pose)` converts a visible world hit to local coordinates. `worldGrip(grip, pose)` places it back in the world. A pose has `x, z, h, yaw`. Invalid points or poses yield `null`.
- `pin(project, grip, {u,v}, {h,yaw}, limits)` gives `{x,z,h,yaw,u,v,error,limited}`. The final pixel and gap describe the actual grip. Optional limits default to `{maxX:57,maxZ:26,maxH:20}`. Each center axis clamps independently to its symmetric range. This can leave a larger gap than minimizing distance in the image. Lift must be in range from zero through `maxH`.
- Keep the last valid pose or cancel on `null`. A missed or ambiguous press needs a [selection decision](../grip/). A single pixel can correspond to many depths. Repeating a pick as the spool turns can switch from the original point to a newly visible face.

## When can this fail?

One pointer supplies two coordinates. The game chooses the lift and turn, leaving two unknowns, x and z. Another finger can demand a conflicting pose. A single grip also leaves collisions with nearby objects unchecked.

For a known lift and turn, the grip moves in a horizontal plane. Project the four possible grip positions at the corners of the allowed center rectangle. Invert the resulting quadrilateral using a planar perspective transform, clamp the center, then project the resulting grip once more. This takes five projection calls on a successful solve.

Use one fixed perspective or orthographic camera during each solve. All four corners must be projectable and in front of the camera. Return `null` from `project(x,y,z)` for invalid points. A pair of pixel coordinates alone cannot prove depth, visibility or which face won a hit. The solver rejects collapsed or folded projections, a target ray at or beyond the horizon and forward discrepancies above 0.000001 px. Nonlinear lens effects, rounded projections and camera changes within a solve can invalidate the transform. A single check can miss such changes.

**Move the viewport 12 px right and 5 px up after solving.** The stored error still reads zero while the drawn grip misses by 13 px. Update the camera and pointer mapping together, solve again and draw that pose with the same view. This also applies when the pointer stays still through a resize.

## Repeat the checks

The [installed copy](../../../skills/realism-lab/scripts/pin.mjs) works offline. Run `python -B -S studies/spool/pin/check.py` from the repository root to verify it matches [this example](pin.mjs). The Python pass checks all six rows using separate ray calculations. With Node installed it also runs the first two commands below.

[check.mjs](check.mjs) and [picture.mjs](picture.mjs) use Node alone. The optional [mesh check](mesh.mjs) uses the project's Three.js installation.

```sh
node studies/spool/pin/check.mjs
node studies/spool/pin/picture.mjs
node studies/spool/pin/mesh.mjs
```

The [test cameras](bench.mjs) cover four layouts with different aspect ratios and offsets, including an oblique view turned sideways by 0.58 radians. A separate ray and plane calculation checks the geometry. The largest reachable gap across 11,520 cases was below 10⁻⁹ px. A further 14,400 cases checked stops. The script also tries stale projections, a moving camera, a collapsed view, the horizon, invalid inputs and custom limits.

With Three.js r180 we used the [spool and tie](../../../web/spool/volume/spindle.mjs), [room picker](../../../web/spool/volume/pick.mjs) and the room's camera setup. Four press sites × four sizes × 65 poses through one revolution gave 1,040 synthetic samples. Every grip projected within 10⁻⁹ px. Picking again at that pixel returned a point **over 1 mm away in 237 samples**. All rays hit the spool. These are geometry checks. They leave actual pointer latency, fingertip obstruction, frame cost and player preference open.
