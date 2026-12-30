# Rain on the shuttle

Design fixed on 30 December 2026 after reading the sources and before scoring. This is an internal record. We have no recordings from a working game or ship.

## What is worth testing?

[Exercise v37](https://dlcksghl159.github.io/realism-lab/library/?note=v37#results) already asks about splashes under cover. [Our environment guide](../../skills/realism-lab/references/environment.md#a-rain-soaked-street) checks wet surfaces, and [the water exercise n115](https://dlcksghl159.github.io/realism-lab/library/?note=n115#results) checks the attachment of a ring after impact. Another puddle material comparison would leave a question between them. Which candidate drops actually reach a moving deck?

A [Japanese marine observer's guide](https://www.data.jma.go.jp/marine/brochure/guide-jp.pdf#page=30) distinguishes apparent wind from motion over the ground. A [Baltic measurement report](https://oceanrep.geomar.de/3687/1/No_08_Hydro_Ocean_Atmos_Experience_1997.pdf#page=131) describes two collection surfaces on one rain gauge. In a game, the viewpoint and the moving receiver offer two different observations too. We will try breaking the common assumption that one direction works for both. A second question is whether their current velocities suffice.

## Small stage

An open freight platform carries a thin awning at height 2.4 m. Everything translates with the deck. Positive x points right, y up and z away from a level camera. Work in metres and seconds. The 2D side game uses the x,y section only. The 3D game has a flat deck in x,z. Both awning and deck are centered on the platform. Half sizes are 0.6 and 3 in x, with 0.6 and 2.4 in z respectively. Ignore supports and railings.

Propose impact points uniformly over the deck at a given time. Each candidate represents the end of one straight drop path. Two equally weighted classes travel down at 3 or 6 m/s with a common prescribed horizontal velocity U. These are art settings. A drop that touches the awning is intercepted. Treat direct hits only. Exclude turbulence, wind gradients, roll, secondary drops, surface flow and spray.

For streaks, use independent exposed drops above the awning at height 3 m at shutter close. Use x in {−1.8, 0, 1.8} and, in 3D, z in {−1.2, 0, 1.2}. The platform center at shutter close defines horizontal zero. Project endpoints over the preceding 1/30 s. The 2D view uses 80 px/m. The 3D camera is at (0, 1.8, −6) at close, facing +z, with focal length 480 px on a 960 × 540 frame. No rotation or zoom. Use the same center and eye height in 2D.

## Base cases

At time zero all positions coincide across cases. D is the deck velocity and C the camera velocity. Pairs give x and z components in m/s. Drop the z components in 2D.

| Case | U | D | C | Question |
| --- | --- | --- | --- | --- |
| Calm | 0, 0 | 0, 0 | 0, 0 | Can every rule pass a negative control? |
| Gust | 1, 0 | 0, 0 | 0, 0 | Does a vertical test lose shelter at one end? |
| Ride | 1, 0 | 2, 0 | 2, 0 | Can one apparent direction work for a steady ride? |
| Pier | 1, 0 | 2, 0 | 0, 0 | Does detaching the camera reverse streak drift while preserving impacts? |
| Dolly | 1, 0 | 2, 0 | 1, 2 | Can perspective give opposite horizontal motion across the screen? |

## Decisions and measures

Project the streak's earlier end using a horizontal velocity relative to a camera fixed at its final pose. For the same direction rule, translate the blocked footprint from its present deck position by that velocity times the drop's flight time from awning height.

- Compare zero, U, U − C and U − D. These are four simple shared inputs. Use their full available vectors.
- Compare a split rule that takes U − C for streaks and U − D for interception. Its two scores can also be read directly from those rows.
- Keep U − C for streaks in three more variants. Use the previous awning position at one shared delay of 0.6 s for both classes, at the correct delay per class via a short sampled history, or at the exact delay using the known trajectory. In all three, carry the intercepted footprint forward with U for the corresponding delay. Save eight deck positions spaced 1/8 s apart, ending at the current position. Interpolate linearly.

Use the two actual camera poses for the streak reference. Report root mean square pixel distance of the predicted earlier endpoint from the reference across locations and speeds. This tests geometry only. Verify the direction on the outer streaks too.

Trace candidate impacts up to the plane crossing, checking the roof there at that time. Compare the resulting set with each predicted footprint. Report the share of covered points wrongly given splashes, the share of exposed points denied splashes and the wrong share of all candidates. Use continuous length in 2D and area in 3D. Verify with independent rectangle arithmetic and an integral of the actual velocity. Also check the total predicted hit count at uniform density. It might miss a displaced pattern entirely. Bound the best possible single binary wet or dry map using the area where the two classes disagree.

## Reserved challenges

Run the base first and record its result before scoring these cases. Keep all methods. No fitting. Each velocity change is linear over the stated interval ending at time zero. Use constant velocities outside it. Each camera follows the final deck velocity throughout the shutter.

1. **Brake.** U = (0, 0). Slow the deck from (2.4, 0) to rest over 0.8 s. Inspect at +0.10 s. Compare with Calm at identical current pose. A horizontal shelter error could survive even with vertical rain in both views. Check the deck center for each speed. Find when it becomes protected after the stop.
2. **Bend.** U = (0.5, 0.75). Change deck velocity from (2, 0) to (0, 1.5) over 0.6 s. Inspect at +0.05 s. Keep the platform's orientation fixed. This changes the depth component and puts one crossing before the velocity change and one during it.

A split using current velocities is adequate here if it matches both references. A short history earns consideration only if it reduces shelter error in each challenge. If a single footprint works for every class, preserve that cheaper solution. Report when a material can use a mixed density instead of tracking individual impacts.
