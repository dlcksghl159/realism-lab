# Where can a fixed socket go?

[The lamp pass](README.md) · [Inputs and planned decisions](plan.md)

## Why test both holds together?

[Epic's animation retargeting guide](https://dev.epicgames.com/documentation/unreal-engine/animation-retargeting-in-unreal-engine?lang=en-US) describes preserving a separate set of hand targets while retargeting the body. [Unity's Two Bone IK guide in Japanese](https://docs.unity3d.com/ja/Packages/com.unity.animation.rigging%401.2/manual/constraints/TwoBoneIKConstraint.html) separates position, rotation, offset and bend hint. Check those first. One point at the wrist can still hide [a bent glove](../court/grip.md) or [a surface crossing](../reed/grip.md).

The useful extra constraint came from robot assembly. [Dogar and colleagues, section 5](https://link.springer.com/article/10.1007/s10514-018-9748-z), assign a giver and taker at a handoff, check collision between the pair and allow intermediate grasps. Their transfer constraint preserves a grasp between operations. Here a much smaller problem lets us carry a pair of feasible regions through a moving shot.

We chose a receiver task after reading [the handover experiment](https://www.iris.sssup.it/bitstream/11382/526774/4/Cini%20et%20al%202019%20-%20SR%20-%20web.pdf#page=11). The key result in the article counts repeated trials, with three passes per task per pair. It supplies no glove spacing rule. Our occupied bands also omit the surface correspondences used in [contact-aware retargeting of skinned characters](https://openaccess.thecvf.com/content/ICCV2021/papers/Villegas_Contact-Aware_Retargeting_of_Skinned_Motion_ICCV_2021_paper.pdf). Check real meshes separately, including places where a thumb or a sleeve crosses the prop.

## A ruler along the lamp

Use a straight rail with its center at world X = X₀. Its positive axis is (cos θ, 0, −sin θ). Both shoulders lie at Z = 0. A socket at coordinate s puts the wrist 55 mm above that point. For shoulder coordinates (X, Y, 0), set q = X − X₀ and v = Y − 55.

```text
shoulder to wrist distance² = (s − q cos θ)² + (q sin θ)² + v²
maximum allowed distance R = upper length + lower length − 5 mm
```

At one time the permitted centers lie around q cos θ with half-width √(R² − v² − (q sin θ)²). A negative radicand rules out the entire rail. Clip to the usable handle and the task band. The vertical separation alone exceeds the inner reach limit in every take. If a character can fold closer, also exclude the inner ball. That can split the interval in two.

Intersect the intervals over each hold. Write [a, b] for the giver, [c, d] for the receiver and D for required separation. With both intervals nonempty, a fixed pair exists exactly when **d − a ≥ D**. The choice (a, d) proves sufficiency. For a least-squares edit, clamp each preferred position independently. If that breaks spacing, minimize on y = x + D with x restricted to [a, b] ∩ [c − D, d − D]. [Implementation](handle.py)

For [cutout sprites](sprites.tsv), iterate the legal giver columns x on the authoring grid. For each, keep the receiver's closest grid point in [max(c, x + D), d] if any exists. Compare the resulting pairs. The check also enumerates every pair to verify the shortcut.

### How much slide is unavoidable?

At the short rig's starting pose, the giver must be at or to the right of 165 − √(535² − 495²) = −37.978 mm. The receiver must finish at or to the left of +37.978. For any shared positions x and y, the sum of the two hands' ranges is at least

```text
(start − x) + (y − finish) ≥ 90 − 75.956 = 14.044 mm
```

This bound is attainable. Slide the giver from −37.978 to −45 during the first solo interval. Hold the pair at −45 and +45 through the exchange. Slide the receiver from +45 to +37.978 during the last solo interval. Use the unrounded limits in [the check](check.py). In this flat case the shoulder-to-wrist vector is affine on each segment. Its maximum length occurs at an endpoint. This argument makes no promise about acceleration or finger articulation.

### Certify the turn

On each segment, translation and yaw are linear in time. Split the segment into 128 pieces. For one piece of angular span Δ in radians and normalized time, the rotating point has second derivative bounded by BΔ², where B is the largest absolute allowed socket coordinate. The 55 mm offset is parallel to the rotation axis. Linear interpolation therefore misses the wrist by at most BΔ²/8, from the interpolation remainder at fraction t bounded by BΔ²t(1 − t)/2. A moving wrist offset or a different rotation curve needs its own bound.

Compute the intervals at both ends of each piece twice. Using R gives a necessary condition. Shrinking R by that error bound gives a sufficient one since a chord between two points in a ball stays in the ball. Intersect each set separately. [The table](holds.tsv) reports both spacing margins. A dash means a missing solution or measurement. A hand named under `result` lacks a common position over its window. `missed` counts sampled times without an instantaneous solution. `slide_sum` is the sum of ranges under separate nearest fits. The program also checks every integer center against direct world distances on a different grid of 73 parts per segment.

For the giver-only carry at 75°, every sampled instant still works. The receiving hand needs at least +46.994 mm at the catch and at most +37.978 at the finish. Its common interval has vanished. At 78° even its closest approach at the catch fails. Dropping depth in an orthographic reach test approves this edit through 79°. The [sweep](turns.tsv) keeps the glove widths in prop space for both comparisons.

## When all three edits lose

The switch at 78° limits the receiver to +38. With 90 mm between centers the giver can be no farther right than −52. At the start that requires at least 217 mm of horizontal reach. At the catch the receiver is closest to the allowed band at +38 because 210 cos 78° exceeds 38. Required horizontal reach there is √(210² + 38² − 2 × 210 × 38 cos 78°).

For horizontal reach H the shoulder must descend by at least 495 − √(535² − H²) mm. The respective bounds are **5.985 and 1.037 mm**. They suggest where to try an uneven split. The full trajectory check accepts 6 + 2 and 6.5 + 1.5 on the half-millimetre grid. To allow independent ±m axial placement error, keep each center m inside its interval and add 2m to D. Hence the best common allowance is

```text
m = min((b − a)/2, (d − c)/2, (d − a − D)/4)
```

The pair (a + m, d − m) attains it. This measures tolerance to a fixed placement edit along the rail. It cannot bound arbitrary movement after animation blending.

With the wider glove, D rises to 97. At shoulder drop u the horizontal reach f(u) = √(535² − (495 − u)²) is concave. For **any** two nonnegative drops totaling 8 mm the start and finish bound the available separation by 2f(4) − 330 = 94.942 mm. Change the staging or the grip if these dimensions are fixed.

## Independent playback

[The exporter](rig.py) solves two rigid links with outward elbow hints, reconstructs the hand orientation and writes local joint rotations. The lamp has its own track. In [glTF LINEAR channels](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations-interpolations) translations interpolate on a line and rotations use the short quaternion arc with a near-alignment approximation allowed. Joint interpolation can move the palm off its intended track even when all saved transforms are correct.

[The reader](reader.mjs) validates one marker-only binary with [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) 2.0.0-dev.3.10. It reported zero errors and warnings and 42 informational `NODE_EMPTY` entries for the leaf markers. Three.js r180 [loads the GLB](https://threejs.org/docs/pages/GLTFLoader.html) and [samples its animation](https://threejs.org/docs/pages/AnimationMixer.html) in Node. For each clip it measures the 3D palm-to-seat distance at stored times and 962 planted samples across both hands. It projects the inner edge points back onto the lamp axis during the overlap and records the receiver's axial range.

[Playback rows](playback.tsv) use millimetres and key intervals per second. `transfer` is the first carry. `split` and `turn` are the short carry at 0° and 78°. `switch` and `flatroom` compare the nearest and more tolerant flat pairs. `near` and `room` repeat that comparison on the 6.5 + 1.5 turn. At 48 intervals per second sampled center peaks range from 0.351 to 0.383 mm. At 8 they range from 5.502 to 6.980 mm. These are finite samples from one loader. Rendered pixels, intervening maxima, perceived quality and game frame cost remain unmeasured.

[A second calculation](chain_probe.py) reads the binary tracks in Python. It interpolates normalized rotations and transforms each marker through the wrist, elbow and shoulder directly. It assumes this rig's exact node layout. Across five measurements per clip its largest difference from the Three.js table was under 0.000038 mm. The check allows 0.00025 mm for this comparison and 0.00001 mm when repeating the same Three.js import.
