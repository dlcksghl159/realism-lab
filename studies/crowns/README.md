# Copper Pass

**Shape the cheap crown from several heights.** On this rail, spreading the switches out helped the row but made the worst single tree jump farther. A fitted mesh with alternating shoulder heights and a short vertex transition kept the largest extra step below half a pixel on four stands.

[Ride the comparison](https://dlcksghl159.github.io/realism-lab/crowns/) · [Open locally](index.html) · [Download the results](summary.tsv)

![A low sun over a railway through twelve faceted copper and amber trees. A timber fence leads toward distant blue mountains.](pass.webp)

Choose **Mark the tree**, then press **+1**. In one thirtieth of a second the red crown goes from 37.24 to 40.26 px under the instant switch. Only 0.62 px of that growth belongs to the approach. The repaired tree grows from 40.54 to 41.16 px. It starts slightly too wide.

![Two successive crops at 52.8 and 52 metres. The abrupt change in the upper pair adds 13.81 pixels across the front row. Below it the change adds 0.09 pixels.](switch.webp)

The numbers under these enlarged crops sum the absolute extra change on **all four** front trees, including the ones outside the crop. Use **First switch** to retry, **Retreat** to approach the boundary from the other side and the slider’s arrow keys to inspect the [width trace](trace.tsv).

## A width test nearly let the wrong mesh through

A [German train simulator player](https://rail-sim.de/forum/thread/39392-b%C3%A4ume-ploppen-auf-bzw-ver%C3%A4ndern-sich/?postID=800436) described changing vegetation and distinguished it from late shadows. [F11](../first-route/questions.tsv) turns this into a row-by-row challenge. A [flight simulator report](https://forums.flightsimulator.com/t/su3-beta-1-5-1-generated-trees-change-size-and-form/722025) describes the opposite sign, trees shrinking on approach. We built both cases with original geometry. The causes in the games remain open.

On stand 47, pushing the switch from 52 to 62 m still left a 13.53 px row step and exceeded the triangle budget. Offsetting thresholds brought that down to 6.58 px but raised the worst individual step from 6.14 to 6.58 px. Holding the detailed tier for 2 m on exit stopped six repeated switches during a wobble. It left the first jump intact.

**Every original candidate failed at least one [planned limit](plan.md).** Fitting horizontal extents and moving the finer vertices over 10 m passed both width checks. Mean stand mismatch still rose from 8.27% to 8.44%. The cheap peaks cut away too much foliage.

![The first two crowns have the same widths. Blue shows missing coverage at the pointed tops of the first pair. Alternating upper and lower vertices fill most of those gaps. Orange shows new excess.](gaps.webp)

The [follow-up](follow-up.md) kept the same x and z coordinates. In each clump, move three of the six middle points up and three down, alternating around the trunk. Leave both tips fixed. The entire width trace stays identical in this level view. Mean mismatch falls to **3.64%**.

## Two fresh stands

Each cell compares instant switching with the follow-up. Widths give worst steps at 3 and 24 m/s, both directions and two sampling phases. Coverage uses the visible union of the crowns on the regular 24 m/s ride. Lower is better.

| Stand | One tree, px | One row, px | Mean mismatch | Peak change error |
| --- | ---: | ---: | ---: | ---: |
| 319 · narrow | 6.56 → 0.44 | 16.44 → 1.37 | 7.44 → 3.47% | 15.67 → 6.99% |
| 802 · wide | 8.12 → 0.37 | 30.72 → 1.08 | 4.35 → 3.61% | 9.77 → 6.52% |

The simpler width fit also passed on 319. It failed on 802. The follow-up used at most **63.75%** of all-fine crown triangles averaged over a leg, up from 60.66%. Both reached all 2,880 triangles near the grove. A 400 ms gap broke the 1 px limit on every stand. These are projected samples on a constructed ride. Player response, lighting changes and device frame times need separate checks.

## Replay

From the repository root, the read-only replay needs Python 3.10+ and its standard library.

```sh
python -B -S studies/crowns/check.py
```

[Method, cost and controls](method.md) · [What each source changed](sources.md) · [Paired legs](rides.tsv) · [Different switching distance](radial.tsv) · [Sampling checks](sampling.tsv)

Original software under [MIT](../../LICENSE). Original study and artwork under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
