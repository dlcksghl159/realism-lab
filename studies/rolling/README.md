# Does the tread stay put?

[Rolling helper](../../skills/realism-lab/scripts/rolling.mjs) · [Cart mesh](../../web/glass/cart.mjs) · [Plan](plan.md) · [Tests](../../tests/rolling.mjs) · [Independent replay](#replay)

Put a chalk mark on the lowest tread block. Roll slowly, stop and reverse. Does the mark slide along the floor before another block takes the load? Raising the wheel until the gap closes can leave that slide intact.

The Glasshouse cart gives us a small but measurable example. Its original animation placed the axle 174 mm above the floor and rotated the wheel by one radian per 174 mm traveled. The model has 23 raised tread blocks. Taking those blocks literally gives a **0.737 mm rise and fall** in the axle, and it changes the rotation needed to hold the chalk mark still.

![Projected tread and a height trace. The wheel changes pivots at 23.76 mm of travel. Both endpoints read 173.936 mm even though the intervening low point is 173.372 mm.](ride.svg)

## Decide which contact to preserve

A wheel that should roll as a round tire often benefits from a separate round contact surface. On a close-up of a rigid cart with protruding lugs, the contact surface may be the authored silhouette itself. Try a side view with a straight floor line and one marked lug. Record the minimum gap, movement of the active point along the floor, and vertical motion of the load separately.

| Constant rotation law | Floor gap at fixed axle height | Peak bottom speed error | Net drift per turn | Total sliding per turn |
| --- | ---: | ---: | ---: | ---: |
| Original 174 mm radius | −0.109 to +0.628 mm | 0.361% | +0.476 mm | 0.946 mm |
| Same perimeter, radius 173.924 mm | −0.184 to +0.552 mm | 0.318% | 0 mm | 1.040 mm |

Negative gaps mean penetration. The fixed-height trials used the stated radius as axle height. For the sliding columns we raised or lowered the axle to fit the tread at each angle while keeping the stated rotation law. The horizontal velocity of the bottom point is the same either way. We count it as sliding only while in contact.

**Matching the perimeter erases net drift but increases total sliding.** Forward and backward motion cancel in the first measure. A painted tread can still scrub back and forth. With the rigid rolling helper the gap and the sliding both vanish in exact arithmetic between handoffs. The wheel turns 0.649° farther than the original law after the planned 4.5 m. The [Glasshouse timeline](../../web/glass/motion.mjs) extends to 5.5 m, where the difference reaches 0.792°.

## Use distance as the input

Build the profile once from the physical wheel section relative to its axle. Use consistent units and bake in any scale. For a straight run with +Y up, +X along the axle and positive travel toward −Z, the helper returns an unwrapped right-handed rotation in radians. Zero distance preserves the authored angle. Scrubbing backward needs no accumulated simulation state.

```js
import { rolling } from './skills/realism-lab/scripts/rolling.mjs'

const position = wheel.geometry.getAttribute('position')
const profile = rolling(Array.from({ length: position.count }, (_, i) =>
  [position.getY(i), position.getZ(i)]
))

function place(s) {
  const { height, rotation } = profile.at(s)
  wheel.position.set(axleX, floorY + height, startZ - s)
  wheel.rotation.x = rotation
}
```

If identical wheels share a phase and carry a rigid chassis, move the entire chassis by the height correction. Keep the bearings aligned. Independent wheel phases, suspension, steering, steps and banking need a different model.

For a 2D sprite rolling to screen right, take artwork offsets `[x, y]` relative to the axle with screen y down. Pass `[−y, −x]` to the helper. Draw at `[startX + s, floorY − height]` and rotate a Canvas 2D context by `−rotation`. Keep the coordinates fractional until drawing.

## Why it works

A flat floor sees only the convex hull of the section. A linear projection reaches its extreme at a vertex. Concavities between lugs do not affect the result. The axle must lie strictly inside the hull so that the support height stays positive.

Write `φ = −rotation`. For one local point `[y, z]` its downward reach H and rotated z offset u are

```text
H = −y cos φ − z sin φ          dH/dφ = −u
u = −y sin φ + z cos φ          du/dφ = H
```

Choose the point with greatest H. Its world z is `startZ − s + u`. Holding this point fixed gives **ds/dφ = H**. A constant radius r instead sets `ds/dφ = r`, giving a forward speed error `1 − H/r` per unit axle speed. Integrate `r − H` over a turn for net drift and `|r − H|` for accumulated sliding. The perimeter radius is the angular mean of H. The absolute-error minimum occurs at a median.

The helper walks the hull counterclockwise in the y,z plane. For an edge `[dy, dz]` of length L the inward normal is `[−dz, dy]/L`. When it matches `[cos φ, sin φ]` both endpoints touch. The new pivot lies L farther toward −Z. At a flat start the lower-z endpoint takes the first forward interval.

Within each interval u increases by exactly the axle's travel. Every pivot change subtracts one edge length from u. After one revolution u returns to its initial value, so total travel equals the hull perimeter. This agrees with [Cauchy's support integral, slide 15](https://www.math.utah.edu/~treiberg/MixedAreaSlides.pdf#page=15). The cart's perimeter is **1.092797985 m**.

The helper finds the interval by binary search. From its nearer endpoint, let `h₀, u₀` describe the active point and let d be signed travel from that endpoint. Invert the circular arc without stepping through intermediate frames.

```text
u = u₀ + d
H = √(h₀² − d(2u₀ + d))
Δφ = 2 atan2(d, h₀ + H)
```

The last identity is the half-angle formula for two points on the same circle. At a handoff the height is continuous but its slope `dH/ds = −u/H` jumps by `L/H`. The largest jump here is **0.1846** times the forward speed. A load locked to this axle inherits the abrupt change. This model prescribes travel. It supplies no impact forces or energy balance. [MIT's rimless wheel example](https://underactuated.mit.edu/simple_legs.html) shows how an explicit impact model can change angular speed at touchdown.

## Two ways to get a misleading result

**Look at a fixed frame cadence.** In an additional timing check, advance one tread pitch per frame at 60 Hz, about 2.851 m/s. The 23 measured axle heights span less than 0.000014 mm. Start half a pitch later and they read about 173.372 mm instead of 173.936 mm. Both sequences miss the peaks. Inspect intermediate travel positions before judging smoothness.

**Make the mesh cheaper.** For a regular n-sided polygon inscribed in a circle of radius R, the rise from flat side to vertex is `R(1 − cos(π/n))`. At 174 mm radius that gives 0.838 mm for 32 sides and **13.245 mm** for eight. If both represent the same round tire, following each visible mesh would change the ride as detail switches. Keep a common contact profile across those meshes. [Unity's Wheel collider guide](https://docs.unity3d.com/6000.0/Documentation/Manual/wheel-colliders-introduction.html) illustrates separating a visual wheel from a suspension ray and explains why that ray can miss the approach to a step. A smooth proxy also has limits.

## Replay

From the repository root, use the installed project dependencies for Node and Python 3.10 or later for the independent offline check.

```sh
node tests/rolling.mjs
python -B -S studies/rolling/check.py
```

The Node test reads the first wheel's 2,552 positions from `cart().root.children[2].geometry`. It finds 606 distinct y,z pairs. All are on or inside the 46 supporting edges of the [retained section](section.tsv), whose endpoints occur in the mesh. Over 4,096 equal travel intervals in each direction, 8,100 adjacent pairs retain the same pivot. Their maximum observed horizontal drift was below `4 × 10⁻¹⁶` m. The speed errors in the table use a separate grid of 4,096 equal angles. The gap bounds and sliding totals use continuous geometry.

[The Python check](check.py) considers every pair of retained points, splits the turn wherever their projections tie, and integrates the highest reach over each resulting interval. Bisection checks [20 signed poses](poses.tsv) independently of the helper's hull walk and arc inverse. The check also verifies the figure. Node checks flat contacts, an offset axle, invalid sections and the reserved asymmetric shape at three scales, including an intermediate pose used as a new starting angle.

These are geometric measurements on a prescribed path. They do not establish visible jitter at a particular display scale, player preference, tire compliance or behavior on uneven terrain.
