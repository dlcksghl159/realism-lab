# What the elbow test measures

[Article and construction](README.md) · [Angles](arcs.tsv) · [Pose markers](markers.json) · [First 288 samples](surfaces.tsv) · [Other 492 samples](remainder.tsv)

## Using the module

The [local export](local.mjs) exposes two functions with no engine dependencies. Use finite XYZ triples in one frame. `upper` and `lower` are positive lengths. The optional radii, balls and nonnegative margin default to zero or an empty list.

| `elbowArcs` state | Meaning |
| --- | --- |
| `clear` | At least one angle works for these capsules and balls |
| `blocked` | A circle exists. No angle passes all these tests |
| `unreachable` | The joints are too far apart or too close for these lengths |
| `degenerate` | At a reach limit or coincident joints, the angle frame collapses |
| `undefined-guide` | The guide is zero or practically parallel to the reach |

A valid circle supplies `center`, `radius`, `axis`, `u` and `v`. `elbowPoint(result, angle)` evaluates any candidate on it, including a forbidden one. Inspect `arcs` separately. They are closed pairs in [−π, π]. Both ends of the domain represent the same bend. A range wrapping across that cut appears in two pieces. A pair with equal ends is a single tangent pose. Reject malformed data before animation. A missing angle frame needs a new choice of target or guide.

Start with a little margin and try the middle of a wide interval. Join the two pieces at the cut before picking a midpoint. For example, [170°, 180°] and [−180°, −150°] give a continuous range from 170° through 210°. Its middle is 190°, equivalent to −170°. A midpoint leaves room to turn either way. The largest physical gap could be elsewhere.

To restore the actual arm, aim the upper link toward the chosen point and the lower toward the wrist. Preserve the hand's world orientation by updating its local rotation after changing its parent. Apply the rig's own twist and joint limits, then check the meshes. Changing the guide changes zero. Under a reflection of the whole setup the same bend takes the negative angle.

## Boundaries

For `a cos θ + b sin θ ≤ c`, let `m = hypot(a, b)`. The allowed interval is centered at `atan2(−b, −a)` with half-width `acos(−c/m)` when `−m ≤ c < m` and `m > 0`. Above that range the whole circle passes. Below it nothing passes. A zero amplitude gives a constant test.

For a very small obstruction the cosine can round to exactly one. The code measures the equivalent **chord** between unit directions toward elbow and ball. Its squared length is `2(1 − t/d)`. Substituting the limit on `t` gives the minimum chord `k`. In the shaft case `k = (R/d) √(2/(1 + h/d))`. For the end cap `k² = (R − d + L)(R + d − L)/(Ld)`. If the shortest and longest possible chords are `a₀` and `a₁`, the squared chord at offset `φ` from the allowed center is `a₁² − (a₁² − a₀²) sin²(φ/2)`. Solving by a factored `atan2` retains tiny forbidden arcs.

Tangency counts as clear. Zero total exclusion radius imposes no restriction. To request real clearance use a positive margin in the same units as the links. The solver scales lengths by the longer link for reach tests. It treats values within 64 JavaScript machine epsilons of a reach limit as degenerate and guide sines up to 10⁻⁸ as undefined. It uses the same 64-epsilon tolerance for chords and angular joins, and scales it by the smaller of ball distance and link length at an endpoint. Near these tolerances a gap or an arc can collapse. Use local coordinates with representable differences. Very large or tiny values can overflow or underflow.

The [narrow exercise](README.md#a-gap-a-one-degree-sweep-misses) is constructed. Its forbidden half-width for each nearer link is 93.25°. Set `R² = 2.5² − ((4.5 + 8 cos 93.25°) / 5)²` and subtract 0.5 from R for the ball radius. The elbow never comes closer to either center than `√(1.5² + 2²)`. The nearest point along a rod can come much closer.

## Back to the workshop

We used the original [High and finished settings](../seam/contact.py) with [take A](../seam/timing.py). A57 is the catch, A102 a tap, A106 the lift. We chose A26 as a control after looking at the shot. These are selected examples. High reconstructs an earlier trial. The finished setup lowers the bench by 8.5 mm and changes the shoulders, wrist aim and scarf. Comparisons at a fixed wrist are **within** a setup.

The [rig](../seam/rig.py) uses 10.19 and 8.95 mm links. In each pose rotate the near elbow around the shoulder-to-wrist line relative to its authored guide, `(−0.39, −1.47, 0.23)` in High and `(−0.39, −1.47, −0.36)` in the finished shot. Zero uses the original pose directly. The [recording script](record.py) re-aims the links in Blender, keeping the mitten rigid. Across 780 samples the wrist position and mitten pad miss their targets by less than 0.00002 mm. The maximum change of a unit hand axis is below 0.000001.

For a direct check, here is the finished A57 in world XYZ, rounded to 0.001 mm. Use [the full markers](markers.json) for calculations.

| Point | At 0° | At −10° |
| --- | --- | --- |
| Shoulder | 7.076, −12.026, 40.115 | Same |
| Elbow | 15.540, −15.562, 35.678 | 15.925, −15.842, 36.804 |
| Wrist | 18.830, −7.389, 37.253 | Same |

The rough ball at the head pivot uses the 16.8 mm vertical radius from [the head model](../studio/model.py). We fit the second version after inspecting the mesh, using four head-local centers and radii in mm.

| X | Y | Z | Radius |
| ---: | ---: | ---: | ---: |
| −3.5 | 0 | 0 | 18.1 |
| 3.5 | 0 | 0 | 18.1 |
| 13 | 0 | −1.5 | 12.7 |
| 21 | 0 | −5.5 | 7.8 |

For each of 8,800 face polygons, at least one ball contains **all** its vertices with more than 0.018 mm to spare. A ball is convex, so it contains the triangles between those vertices. Likewise the two [sleeve groups](../studio/kit.py) fit in convex capsules. Their largest measured vertex distances from the finite upper and lower segments are under 5.696 and 5.317 mm. We use 5.75 and 5.35 mm. These parts move rigidly. This covering argument applies to this geometry. At High A102 even the wrist is 1.799 mm inside an expanded ball in the fitted version.

At 36 angles from −180° through +170°, in steps of 10°, we compared each model with the evaluated sleeve and face. `miss` means the model accepts a sampled angle where the meshes cross. `reject` means it excludes one where we found no crossing.

| Across eight poses × 36 angles | Accepted | Miss | Reject |
| --- | ---: | ---: | ---: |
| One ball | 189 | 28 | 19 |
| Four covering balls | 127 | 0 | 53 |

The sleeve comprises cap, forearm, cuff and slip stitches. The face comprises the main head, muzzle pads and nose. The other checks pair the sleeve with the wooden block, two cloth panels and scarf, and the mitten with the face. The [overlap test](../../../skills/realism-lab/scripts/clearance.py) detects intersecting surfaces. Complete containment can escape it. We omit hair, the laces, other props, the far arm and many other self-contacts. The scarf already crosses the sleeve at every High angle sampled.

The two [sections](sections.json) use the plane through the same wrist with `y − wristY = (z − wristZ) / 5`. We chose the tilt to show both problems. The [traces](section.py) follow triangle edges cut by that plane. Open contours stay open. Red dots mark crossings in the slice. The counts use full surfaces. The marker file also includes crossing triangle pairs from High A102 and A106.

We picked the three offsets passing the four finished poses, then tried them on the remaining whole drawings. These are separate pose checks. A shared offset can describe different directions as the guide moves. The test gives no continuous clearance guarantee.

## Replay offline

Run both from the repository root. Neither writes files.

~~~sh
node studies/thimble/elbows/check.mjs
python -B -S studies/thimble/elbows/check.py
~~~

[Node](check.mjs) exercises 400 deterministic arms, tangent points, unit changes, rotations and reflections. It checks the computed intervals against direct distances to the nearest point on each finite segment. [Python 3.10+](check.py) independently samples the recorded intervals, verifies the crossing witnesses, checks elbow movement and compares the zero-offset controls with the [earlier record](../seam/poses.tsv.gz). The earlier surface flags combined both arms. They agree here on these specific controls.

To repeat the surface measurements with Blender 4.5.11, choose a fresh folder. The script builds a new scene inside each background process. No rendering is required.

~~~sh
mkdir elbow-data
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -t 1 -P studies/thimble/elbows/record.py -- --out elbow-data
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -t 1 -P studies/thimble/elbows/record.py -- --out elbow-data --remainder
python -B -S studies/thimble/elbows/check.py elbow-data
~~~

To rebuild the included table from the study's marker file add `--write` to the Node command. To redraw the figure run `python -B studies/thimble/elbows/plate.py` with Pillow supporting WOFF2 and WebP. The [drawing code](plate.py) reads the included sections, measurements and repository fonts.
