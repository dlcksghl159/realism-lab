# Small worlds and linked motion

Use this for a train, cart, articulated prop or tabletop scene. For an independent walking character see [foot placement](animation.md). For the controls around a dense piece see [picking](selection.md). Copy the geometry tests into the project's units.

## Establish the scale before the finish

1. Pick an object with a known size in this world and an observable contact. Place a ruler in the editor. Match the units in geometry, clip planes, light falloff, particles, gravity and camera moves. Remove the ruler for the play test. Keep a reference image for scale.
2. Compose three views. In the play view, check the silhouette, empty slots and decision from the smallest target display. In the inspection view, check thickness, edge highlights, moving joints and contact shadows. During a transfer, check the beginning, maximum bend, handoff and end. One attractive angle can hide an unsupported object.
3. Miniature cues include a visible edge of the base, repeated tiny fittings, shallow focus in a close shot, slight seams in paint and a background outside the model. For a life-size scene, check that focus, repeated texture sizes, camera height and atmospheric falloff agree with a full-size observer. A model of a worn building can have both full-size painted weathering and model-scale dust. Give each its own physical size.
4. Budget bevels by the width of the highlight at the real viewing distance. Give a large rim, projecting handle or joint actual thickness. Combine repeated hidden parts. Bake local occlusion only into parts that stay together. A baked shadow from a wheel onto a rail will travel with the wrong surface. Look again under a moving light.
5. A fixed focus plane can make the nearest row look disabled. Keep all valid destinations readable in play. Move decorative framing, lower an occluder, offer a clear plan or provide stable controls outside the moving picture. Preserve selection, order, undo and the active job across views.

## Fit the supports

A pivot following a path is often sufficient for a distant vehicle. A rigid cart with two axles will cut across the inside of a turn. Start with the span between supports. On a circular arc of radius `R` and wheelbase `b` the midpoint sits `R - sqrt(R² - b²/4)` inside the track. Compare this error with tread width, display size and the camera crop.

For a planar route parameterized by distance `s`, take two samples at `s - h` and `s + h`. Solve for the smallest local `h` that gives the required straight-line span. The body sits halfway between the samples. Its axis points between the supports. A child follows the same route, with a second local solve for the distance between pivots. Repeat for each link. Keep the route choice stable until the tail clears a switch.

```js
import { convoy, offset } from './scripts/carriage.mjs'
const r = 235
const route = s => [r * Math.sin(s/r), r * (1 - Math.cos(s/r))]
const loco = { span: 41, front: 40, back: 40 }
const cart = { span: 38, front: 29, back: 29 }
const [a,b] = convoy(route, 0, [loco,cart], 14)
const distance = (u,v) => Math.hypot(u[0]-v[0],u[1]-v[1])
console.assert(distance(offset(a,-20.5), route(-a.half)) < 1e-6)
console.assert(Math.abs(distance(a.rearPin,b.frontPin) - 14) < 1e-6)
console.assert(a.z > 0.89 && a.z < 0.90)
```

[carriage.mjs](../scripts/carriage.mjs) uses one length unit throughout. Increasing station goes from the first vehicle toward the last. The first coordinate is x and the second z. Positive local x points toward increasing station. In a right-handed Y-up scene use yaw `-pose.angle` for that axis. A station may be negative. Extend both ends of the sampler. If using a spline, convert distance to spline parameter first. Check that equal steps travel equal distances around the bend.

- **Limits.** The local chord must increase over half-spans from 0.5 to 0.75 wheelbases. The link root needs a locally increasing distance within 0.7 link lengths of nominal station. The helper rejects detected missing brackets and folds. It cannot certify a path between samples. Test the entire route in advance. For a vertical crest, banked curve, branch, reversing trailer, flexible coupler or free steering, specify the extra degrees of freedom and collision constraints.
- **Cost.** Measure path evaluations per visible consist. Cache repeated route samples or precompute a fitted pose table per route, vehicle and order. Interpolate signed angles across the wrap. Sweep between table samples and remeasure the supports and links. Cut complexity at small projected sizes if it makes no visible difference.
- **Wheel spin.** Integrate signed travel over the wheel radius. Carry unwrapped phase across ownership changes and reversal. Rolling a rigid axle by centre distance approximates travel on a curve. Inside and outside wheels have different paths. For large visible mismatches decide which side rolls freely or whether to model slip.
- **Cranks.** A point rotating at radius `d` has offset `[d cos(t), d sin(t)]`. Two equal throws at the same phase drive a rigid side rod. For a horizontal slider on the left of pin `[x,y]` use `x - sqrt(L² - y²)`, where `L` is connecting-rod length. Check the square root, the piston travel, the quarter-turn on the opposite side if used, the depth of each stacked rod and bolt heads through a full revolution.

### At the last support

Give a falling item two independent supports. Mark the light cue, each contact patch, the first unsupported instant and the first visible separation separately. Repeat with one support extended. On a level tray with balanced teeth either bank may still carry the load after the other clears. On a tipping tray check the support region, center of mass, lateral forces and torque. Waiting for zero overlap can be too late.

Keep a separate record per item. In [The Last Tooth](https://dlcksghl159.github.io/realism-lab/tray/) three different releases each produce 50 ms of total penetration on the long catch. Only some sink the Moon cup. Stop at 65 ms in the teeth view. [Compare the traces](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tray/). Also replay from a second side. A release under cover may become obvious when the camera moves.

## Try to break it

Play straight, curved and reversed cases with an empty vehicle, the longest legal train and a deliberately tight turn. Compare centre tangent, chord and fixed link using identical times. Measure each tread against its own rail. Also inspect tyre faceting, the rail mesh under switches, the inside corners of adjacent vehicles, outside overhang at posts and the gap under the load. A positive projected gap proves separation along that axis. A negative result needs a full overlap test. Sampled gaps cannot establish safety between poses.

In one model test at 235 mm radius the maximum lateral tread error fell from 0.927 to 0.034 mm after fitting a chord. The fixed link reduced a different error and brought inside corners closer. These values depend on the route and vehicle geometry. [Method and raw measurements](https://github.com/dlcksghl159/realism-lab/tree/main/studies/line).

Check your test with an intentional fault. In the railway study, reversing the two switch settings produced over a thousand poses with interference per mesh quality. With the right settings there were no such poses in the sampled sweep, yet a few vertical rays still missed at the seams between rails. Report contact, gap size and intersection separately. On a different prop try a wrong pivot, a swapped constraint or a stale pose. Avoid relying on a check that keeps passing with a known defect.

Trigger the same action at different draw rates. Skip the presentation on one run and undo mid-motion on another. Compare the next accepted command and restored state. A skipped animation must leave no sound, stale completion or hidden tray blocking the next move. See [undo and persistence](history.md).
### Make the direction of work visible

For a workshop or a vehicle service point, draw the flow of material or energy. Walk one item from the yard to the loading bay. Mark the opening size, the working area of an arm, a place for the operator and a clear path back out. Add a maintenance ladder or a stowed tool only when its destination is reachable. These constraints often supply the details the viewer looks for.

A powered wheel has two separate checks. Confirm a blade at the driven part of the rim moves with the fluid. In a right-handed Y-up world with a horizontal X axle, a blade directly below the axle and flow along +Z, the angular velocity points along −X. Test the cross product of angular velocity with the radius. Then test the actual swept geometry against the channel, bearing blocks and building. Try a deliberately shifted mounting. Sample for both contact and interference. The discrete sweep cannot guarantee continuous clearance.

The [mill study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/reflection.md) grew out of a [Korean distinction between drive arrangements](https://encykorea.aks.ac.kr/Article/E0019840), a [mill built into a bank in Kawasaki](https://www.city.kawasaki.jp/880/page/0000000296.html) and the [water tower in Mie](https://www.bunka.pref.mie.lg.jp/Miebunka/detail?cls=cult_col01&pkey=0000001408). They informed different decisions in an original miniature.
## Where should a tire stop leaving marks?

Save a clean pass at the same speed. Record each new print’s wheel, tread block, contact location and creation time. At the camera cut count distinct positions still visible. The newest surviving print need not be the last created. Check storage and replacement if changing life also changes where new prints appear.

- Double speed, then stop before crossing the boundary. A transfer budget spent per second can expire at rest. Integrate absolute rolling distance if the amount spent depends on travel. For a painted zone, use contact position in that zone.
- Keep the path fixed. Vary print lifetime on its own. For a linear fade over the final `f` seconds, keeping opacity at least `a` (between zero and one) at age `t` requires life at least `t + a f`, assuming no eviction and life ≥ `f`.
- Reverse over the same cells. Renew an earlier layer only when the newer one can replace all its detail. Wet a small part of one tire and inspect the dry side. For repeating holes, track each block’s last pickup and turns since contact.

In [Kiln Run](https://dlcksghl159.github.io/realism-lab/treads/#narrow) both approaches put the last mark at 5.9 m. One leaves 30 upper marks and the other leaves nine. [Change speed, then storage](https://github.com/dlcksghl159/realism-lab/tree/main/studies/treads/) to separate production from retention.

## Four wheels on uneven ground

For a **parked** vehicle, stool or machine, mark the true support patches. Transform the lowest vertices of each patch, including the thickness of tread blocks or rubber feet. In a height field, sample the triangle under each vertex using its real diagonal. Keep the minimum signed gap on each support. For a sharp ridge, clip the support triangles to each overlapping ground triangle in plan view and check the polygon corners too. At an overhang choose the intended surface first.

1. Try the level object at the road height under its origin. Record both sinking and floating.
2. Fit height, pitch and roll against all the signed minima. Four contact heights can disagree with a single rigid plane. A least-squares fit can hide a small penetration on every corner. Enforce a nonpenetration constraint if that matters. Inspect how the object would balance on the remaining supports.
3. If the real mechanism can move, try a limited pivot or spring at its actual socket. Carry the beam and both wheels together. Fit again against the true geometry. Keep the rigid result for comparison.
4. Repack and measure on the final terrain at each detail tier. Verify one deliberately wrong placement still fails. In motion use persistent contacts, force or travel limits and a separate test for release over a crest. Independently fitting every frame can produce chatter.

[The parked tractor](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/earth.md) needed opposite pivot directions on two triangular grids. Changing the ground detail alone can break a correct placement.
