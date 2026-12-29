# When an effect leaves a moving surface

A wheel throws mud, a sword sheds sparks or a bird shakes off water. Freeze one particle just before it separates. Track it across the boundary. It should start where it was attached and inherit the motion you intended. Pause, scrub back, change speed and repeat.

## Define the handoff

- Pick the [event time](markers.md) in simulation seconds. Use the socket transform at that time, even if the renderer saw the event at the end of a long update. With a live rigid body, save the transform and velocities across the step. With a replay or authored animation, resample it. If you only have two poses, state the interpolation and measure how far the point can travel between them.
- Transform a **point**, including the offset. For a rotating rigid object, the point velocity is the velocity of the origin plus the angular velocity crossed with the offset from that origin. Use radians per second and a common frame. A rotating tool can fling a spark while its pivot stands still. For a deforming attachment, follow the same skinned vertex or triangle coordinates through animation, root motion and [moving supports](platforms.md).
- Choose a fraction of that velocity to inherit. Add any departure velocity in the same coordinates. Check if the emitter already adds its motion. Before release, follow the attachment. After release, simulate in a world or stable local frame. Move the parent sharply as a check. A detached particle should respond only to its own forces.
- At a bounce, sample the side that launches the effect. At a teleport or cut, split the trajectory, reset the previous sample and define what happens to existing particles. Do not differentiate through the jump. A reverse seek should restore the attached state if it crosses the event.

## Try a rotating arm

This [standalone sample](../scripts/release.mjs) uses metres and seconds. The tip starts two metres from a pivot and rotates at three radians per second. There is no translation at the pivot. At zero, the tangential speed is six metres per second.

```js
import { release, fly } from './scripts/release.mjs'

const tip = t => [2 * Math.cos(3 * t), 2 * Math.sin(3 * t), 0]
const start = release(tip, 0, { step: 0.0001, kick: [0, 0, 1] })
console.assert(Math.abs(start.velocity[1] - 6) < 1e-6)
console.assert(fly(start, -0.1) === null)
const at = t => fly(start, t, { gravity: [0, -9.81, 0] })
console.assert(Math.abs(at(0.1).position[1] - 0.55095) < 1e-6)
console.assert(at(0.1).position[2] === 0.1)
```

`release(pointAt, time, options)` samples a function of time at the event and either side. `step` is in seconds. Choose `side` from `'past'`, `'future'` or `'both'` (default). `inherit` multiplies point velocity, then `kick` adds a velocity. All vectors have three components. Use `fly(start, absoluteTime, {gravity, wind, drag})` to evaluate position and velocity at any later time. Gravity is acceleration, wind is a velocity, and drag is a nonnegative rate in inverse seconds. Defaults are zero. Acceleration is gravity plus drag times the difference between wind and particle velocity. This closed form assumes constant inputs and no collisions. For a ground hit, find the first crossing and start another segment with the response. Test the true [swept shape](impact.md) for gameplay.

## Choose an interval that survives the map

A coarse difference averages over the turn. A tiny difference between two rounded positions can be zero, or enormous after division. Try several intervals, repeat far from the origin and compare the actual position after a short flight. Record the worst disagreement near animation keys. Use analytical velocity when available. Otherwise preserve enough precision to subtract the **same fixed origin** before narrowing the point coordinates. Using the moving object's instantaneous origin separately for each sample can remove the motion you need.

In [a comparison with 321 release points](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/film/release.md), the median error after a tenth of a second was 14 mm with body translation alone. Near a 1 km offset, a very short difference on 32-bit world positions gave one miss over two metres. Subtracting a fixed origin in higher precision before rounding the displacements kept that test below 0.001 mm. Already rounded coordinates cannot recover lost bits.

Check the rendered frame as well. A correct trajectory can still disappear at a [transparent overlap](layers.md#when-transparent-layers-reorder), leave a frozen trail on a seek or compete with a cue the player needs.
