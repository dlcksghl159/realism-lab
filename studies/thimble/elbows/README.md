# Which way can I turn the elbow?

The mitten has to stay on the stitch. The cuff goes through the cheek. **Keep the wrist still, turn the elbow and check where the sleeve went.**

In an early setup for [Thimble’s repair](../seam/), a 60° turn frees the face and puts the sleeve through the cloth and the block underneath. The yellow pin stays in place.

![Two measured sections through the same wrist at High A102. At zero degrees the cuff crosses the face. At 60 degrees the sleeve crosses cloth and wood. Twelve of 36 bends miss the face and none of those twelve also miss the bench and cloth.](one-wrist.webp)

[Try an angle](try.mjs) with Node from the repository root. Pick `high` or `shot`, drawing 26, 57, 102 or 106 and a turn from −180° to +180°. At multiples of 10° you get both the mathematical prediction and the measured crossings.

~~~sh
node studies/thimble/elbows/try.mjs high 102 60
node studies/thimble/elbows/try.mjs shot 57 -10
~~~

## Picking a bend

With both ends fixed, the elbow travels around a circle. Treat the upper arm and forearm as two thick rods with round caps. Put a ball around each part of the set you need to avoid. The [helper](../../../skills/realism-lab/scripts/elbow.mjs) gives the intervals around the circle where **both** rods clear **all** the balls.

The shapes you choose matter. On the drawing above, a single ball at the head pivot reports **1.63 mm to spare** at 0°. The real cuff crosses the cheek. Four balls covering the face polygons rule out **every angle**. Their extra bulk near the wrist rejects even the twelve bends that miss the face.

Before trying another bend, look for contact at a point you hold fixed. Four drawings later, at A106, the mitten itself crosses the face. As long as you keep that hand transform and the head fixed, turning the elbow alone cannot remove the crossing.

## A bend to try on the finished setup

The [finished rig](../seam/method.md) changes the bench, shoulders, wrist aim and scarf. For each drawing we froze its new wrist position and orientation. We tried the same angle offsets from its own guide, in 10° steps.

Take the catch at A57. At −120° the sleeve cuts the face and scarf. At −70° it misses the face but still catches the scarf. At −10° we see no crossings in the five pairs we checked. How far does that choice travel?

| Keep an offset if it passes this check | Offsets left |
| --- | --- |
| Both rods miss the four face balls at A26, A57, A102 and A106 | 24 of 36, from −70° to +160° |
| The sleeve misses face, wood, cloth and scarf, and the mitten misses the face at all four | −20°, −10°, 0° |
| Those surfaces also miss on the remaining 164 drawings of A | −10°, 0° |

At **−20°** the sleeve clips the scarf on **A87, A88 and A89**. At −10° we found no crossings of those pairs on any whole drawing, the same result as at 0°. Try that offset if you want another option here. We did not test the path between drawings or judge which gesture looks better.

## A gap a one-degree sweep misses

Try two 5-unit links against two balls. Use one right-handed coordinate system, one length unit and radians. The guide is a direction. Project it perpendicular to the shoulder-to-wrist axis to get zero. Positive angles turn by the right-hand rule about that axis.

~~~js
import { elbowArcs, elbowPoint } from './local.mjs'

const rad = Math.PI / 180
const ball = (x, angle) => ({
  center: [x, 2 * Math.cos(angle * rad), 2 * Math.sin(angle * rad)],
  radius: 1.865385212486237,
})
const arm = {
  shoulder: [0, 0, 0], wrist: [6, 0, 0], guide: [0, 1, 0],
  upper: 5, lower: 5, upperRadius: 0.5, lowerRadius: 0.5,
  balls: [ball(1.5, -90), ball(4.5, 97)], margin: 0,
}
const result = elbowArcs(arm)
for (const [lo, hi] of result.arcs) {
  console.log(lo / rad, hi / rad, elbowPoint(result, (lo + hi) / 2))
}
~~~

The shoulder, elbow and wrist stay at least 2.5 units from either ball center at **every** angle. A test at those three points accepts the whole circle. The rods leave only **3.25° to 3.75°**. Sampling integer degrees finds nothing. At 3.5° the gap is about 0.00237 units. Set `margin` to 0.003 and the interval disappears.

## Why the intervals work

Write `S` and `W` for the fixed joints, `D` for their distance, `n` for the unit direction from S to W, and `U` and `V` for the link lengths. Subtract the two squared length equations to locate the elbow plane. With projected unit guide `u` and `v = n × u`,

~~~text
x = (U² − V² + D²) / (2D)
C = S + x n                      r = √(U² − x²)
p(θ) = C + r (u cos θ + v sin θ)
~~~

Check one link of length `L` starting at its fixed end `e`. Let `b` point from e to the ball center, `d = |b|` and `R` be ball radius plus link radius plus margin. If `d < R`, the fixed end already fails. Otherwise project the center along the link by `t = b · (p − e) / L`.

The nearest point is the fixed end for `t ≤ 0`, on the shaft for `0 < t < L`, and the elbow for `t ≥ L`. Its squared distance to the ball center is respectively `d²`, `d² − t²` and `d² + L² − 2Lt`. Requiring at least `R²` gives a single upper limit.

~~~text
h = √((d − R)(d + R))
t ≤ h                         when h ≤ L
t ≤ (h² + L²) / (2L)          when h > L
~~~

Substitute `p(θ)`. Each test becomes `a cos θ + b′ sin θ ≤ c`. Its left side is a shifted cosine of amplitude `hypot(a, b′)`. Keep the arc around its minimum and intersect with every other allowed arc. Repeat from the wrist for the lower link. [Boundary cases, data and checks](method.md)
