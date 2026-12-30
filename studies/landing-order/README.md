# The boots should cover the stone. The rail should cover the coat.

Stop a courier on the upper landing and try both draw orders. Painting the landing last hides **all 54 visible shoe pixels**. Painting the courier last restores the boots and brings **109 pixels** through the handrail.

![Original isometric harbour with six steps. Three enlarged crops show the landing covering both boots, the courier breaking the rail, and the courier correctly drawn between the stone and the rail.](landing.svg)

**Try this on a troublesome tile.** Freeze one frame. Mark a shoe pixel that should show over the stone and a coat pixel that should disappear under the rail. Toggle the actor from behind the suspect layer to in front of it. If each order fixes one mark and breaks the other, no adjustment to a single sort key can satisfy both. Separate the near rail or give it a mask. Keep the foot position unchanged.

## Find where the layer must split

We checked 17 positions on each of three paths across the upper landing. Among those 51 poses, **41 needed both orders at once**. Even a sorter allowed to pick the better whole-layer order anew at every pose left 4,306 wrong pixel samples.

| Order | Poses with errors | Hidden by mistake | Shown by mistake |
| --- | ---: | ---: | ---: |
| Compare foot Y with deck center Y | 43 | 5,127 | 2,812 |
| Best constant offset on this path, +24 px | 41 | 0 | 4,358 |
| Better whole-layer order at each pose | 41 | 185 | 4,121 |
| Stone, courier, front rail | 0 | 0 | 0 |

The last row works because the front rail stays between the camera and the courier throughout this walk. We then added a low curb **behind** the courier. Moving every prop above the actor now hid 4,805 pixels across 31 poses. Putting the curb with the stone restored the intended cover. A character who can walk around the rail needs a fresh check from the other side.

## Catch a climb that starts too soon

The [invented test question D01](../doors/probes.tsv) also described climbing while brushing past the steps. Test the entrance separately.

1. Mark the actual gap between the posts. Inset each end by the footprint’s half-width. Check the support under the player so a crossing on another floor cannot start a climb.
2. Mark the **previous and next foot positions** in the floor plan. On a move into the stair, intersect the segment with the opening. Check the available width there. A fast step can skip a thin trigger strip.
3. Walk beside the entrance, approach diagonally and back out halfway up. Try the same from the top. Preserve the part of a long move left over after crossing. Split a reversal inside one update into two segments.
4. Decide how much steering the player keeps. On this assisted stair, movement along the stair can reverse immediately. The guide holds the lateral position at entry. In **54 of 384** intended entries, continuing the input freely would already have moved the footprint outside the width by the end of that update.

The desired approach angle belongs to the game. Widening it accepted 96 extra crossings. They were mistakes under a walk-past instruction and successes under a turn-in instruction. We scripted both interpretations. Only a player can say which behavior they expected.

## Try the test

Run from the repository root with Python 3.10 or later. The read-only check verifies the approach tables, 12 trips, both deck layouts and the drawing. The experiment uses original art and synthetic routes. It does not test an engine build, performance or player preference.

```sh
python -B -S studies/landing-order/check.py
```

[Geometry and results](method.md) · [Test plan](plan.md) · [Movement](walk.py) · [Visibility](order.py) · [Sprite](courier.py) · [Drawing](figure.py) · [Verification](check.py)

### What prompted the test

[Studio Carmim’s stair devlog](https://studio-carmim.itch.io/ardent-flame-lucia-and-the-accursed-mist/devlog/1644157/isometric-height-maps-and-auto-climbing-stairs) describes a stair trigger that caught passing characters and a narrow sorting range for the feet. [Mazebert’s development account](https://mazebert.com/forum/news/isometric-depth-sorting--id775/) examines drawing dependencies when sprites move between tiles. The [Japanese Unity 2022.3 manual](https://docs.unity3d.com/ja/2022.3/Manual/Tilemap-Isometric-RenderModes.html) shows how batching tiles can prevent a character from drawing between them. Check the actual renderer, layer grouping and cost before changing batching across an entire map.

Original illustration, sprite, experiment and writing by Realism Lab contributors. [MIT code](../../LICENSE) and [CC BY 4.0 study material](../../ATTRIBUTION.md). Linked accounts remain with their authors.
