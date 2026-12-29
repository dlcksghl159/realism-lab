# A pour that lands in the cup

Use for a tap, fountain, kettle or other short stream from a fixed opening into a round receiver. Start with the camera that lets a player see the result. For a wide shot, a tapered ribbon, a moving contact point and a correctly timed splash can be enough. Save individual bubbles and fine surface detail for the distance at which they change the read.

## Block the action in space and time

1. Mark the outside of the lip, the jet's exit plane, the receiving surface and the inside of the rim. Use one length unit and seconds. A model may be in metres while the working drawing is in millimetres. **Gravity must change too.**
2. Start with the prop resting on the table. Lift past nearby silhouettes before tipping. Place the spout at the intended angle before emitting liquid. Track a local point on the spout through the complete parent transform. Sweep the body, lid, hand and handle for [clearance](clearance.md).
3. Launch a parcel with horizontal speed `u` and downward speed `v`. After age `a` it has traveled `u a` sideways and `v a + g a² / 2` down. Find the first age that reaches the actual surface. Rerun as the level changes. A straight line between spout and impact misses the arc near the rim.
4. Use successive ages for the centerline of a tube. Turn each cross-section perpendicular to that parcel's velocity. For a volume rate `Q` at release, the radius is `sqrt(Q / (π speed))` at the current speed. The high-speed end should generally be narrower. Sample the release rate at `now − age`, including on the way out.
5. Fade in the emission. Let the leading edge travel before ripples, bubbles, arrival sound or controller feedback begin. Stop emitting and let the last parcel finish. Start returning the kettle after release. When resuming from pause, seek a continuing sound to the current time and suppress spent [one-shot cues](markers.md).
6. Keep gameplay settlement separate. Spend a measured resource once, with an explicit decision about cancellation. Verify that skip, load, undo and ordinary completion reach the [same inventory result](inventory.md).

## Small analytic model

Use [pour.mjs](../scripts/pour.mjs) offline or in a JavaScript scene. The profile lists interior height and radius in increasing height order. Each frustum contributes `π h (r₀² + r₀r₁ + r₁²) / 3` of volume. The first height defines the zero plane for this interval. The caller chooses the start, end and duration. The helper derives the necessary smooth release rate and solves the fill level at any time.

```js
import { pour } from './scripts/pour.mjs'

// Millimetres, seconds and cubic millimetres. One mL is 1,000 mm³.
const tea = pour({
  profile: [[69,38],[75,39],[84,41],[94,43]],
  from: 72, to: 84, lip: 171,
  across: 538, down: 411, gravity: 9810, duration: 1.21
})
const flying = tea.at(tea.first / 2)
console.assert(flying.emitted > 0 && flying.filled === 0)
const mid = tea.at(.6)
const end = tea.at(tea.last + .01)
console.assert(mid.height > 72 && mid.height < 84)
console.assert(Math.abs(mid.emitted - mid.filled - mid.airborne) < 1e-6)
console.assert(end.height === 84 && end.airborne === 0 && end.span === null)
const tail = tea.parcel(.6, mid.span[0])
const head = tea.parcel(.6, mid.span[1])
console.assert(head.speed > tail.speed && head.radius < tail.radius)
```

Time zero is first emission, independent of the lift preceding it. `span` gives the youngest and oldest ages still airborne. `height` is measured upwards, `down` and the parcel's `vy` are positive down. `arriving` accounts for the rising surface meeting falling parcels sooner. If a request would make the solve ambiguous, the function rejects it. Change the shot, profile or flow instead of clamping a crossing through the rim.

## Give the fluid a surface

- Start with a neutral reflection card. Look for a continuous bright edge, a darker reflection and a meniscus where the liquid meets the wall. Change the wall wetting direction deliberately. Keep the surface normal plausible away from impact. Use [material tests](surface.md) to separate a missing reflection from a broken normal.
- Check head-on and grazing views. Where available, derive tint from the path in the liquid. Specify thickness, scene units and the renderer's fallback. A thin open stream and a closed body of tea have different geometry. Keep coverage separate from transmission. Inspect sorting against a spoon, the far wall and a half-submerged object.
- Anchor garnish motion to the solved height. Delay lateral drift until impact. Tie foam to the waterline, prevent intersections and check the reflection of a nearby object. Quit simulating motion when a still or low-power option is selected.
- Test the first and last few fractions of a second frame by frame. Sample **points around** each section against the actual rim and nearby obstacles. Check the tip, silhouette and narrowest gap from every gameplay camera. A contact test in 3D cannot tell you that the spout disappeared behind a sleeve.

## Limits

This approximation assumes a stationary exit during emission, uniform gravity, no drag, a horizontal surface and a receiver described by one radius at each height. The amount is prescribed. The model cannot predict when a tilted pot starts spilling, displaced volume, breakup, slosh, pouring while running, or two colliding jets. For moving sources, record each parcel's launch pose and velocity. For overflow, track free capacity and account for escaped liquid. For gameplay about fluid motion, compare a real simulation against measured footage and include the cost of the intended device.

[Try the live stream](https://dlcksghl159.github.io/realism-lab/tea/?inspect) · [Export a moving surface](morphs.md) · [Read the experiment](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/pouring.md)
