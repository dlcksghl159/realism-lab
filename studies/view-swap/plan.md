# Test plan · hold an inspection through a camera switch

Recorded before running these cases. All geometry, settings, camera rules and artwork are original fixtures. No engine capture or player test is planned.

## How the question narrowed

A [player and developer discussion](https://itch.io/t/5396678/3rd-person-camera-for-people-with-nausea) raised an alternative camera. [D06](../doors/probes.tsv) adds the invented requirement of keeping an inspection. Searching in Japanese for first- and third-person switching and the verb `調べる` led to [辛島信芳’s Unity walkthrough](https://note.com/karanobu/n/nf6c735932687). Its example switches to first person for examining a monument. That joins the camera and the interaction in one practical question. What survives if the player changes view **during** inspection?

The [camera guide](../../skills/realism-lab/references/camera.md) checks sight and lens clearance. [Retreat](../retreat/) follows a camera arm as the near plane changes. [Glasshouse](../threshold/ink/) measures which part of a sign survives a post. Here we keep the lens physically clear and give the inspector a persistent target. The owner of that target can be wrong after a temporary obstruction has passed.

[Oskam, Sumner, Thuerey and Gross](https://cgl.ethz.ch/Downloads/Publications/Papers/2009/Osk09/Osk09.pdf#page=1) plan camera paths with visibility of a focus point. We use a single foreground plane so the whole crossing can be checked by hand. Sources consulted 30 December 2026.

## Set the shot

All distances are metres. +X points right, +Y up and +Z forward in the starting world frame. Use a 960 × 540 symmetric pinhole camera with zero roll and near distance 0.08. Keep a cursor at (0.625, 0.375) of viewport width and height from the upper left. It selects a gold stud of radius 0.025 on a flat dial of radius 0.46, centered at (−0.24, 0, 2.40). The stud center starts at P = (0, 0, 2.40). No user input follows selection.

Over one second move the eye from (0, 0, 0) to (0.60, 0, −1.20) and change the vertical field of view linearly from 60° to 45°. Use linear eye progress t. Try a vertical detour `y = 4 H t(1−t)` with H = 0.32. The eye must remain within `−0.10 ≤ y ≤ 0.32` and `−1.20 ≤ z ≤ 0`. Ignore the character’s body. The model contains only the dial and an optional opaque bar at z = 0.80, x from 0.12 through 0.18, y from −0.28 through 0.14. Include touching. A ray to the stud center determines obstruction. No claim about the visible area of the whole stud follows.

## Compare these rules

1. **Angles** · Aim at the selected point under the cursor at each endpoint. Interpolate those yaw and pitch angles linearly. The comparison represents this explicit rule only.
2. **Pin** · Retain the dial identity and selected local point. Solve the no-roll angles from the current eye, lens and point at each pose. Use a cursor ray to check the current hit independently. An obstruction cannot transfer the stored point.
3. **Replace** · Solve as in Pin, then replace the stored target with the nearest cursor hit, including the bar. Use that new target on the next pose. This is a negative control for feeding a hover result back into inspection.

At 60 Hz include both endpoints. Run all three on a straight path with and without the bar. Repeat Pin and Replace on the lifted path with the bar. Also test Pin to the left shoulder, changing only the sign of the final x offset. Record geometric drift in pixels even if the point is hidden, blocked sightlines to P, cursor hits on the bar, hits on the stud and the final hit and owner. Compare total path length and pitch range separately.

Expect a small transient drift from angle interpolation even in open space. Predict that Pin keeps the projection while losing sight along the straight route. Replace may still be inspecting the bar at the clear endpoint. Compute the exact obstruction interval and check the entire lifted path, including between frames.

## Reserved challenges

- Raise the bar top to 0.22. Check the lifted route and test whether **any** continuous eye path in the allowed height and depth range can reach the same right endpoint while seeing P.
- Narrow the bar to the x coordinates of the straight eye-to-P sightline at 405 and 412 ms. Use its original height. Check both Pin and Replace at 30, 60 and 120 Hz. Offset the interior samples by 0, ¼, ½ and ¾ of a frame, retaining t = 0 and 1. Predict a hidden interval that some schedules never sample. Check whether the final stored owner depends on cadence.
- Remove the bar. Rotate the dial 90° counterclockwise in the XY plane over the move. Compare Pin with storing the initial world point. Record which object and which local mark each ray reaches. Same-object hits can conceal a different feature.

No quantity here measures discomfort. The experiment cannot establish whether to offer a cut, transition or different perspective to a particular player.

## Follow-up recorded after the first traces

Replace behaved like Pin in empty space with exact rays. Does this result rely on aiming and sampling at exactly the same subpixel? [The Direct3D 10 coordinate guide](https://learn.microsoft.com/en-us/windows/win32/direct3d10/d3d10-graphics-programming-guide-resources-coordinates) describes integer corners and half-integer pixel centers. Use that grid as an example. Our cursor’s x = 600 lies midway between two sample centers.

Start with the exact original selection. At positive times cast at x = 599.5 or 600.5 on each update of the open route, keeping y = 202.5. Compare Pin and Replace still composing at x = 600 with a third rule that replaces but composes at the same sample it reads. Use 30, 60 and 120 Hz at zero phase. Stop and report the first empty ray if a read leaves the dial. Record the last rendered offset of the original stud, the last hit’s local distance and stud hits. Expect a consistent half-pixel discrepancy to accumulate only when fed back. This is a synthetic read of a point on a plane, with no depth quantization or GPU readback latency.
