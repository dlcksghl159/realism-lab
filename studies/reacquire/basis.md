# Carry the point through the change

[Back to the pen](README.md) · [Numerical controls](geometry.py) · [Frame selection](signals.md)

Use column vectors. `A_from_B` takes coordinates in B and returns coordinates in A. In a product the rightmost map acts first. A rigid pose maps a point to `R p + t`. A direction uses only `R`. Distances below are metres until the final conversion.

## The offset that went missing

Name three frames. The room is the external reference to preserve. A runtime defines a natural origin. An application may add a translated or rotated origin of its own. In OpenXR the [creation offset](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrReferenceSpaceCreateInfo.html) places the app space in the natural frame. The [change event](https://registry.khronos.org/OpenXR/specs/1.1/man/html/XrEventDataReferenceSpaceChangePending.html) describes the **new natural origin in the old natural frame**. It excludes the app offset.

| Symbol | Map |
| --- | --- |
| `O₀`, `O₁` | Natural frame from app frame, before and after |
| `C` | Old natural frame from new natural frame |
| `G₀`, `G₁` | Room from app frame, before and after |
| `D` | Old app frame from new app frame |

Follow the coordinates of a point expressed in the new app frame. Apply its offset, cross into the old natural frame and remove the old offset. Only then can the old room mapping consume those coordinates.

```text
D  = inverse(O₀) · C · O₁
G₁ = G₀ · D
```

A cached **old point** travels the other way. For the same physical point, `p₁ = inverse(D) · p₀`. A new point already expressed in the new app frame needs no second conversion. In our replay `O₀ = O₁` throughout. The [extra control](check.py) also replaces the app offset between changes.

This gives two useful implementation choices. Keep the external guide in room coordinates and change the app-to-room map. Or store the guide in app coordinates and convert it once across the boundary. Applying both corrections to the same point moves it twice.

## A wrong answer with an exact image

Write `V` for the posed eye in app space and `H` for the hand joint in that space. Let `k` be the pen tip in joint coordinates. A common map `G` drops out before projection.

```text
tip in room        = G · H · k
tip in eye         = inverse(G · V) · G · H · k
                   = inverse(V) · H · k
fixed guide in eye = inverse(G · V) · guide_in_room
```

This cancellation holds even if `G` is wrong. A second eye looking only at that same attachment has the same blind spot. A guide under the same erroneous parent also cancels. Verify one point through an independent reference.

For a concrete case the initial room equals the old natural frame. Let `O` be a translation by `d` along +X, and let the natural change rotate by `θ` around +Y and translate by `t`. The correct new mapping is `C O`. Appending the natural change directly to the previous mapping gives `O C`. Their rotations agree. Their translations differ by

```text
e = (d, 0, 0) − Rᵧ(θ) · (d, 0, 0)
  = (d (1 − cos θ), 0, d sin θ)
length(e) = 2 |d sin(θ/2)|
```

The shift `t` cancels. With either zero offset or zero turn, this particular fault disappears. A rotated application base introduces other ways to disagree. A translation need not commute with that base.

At 250 mm and +60° the erroneous shift is 125.0 mm right and 216.506 mm toward +Z. The original eye is at zero. The hand is at `(0.12, −0.06, −0.42)` with identity orientation. The local tip is `(0.06, −0.02, −0.13)` and meets the room guide at `(0.18, −0.08, −0.55)`. For this test each 960 × 640 pinhole looks down −Z.

```text
u = 480 + 520 x / (−z)
v = 320 − 520 y / (−z)
```

The center tip stays at (650.18, 395.64). The fixed guide moves to (517.31, 374.27) in the wrong view. Here are three projections from the [same calculation](sweep.tsv).

| Eye X | Gap with the offset transported | Gap with the offset omitted |
| ---: | ---: | ---: |
| −32 mm | 0 px | 143.020 px |
| 0 mm | 0 px | 134.576 px |
| +32 mm | 0 px | 126.146 px |

All 150 projections recompute the tip **through both room transforms**. Of 50 change cases, 18 passed with the offset omitted. The other 32 displaced the room tip by 20.884 to 250 mm. Two of the faulty guide projections fell outside the viewport, both at −250 mm offset, +60° yaw and the left eye. We keep continuous coordinates. No clamping, clipping, lens model or headset display is involved.

[Lopez-Xarbau and colleagues, 2026, §5](https://www.mdpi.com/1424-8220/26/8/2285) explain why their robot-mounted headset comparison, made after rigid alignment, leaves constant misregistration outside the measurement. That is useful when the question is repeatability. Here a constant shift is precisely what we need to catch. We never refit the room to the recovered sequence.

## What a missing change costs

Give two reconstructions exactly the same local hand, view and recorded flags. Let the second candidate room mapping differ from the first by a 250 mm translation. Their local bearings and rings agree. Their room tips differ by 250 mm. Any single guess from those observations alone must be at least 125 mm wrong in one of the two cases, by the triangle inequality.

Knowing the next **relative** change leaves that ambiguity intact. Another independent room observation can constrain it. Our checker supplies the full mapping at a designated later target. One known point can reveal a placement error. Recovering the full pose also requires orientation information.

## What to blend on return

The first draw after loss can mix two effects. The hand moved, or the coordinate system changed. Remove the second effect from the motion history before attributing a visual jump to the first. If the relation is missing, that conversion is undefined.

Use the same shift and turn as above, including a natural translation of (0.12, 0, 0.09). Hold eye and wrist orientation fixed. Give the returning tip a horizontal movement of either zero or 120 mm. For the blended alternatives take 75% of the stored point and 25% of the new point. The measured grip gap compares the drawn pen with the socket on the drawn hand. Wrist lag compares that hand with the supplied return pose. [All eight rows](recovery.tsv)

| First displayed sample | Stationary tip step | Ring step for 120 mm | Grip gap for 120 mm | Wrist lag for 120 mm |
| --- | ---: | ---: | ---: | ---: |
| Direct attachment | 0 px | 113.455 px | 0 mm | 0 mm |
| Blend pen across incompatible coordinates | 376.048 px | 336.513 px | 452.767 mm | 0 mm |
| Convert history, blend pen alone | 0 px | 28.364 px | 90 mm | 0 mm |
| Convert history, blend the displayed pair | 0 px | 28.364 px | 0 mm | 90 mm |

The last two rows have identical projected pen motion. In one the grip separates. In the other the whole visible assembly trails the returned pose. When a rigid grip is required, evaluate a single displayed parent and rebuild the child from the authored local offset. Compare it with the unsmoothed pose separately. Keep the creator's decision about continuity, lag and collision explicit.

For point interpolation, applying the known conversion before blending in the new frame is equivalent to blending in the room. A rigid map distributes over weighted points when the weights sum to one. That argument covers this fixed-orientation test. Rotating a joint with a long offset, interpolating projected pixels through changing depth and applying a physical constraint each require separate checks.

## Transfer to a flat scene

Replace the 3D poses with invertible 2D transforms. In a scrolling editor or sprite view, a pointer and a draggable handle can share the same incorrect parent transform. Their screen coordinates still coincide. Keep a third marker in document coordinates. Translate the pivot away from the origin, rotate the parent, then test an actual document-space drop. Preserve the viewport and zoom associated with the event. For a scaled parent use its full affine inverse. The transpose shortcut in [the rigid pose example](geometry.py) assumes an orthonormal rotation.
