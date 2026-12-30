# Twin lights

[Why ask this?](reading.md) · [Plan](plan.md) · [First run](first.md) · [Try the calculation](../../skills/realism-lab/scripts/bearing.mjs)

An arrow correctly tells you to **look left**. Should you steer left? Turn a camera attached on the right side of a boat. Place two lights in turn, at the same angle from that camera. One is just ahead of the starboard rail. The other lies across the bow.

![Viewed from above, the same line of sight reaches a near light on one side of a mast and a far light on the other.](chart.svg)

The camera is 3 m to the right of the mast. Each metre down the line of sight takes the light 0.6 m left and 0.8 m forward. The near light at 2 m is **1.8 m right** of the mast. The far light at 8 m is **1.8 m left**. Looking left is right in both cases. Steering left is right in only one.

### Which test would have found it?

We [looked for examples](reading.md) of projection, wayfinding and target acquisition. We also tried to build two views that would require different actions despite identical evidence.

1. With a centered camera, using its true direction passed **598 off-screen commands** in a one-degree sweep. Repeating it more finely cannot reveal a missing offset.
2. Swiveling the camera without the vessel reveals a coordinate problem. Turning the camera direction back into vessel axes fixes all 14 misses in 22 off-screen cases.
3. **Slide the camera without turning it.** In [five pairs](first.md) the two lamps on one ray need opposite commands. A rotating direction alone cannot fix this.

The side of a point in a horizontal plane depends on its displacement from the **active pivot**. For a vessel facing +Z with right along +X, look at `eye.x − pivot.x + range × ray.x`. For other headings, take the component along the vessel’s right axis. A direction has no origin. A displacement has one.

## When a distance hint is too coarse

Our [second camera](second.py) sits 3 m left and 4 m behind the mast, turned 37° right. We tested 360 directions and five distances. The [off-screen subset](second.tsv) contains 1,495 cases. The true camera rule fails on 494. Correcting the heading leaves 344 failures. Using the target position from the mast agrees with the independent alignment test in every case.

Group by all information supplied, then check for incompatible answers **within** each group. Range is horizontal distance from the camera. Positions are equally represented by construction.

| Information | Groups | Groups needing different commands | Least mistakes if forced to choose | Cases to flag for more information |
| --- | ---: | ---: | ---: | ---: |
| Camera direction | 299 | 102 | 192 | 510 |
| Also near or far at 5 m | 598 | 76 | 76 | 216 |
| Instead, has the ray crossed the mast’s centerline? | 401 | 0 | 0 | 0 |

[Full pair counts](pairs.tsv) · [A witness from each conflicting distance bin](witnesses.tsv)

The first and last lights on each ray make one pair among several. With the coarse distance hint, 140 of the 1,196 pairs sharing a reading require different turns. Several can involve a single light. The minimum mistake count assumes a choice of the most frequent correct answer per group, even if a real implementation has no way of learning it. Flagging counts every member of a mixed group.

**One bit works here because it encodes the important event.** It already needs the pivot and the range comparison. It cannot support arbitrary uses of distance. The illustrated pair’s crossing is at 5 m. In the second camera it can be 3 m, 10.71 m or absent entirely. Equality does not occur in that sweep. Add the [exact crossing](exact.tsv) and a binary answer can be ambiguous again. Exactly on the line the light can be ahead, aft with equal turns, or at the pivot with no bearing. Keep these states distinct if the response needs them.

**The time of the turn matters too.** Delay it by 250 ms. Cross each original position with two constant velocities, 4 m/s left or right. In 107 of the 1,495 off-screen starting positions, the correct command depends on which way the lamp travels. Even a perfect position at the initial time is insufficient. Supplying motion gives one case per group, so there are no remaining matched pairs. That alone cannot validate a predictor. This construction assumes known velocities and no intervening player movement.

## Can another developer reproduce the pair?

A diagnostic that says two answers are possible should supply two positions that reproduce them. The first two versions made that harder than expected.

**Five states at the mast.** We expected three states along a ray through the origin. [Independent axis tolerances](square.mjs) gave left, equal-turn, here, ahead and right. When the forward component grows faster than the side component, it leaves its tolerance first. We repeated it at three scales. The [current helper](../../skills/realism-lab/scripts/bearing.mjs) gives the position its own disk and alignment its own angle. That path now yields left, here and right. Another useful test touches the disk at only one point.

**A list of answers can pass while its examples fail.** For 4,096 constructed views, probe 151 distances each. All 618,496 sampled decisions appeared somewhere in their own ray's list. The [earlier helper](edges.mjs) kept the first sample for each answer, often a boundary. Of 7,206 examples, 572 failed when we reconstructed the world position with the original sine and cosine. Renormalizing the ray first left 474. Different arithmetic paths can fall on different sides of a cut.

The new version classifies the actual world point and prefers the middle of a wider interval. Keep singleton boundaries too. The same [Node replay](replay.mjs) found zero disagreements through both reconstruction paths and by rereading the supplied targets. Counts near a boundary may vary with the math library. This test cannot certify all continuous intervals. Check large world coordinates and narrow alignment tolerances at the precision your game uses.

## Try the pair

[Play Twin Lights](https://dlcksghl159.github.io/realism-lab/bearings/) · [Source](../../web/twins/) · [Portable HTML](../../skills/realism-lab/scripts/twins.html)

Start with the boat. At 2 m choose right. Change the range to 8 m. The same sky, water and edge arrow now call for a left turn. Try 5 m without turning. Ask the camera instead. **Show buoy** points the camera at the light while the boat continues to face forward. The gold dashed line marks the boat's centerline. The pale wedge covers the camera's field of view.

In **Change the setup**, move the camera to the mast, pan past the buoy or predict a quarter second ahead. The gold ring marks the future position when the buoy moves. Only one buoy exists in each scene. Three small circles show possible ranges. Its horizontal position in the camera uses a 60° perspective. The painted background scrolls in proportion to yaw and the height of the buoy is illustrative. Neither the waves nor the chart model the response of a real boat.

For the 61 slider settings, three camera headings, two mounts, two controls and three velocities, [a second lateral test](bridge.mjs) agrees on all **2,196** commands. It uses a scaled integer basis for two of the three headings. The animation between settings has no scored commands of its own. [Browser checks](../../tests/twins.mjs) compare the camera canvas, pointer angle and new heading separately. In particular at 2 and 8 m the off-screen views should be identical, even though the chart is deliberately giving you extra information.

## Reproduce

Run Python 3.10+ and Node 22 from the project root. No packages are needed.

```sh
python -B -S studies/bearings/check.py
node studies/bearings/test.mjs
node studies/bearings/replay.mjs
node studies/bearings/bridge.mjs
```

For the browser checks, install the repository dev dependencies and serve `docs` on port 4178 or set `LAB_URL` to the site root with a trailing slash. Run `npm run test:twins`. The [type audit](../../tools/twin_type.py) uses the same font inputs as Reedlight.

The helper handles a horizontal plane and optional constant target velocity for a stationary observer. A yaw button, a screen-space drag and a free spherical turn have different costs and axes. A map may need to communicate location, ordering or distance. Count the final task as well as the first action. Our measurements describe constructed steering inputs and numerical checks. No people played these trials.
