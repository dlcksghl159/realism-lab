# Measuring an inspection during a switch

[Back to the dial](README.md) · [Frozen cases](plan.md) · [Camera and picking code](swap.py)

## Aim off center

The fixture looks along local +Z with +X right and +Y up. [Godot uses −Z for camera forward](https://docs.godotengine.org/en/stable/classes/class_node3d.html#class-node3d-method-look-at). Use the engine’s actual projection when porting this check.

For a symmetric perspective lens, let `f = height / (2 tan(verticalFov / 2))` in pixels. The local cursor ray is `(u, v, 1)` with `u = (x − width/2) / f` and `v = (height/2 − y) / f`. Let `D` be the unit direction from the eye to the selected world point and `L` the length of the cursor ray. Pitch `p` rotates the ray so `sin(p) + v cos(p) = L D.y`. Yaw then aligns its horizontal bearing. We use the following upright solution.

```text
pitch = asin(L D.y / sqrt(1 + v²)) − atan(v)
yaw   = atan2(D.x, D.z) − atan2(u, cos(pitch) − v sin(pitch))
```

Reject a coincident target, an unreachable elevation, a pole or a point inside the near distance. Check clips and framing after composing. The comparison rule simply interpolates the two endpoint angles. [Cinemachine 3.1](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/ControllingAndCustomizingBlends.html) also considers blend hints and the LookAt target’s screen position. We ran no engine benchmark.

## When no path works

The selected point `P = (0, 0, 2.4)` sits on the dial. A ray from eye `E` to P intersects the bar’s plane at z = 0.8. Its x and y there equal the eye’s x and y multiplied by `1.6 / (2.4 − E.z)`. The bar lies at least 0.8 m ahead in world z. Every near corner stays within 0.124 m of the eye, even at 60°.

For `E(t) = (0.6t, 4Ht(1−t), −1.2t)` and t in seconds from 0 to 1, the crossing coordinates are

```text
x = 0.8t / (2 + t)
y = 16Ht(1 − t) / (3(2 + t))
```

X passes from 0.12 to 0.18 m over `[6/17, 18/31]`. Y reaches its maximum at `√6 − 2`. The smaller endpoint height gives the worst vertical clearance. For a 140 mm top, the lift H must exceed 278.205128… mm in this family. Touching counts as blocked. The ray test allows 10⁻¹² m of edge tolerance. [Crossing times](crossing.tsv) use ideal edges.

Now raise the top to 220 mm. Allow **any** continuous eye path with `−0.10 ≤ E.y ≤ 0.32` and `−1.2 ≤ E.z ≤ 0`. At the bar the ray’s y remains between −66.67 and 213.34 mm. The bar spans −280 to 220 mm. The ray’s x must cross the bar on its way from zero to 266.67 mm. No change in zoom, orientation, speed or lateral detour can preserve a clear segment to P throughout this move. This argument depends on the fixed endpoints, fixed point, solid bar and bounded eye space.

## Half a pixel on every update

On the [Direct3D 10 grid](https://learn.microsoft.com/en-us/windows/win32/direct3d10/d3d10-graphics-programming-guide-resources-coordinates) x = 600 lies between pixel centers. The [follow-up](grid.tsv) starts with an exact selection. Each positive update draws first and queries second. `draw_px` measures the stud’s displayed displacement from (600, 202.5). `read_mm` measures the new hit’s local distance to the stud center. `anchor_mm` uses the stored point after the query. On an empty ray we stop, report the miss and retain the previous point.

An independent check uses only horizontal angles. At eye height, the cursor’s vertical offset of 67.5 px gives horizontal bearing `atan((x−480) / hypot(f, 67.5))` relative to yaw. Subtract the aiming bearing and add the query bearing. Intersect that direction with the dial plane. Repeated replacement accumulates each discrepancy. Matching both locations at x = 600.5 leaves a fixed 0.5 px nominal offset. Retaining the original point leaves zero display error even when the last query lands 2.73 mm away.

## Scope and replay

[measure.py](measure.py) counts exact cursor rays and reports the original stud center’s projected error even when hidden. A stud hit falls within a 25 mm radius. Center visibility alone says little about visible area, readability or player response. The fixture omits the character, mesh thickness, animation beyond rigid rotation, input during the blend, translucency, readback latency and depth precision.

[plate.py](plate.py) casts four subpixel samples per illustration pixel in 288 × 224 crops starting at (444, 90). The bezel, backing, ornaments and cursor are decorative. [figure.py](figure.py) aligns the analytic sightline with the discrete hits. To regenerate only these outputs and the five tables, run `python -B -S studies/view-swap/rebuild.py --write`. The [checker](check.py) compares decoded RGB independently of PNG compression.
