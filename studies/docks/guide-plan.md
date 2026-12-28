# Can the waypoint stay clear on a phone?

The [depot test](../route/wayfinding.md) found overlaps and a long disappearance. Farwater uses a second implementation. It searches four directions at five distances. Overlap adds a finite cost. The scored box has half-width 29, but the diamond stroke reaches 32.5 and the tip can reach 39. We have played the crossing, tested pause, seen stills and read the code. We have not run this sweep.

## Freeze the task

At [the original revision](https://github.com/dlcksghl159/realism-lab/tree/6dc28ce/examples/harbor), replay the [crossing](passage.gd) to steps 1, 80, 127, 220 and 328. These cover all three tasks. Use every eligible stop including notices. Exclude frames that intentionally replace the target with a ready interaction or a fall screen. Keep the actual support, player pose, task and target from play. For each combination below reset marker memory and sweep yaw 0–357° in 3° increments at three fixed camera tilts, with the follow boom at rest.

- Keyboard, standard gamepad and touch layouts. Touch uses its resting stick.
- Development sizes in CSS pixels at ratio 1. Use 390 × 844, 844 × 390, 1280 × 720 and 1920 × 1080. Test the minimum, default and maximum tilt of 0.111, 0.299 and 1.231 radians.
- After choosing the layout, run an additional set at 320 × 568, 568 × 320, 393 × 852, 852 × 393, 768 × 1024, 1024 × 768, 1365 × 768 and 2560 × 1080. Use ratio 2 on the first six, 1 on the last two. Use tilts 0.18, 0.51 and 0.84. Report these separately. If a fix follows, label that check exploratory.
- Use Godot projection and the actual HUD geometry in an isolated project. A headless copy may suppress painting, supply the requested output dimensions and replace the main viewport with a subviewport. Validate reserved areas and projection against samples in the browser. Document any difference. Preserve the test inputs and original results.

## Compare

Test the original against an integer placement over inflated obstacles like [the skill tool](../../skills/realism-lab/scripts/marker.mjs). Keep the same anchor, footprint, controls and camera for this comparison. Score an axis-aligned square of half extent **39 HUD units** at each returned centre, even when the arrow does not point outward. Count intersections with any reserved rectangle or the outside of the screen. Also report the count at half extent 29. The conservative square includes transparent corners and excludes the line to the object. Score the line separately if used. An actor reservation is a proxy, not an opaque silhouette.

Record hidden count and longest hidden run in samples, median and p95 distance to the projected or edge-clamped target, and p95 and worst consecutive centre travel. Normalize distances to the shorter HUD side. Report large hops above 20% of that side, and do not bridge a missing pair or wrap from 357° to 0°. Adjacent samples are camera steps, not clocked frames. Do not treat them as independent players.

Adopt the new layout for a group only with zero envelope conflicts, no more than 1% hidden samples, p95 distance no more than five percentage points farther, and no increase of more than one percentage point in the large-hop rate. If a decision fails, show which constraint failed. If the original already passes with no conflicts or gaps, require a second measurable benefit before replacing it. Confirm the shipping marker at native speed, including a case behind the camera, a pressed stick, changes of input and a complete crossing.
