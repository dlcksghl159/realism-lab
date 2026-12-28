# Where can the waypoint go?

[Step through the jump](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Play the course](https://dlcksghl159.github.io/realism-lab/route/) · [Layout recipe](../../skills/realism-lab/references/hud.md) · [Protocol](marker-plan.md)

The arrow’s bounding box reaches the courier’s projected bounds one frame before the text plate. At that instant the arrow has two faint samples over the parcel. Neither reaches half intensity. [Inspect the silhouettes](arrow.md) before treating a box overlap as a visible obstruction. Moving the label away from the cargo creates a second problem. The marker might slip under a thumb, cover the timer or suddenly switch sides.

## Reserve space before moving a label

1. Project the current target. Keep a stable task name elsewhere in the HUD. The projected location is the preferred point.
2. Reserve the player, cargo, controls, timer, prompts and current notices. Include the entire rotating arrow. The [game](../../web/route/marker.js) projects mesh bounds for speed. When carried, the parcel and body share one envelope. Before pickup they occupy separate regions. Joining them early would reserve the space between the courier and an uncollected parcel.
3. Restrict placement to the screen and to a neighbourhood around both the desired point and the previous position. The [solver](../../skills/realism-lab/scripts/marker.mjs) minimises squared distance to the preferred point plus a weighted movement penalty. A later smoothing pass could move the answer back inside a forbidden region.
4. When the target is in front, aim the arrow again from its new location. If there is no acceptable position, hide it and keep the task visible. Reset history on a new target or viewport. Log gaps and the size of the next move.

[View management](https://blainebell.org/bell05_bookchapter.pdf) and [temporally stable boundary labels](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-bobak-cag-tsbl-paper.pdf) motivated the questions. We chose the footprint, objective and cutoffs for this game. The single-label search was also checked against 5,000,849 candidate centres across [20,000 small deterministic cases](../../tests/marker.mjs).

## What changed on a moving screen?

Three drivers completed the jump, bridge and recovery paths. We measured one normal gaze and two scripted turns, six screen sizes, 30 presentations per second and a 120 Hz game clock. The [browser harness](wayfinding.js) advances the real game with its DOM, fonts, transforms and projection. It skips the final shading. A separate pass projects actual transformed mesh vertices for the player bounds. Each frame counts once per metric even if several controls overlap.

The bounds include empty corners of the projected rectangle and can include a player hidden by scenery. A positive intersection on both axes counts, including the rotated arrow. Exclude frames when the game itself suppresses the guide for loading, proximity, reset or completion. Keep failures to find a free slot in the denominator.

| Run | Eligible | Player overlaps | Other HUD overlaps | New guide hidden | Visible | Large steps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Development](markers-pilot.json.gz), 18 runs | 4,188 | 367 → 0 | 309 → 0 | 75 | 98.21% | 0 → 0 |
| [Locked trial](markers.json.gz), 54 runs | 12,564 | 1,920 → 0 | 1,389 → 0 | 294 | 97.66% | 49 → 0 |
| [Same trial after compact UI fixes](markers-release.json.gz) | 12,564 | 1,920 → 0 | 1,450 → 0 | 300 | 97.61% | 49 → 0 |

In the [frozen trial](marker-lock.json) no new guide crossed the viewport or a control. All sizes exceeded the planned 90% coverage floor. On consecutive visible frames with the same target, p95 movement fell from 10.93% to 9.48% of the shorter screen dimension. A large step exceeds 25%. The maximum fell from 85.60% to 20.99%. Median offset from the old position was 17.03 CSS px, p95 was 96 px and the maximum was 352.44 px.

**After a gap** the same target reappeared 77 times, 52 more than a quarter of the short side from its previous position. The longest gap lasted 30 frames, a full second. Those movements are excluded from the consecutive-frame statistic. The revised compact layout changed six more frames. That last row reuses the camera paths and is a regression check.

### Release layout

| CSS size | Input | Earlier player overlaps | Earlier HUD overlaps | Hidden / 2,094 | Visible |
| --- | --- | ---: | ---: | ---: | ---: |
| 320 × 568 | Touch | 747 | 248 | 101 | 95.18% |
| 393 × 852 | Touch | 402 | 108 | 126 | 93.98% |
| 700 × 350 | Touch | 248 | 573 | 19 | 99.09% |
| 906 × 412 | Touch | 209 | 397 | 17 | 99.19% |
| 1248 × 702 | Keyboard | 185 | 78 | 23 | 98.90% |
| 1706 × 960 | Keyboard | 129 | 46 | 14 | 99.33% |

The release hid one of 4,188 eligible ordinary frames, 109 during the sweep and 190 when looking back. It had 97 gaps, 83 returns to the same target and 56 large returns. The worst came during the 393 × 852 bridge sweep, across 30 hidden frames. The marker moved a little over the full short dimension. A person has to find it again. Test time to reacquire, next turn, missed exits, thumb occlusion and comprehension with players.

## The rest of the HUD

We also tested [fixed layouts](arrange.mjs) independently of the moving guide. Pair ten task states with keyboard, gamepad and touch, then repeat with a comparison notice. On the first 45 viewport sizes, 54 of 2,700 cases had collisions, especially the timer meeting the objective. The [small-screen rules](../../web/route/compact.css) moved the timer and reserved more room for controls. On another 248 sizes, 338 of 14,880 cases had faults under the original styles. Neither set had a measured collision after the change. [Layout records](layout.json.gz) use CSS pixels and English text. Check localisation, custom text size, physical devices and safe insets separately.

## Can the words survive the light?

| Text over the scene | Game treatment |
| --- | --- |
| ![Title and directions cross bright concrete and skylights.](../../docs/media/route/bare.webp) | ![The same pose with a dark curtain behind the title and controls.](../../docs/media/route/backed.webp) |

A dark background in one screenshot can be a skylight in another. [The capture script](chrome.mjs) froze five moments at eleven sizes. Remove the title curtain and the backgrounds and borders of selected HUD elements together, then compare against the game at the same pose. For each treatment render transparent, black and white text fills with shadows off to isolate the letter shapes and the pixels behind them. Score the intended foreground colour against the underlying sRGB sample at each included position. Flag a label if even one sample misses the target.

We used 4.5 to 1 below 24 CSS px and 3 to 1 at or above it regardless of weight. [WCAG contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [Xbox text display guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101) inform the screen. This diagnostic does not establish compliance, recognition during motion, or readability at a given viewing distance.

| View | Label instances | Flagged without backing | Flagged in game |
| --- | ---: | ---: | ---: |
| Title | 157 | 110 | 0 |
| Drive | 133 | 65 | 0 |
| Load | 127 | 71 | 0 |
| Lift | 122 | 53 | 0 |
| Gate | 122 | 43 | 0 |

Across 55 frames we measured 661 label instances. At roughly 25% glyph coverage the two treatments used 552,842 and 568,032 samples. Flags fell from 342 to zero. At 50% and 75% the original flagged 338 and 335 respectively. Applying exactly the game mask to both backgrounds gave 343 versus zero. [The compressed sample file](contrast.json.gz) includes masks, both backgrounds, intended colours and thresholds. A passing colour ratio can still belong to small, ambiguous or short-lived text.

## Reproduce

```sh
node tests/marker.mjs
python -S studies/route/layout.py
python -S studies/route/marker_scores.py --details
python -S studies/route/contrast.py
```

After [browser setup](README.md), run `python -S studies/route/layout.py --acquire`. It starts its own loopback server, swaps in the earlier stylesheet for the frozen comparison and also checks the release layout. For the pixel test serve `docs` on port 4178, install NumPy and Pillow, then run `python studies/route/contrast.py --capture`. Both write to `.local/route`. Font rasterisation, browser versions, graphics hardware and antialiasing can change coverage. See [the component timings](lighting.md#cost-on-one-desktop) for camera, interface and scene costs.
