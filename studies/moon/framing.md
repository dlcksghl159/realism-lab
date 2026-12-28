# Room for the next turn

| [![A beetle behind a brass owl. The head cuts into the shell.](../../docs/media/moon/frame-blocked45.webp)](../../docs/media/moon/frame-blocked45.webp) | [![The same player and sentry at a higher camera angle with the case now visible.](../../docs/media/moon/frame-clear62.webp)](../../docs/media/moon/frame-clear62.webp) |
| --- | --- |
| **45° down** · The center passes a sight check. | **62° down** · The body markers clear the owl as well. |

The question that changed the camera was **what can you see before the next turn?** Following the player’s center gave excellent center scores, including in the shots where the owl covered the player.

[Plan](framing-plan.md) · [Raw projections and bit masks](framing-runs.json.gz) · [Counts and worst examples](framing.json) · [Try it on your camera](../../skills/realism-lab/references/camera.md#top-down-and-touch)

## Measure the space in front

Keep the same vertical 37° field of view and the same camera target. Increase distance only if necessary to show 24 cm across the center plane. Project a 6 × 6.4 × 2.5 cm body box and a ground point 8.4 cm ahead, the distance the beetle can travel in 0.7 seconds at full speed. Here is the same westbound input at tick 285.

<p align="center">
  <img src="../../docs/media/moon/frame-short.webp" width="32%" alt="Fixed vertical span. The goal is cut off and only a sliver of the approaching beam is visible.">
  <img src="../../docs/media/moon/frame-tall.webp" width="32%" alt="Minimum horizontal span. Both the crescent and the owl fit in the same portrait view.">
</p>

At 390 × 844, the minimum projected box width fell from **203 to 101 px** at 62°. This costs surface detail. The wider portrait view gave the same world-space preview as the three landscape layouts on this test.

| Screen | Preview outside inset at 27 cm vertical | With a minimum width | Body box outside reserved area |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 0 | 0 | 0 |
| 1024 × 768 | 0 | 0 | 0 |
| 844 × 390 | 0 | 0 | 0 |
| 390 × 844 | 7,592 | 0 | 0 |

Each camera saw the same 3,274 valid locations and eight headings per location. Of the 26,192 cases, 14,818 could travel the full 8.4 cm without clipping a wall or the edge. Only those counted toward the preview. Both downward angles produced the same table. Headings repeat their projection at different world points. The level determines which ones have a clear exit. The [capture](framing.mjs) also projects every corner and preview with Three.js and checks the standalone formula.

## Measure what's in the way

We traced to nine points across the shell against 225,964 triangles from the decoded board. The two owls face the same compass direction in each of four placements. Reverse headings have the same marker positions. This leaves 52,384 placements per eye configuration, each with nine tests. The three landscape aspect ratios share eye positions because the horizontal limit never binds there.

| Center span | Downward tilt | Any marker hidden | Center hidden | Most hidden in one placement |
| --- | ---: | ---: | ---: | ---: |
| 27 cm high | 45° | 96 | 0 | 3 |
| 27 cm high | 62° | 0 | 0 | 0 |
| 24 cm wide in portrait | 45° | 100 | 0 | 3 |
| 24 cm wide in portrait | 62° | 0 | 0 | 0 |

The worst desktop example is at (17, −12) with the owl facing east. Bits 6, 7 and 8 in the mask belong to the same row of markers. **Checking only the center would miss every failure.** We chose 62° and a minimum width of 24 cm. This decision applies to a centered tabletop with these controls and camera axes.

The proxy cannot stand in for an entire character. Feet and the open covers can leave the box. These are reserved UI regions and stationary samples. The comparison excludes actual thumbs, response time, sign legibility, transitions and off-center framing. Test those in play. For related approaches to where the player looks, see [Itay Keren’s camera survey](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers) and [Unity’s Position Composer](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html).

## Reproduce

Run `python -S studies/moon/framing_score.py --stage` for the archived run. This verifies the shipped geometry digest and recomputes clearance with a separate piecewise distance minimizer. `node tests/framing.mjs` checks the portable camera code.

For recapture use the pinned JavaScript packages and Python 3.10 with NumPy 1.26.4 and embreex 4.4.0.post1. `node studies/moon/framing.mjs` decodes the tabletop and prepares projections. `python studies/moon/framing.py` checks the observations including each obstructed bit. The active renderer can differ at a subpixel edge. This probe uses double-precision screen calculations and single-precision triangle queries.
