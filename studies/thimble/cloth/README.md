# What fits in 48 pixels?

Thimble is a tailor’s apprentice small enough to run across a desk. For the close view we gave him a real tangle of digital wool. For a tiny drawing we tried to get some of its color back with three gains and three offsets.

That worked on **every held running pose** by average color error. Then we looked at his glass eye. The cheap match made 37 of its 47 pixels worse. And every pixel that touched a coat button was missing from our first test.

![Two close views of Thimble’s cheek, then the same 48 pixel running sprite enlarged with plain shading, a tint, a tint on the felt pieces and extra fibers.](felt.webp)

**Try it on one character.** Mark a piece you want to change, one you want to protect and a small part that straddles the silhouette. Look for the last one in your error image. If it is missing, restore it to the comparison before tuning the effect. Keep the full treatment for a close shot. For a small sprite, first try an adjustment on the intended material and compare it on a different stride.

## What the average hides

[The first plan](../plan.md) separated the interior from the silhouette. It also asked us to repeat the render. With those results in hand, we added the tint, locked the comparison area across sizes and went looking for the parts that got worse. These last tests are exploratory.

We used one color line per channel. We fit it on the even poses of the side run using render seed 13. We applied the same lines to the odd poses with seed 307. All 12 poses improved when scored over the opaque interior. Root mean square RGB error dropped from 12.64 to 7.41 in 8-bit display values. Of 2,683 tested pixel locations, **700 got worse**.

Instead of drawing boundaries by eye we cast rays through the original model, without the extra fibers. The eye includes the dark rim. At 48 pixels each output pixel gets 64 rays. Require at least 32 on the eye and 47 pixels qualify across the 12 poses. Just 15 were entirely eye. All 15 lost ground with the tint. Count **any** pixel that touches the eye and the total error actually improves. Mixed edges pull the answer the other way.

![A pixel map with the glass eye, the core, the edge band and the row of coat buttons. All 57 pixels touching buttons fall outside the core. The material mask cuts eye regressions from 37 to 3 and button regressions from 40 to 7.](buttons.webp)

Here is a second pass. Apply the same tint in proportion to the visible share of the pieces that grow wool. Keep the background contribution. This time we include the silhouette. Lower error means a closer match to the full render.

| Part | 48 px plain | Tint all | Tint cloth | 96 px plain | Tint all | Tint cloth |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Entire sprite | 11.20 | 9.18 | 8.54 | 13.30 | 11.16 | 10.70 |
| Glass eye | 4.07 | 5.88 | 3.10 | 5.33 | 5.41 | 4.35 |
| Coat buttons | 3.93 | 3.45 | 2.93 | 4.73 | 5.17 | 4.22 |
| Brass cap | 2.33 | 9.27 | 2.11 | 3.25 | 9.31 | 3.26 |
| Boots | 0.81 | 6.18 | 0.80 | 1.19 | 5.54 | 1.22 |

At 96 pixels the cap and boots still lose a little against plain shading. A mask cannot put a strand outside the silhouette or cast its shadow. A dark glass eye surrounded by bright wool also shares pixels with it. For this project we can afford to render the fibers once and put those drawings in the game.

The buttons are a stress test for **coverage**. No pixel at 48 had even half its samples on a button, so we included any touched pixel. Eye, boot and cap use at least half. Groups can overlap. [All four coverage rules](regions.tsv) · [Color fits](tint.tsv) · [Other views and poses](held.tsv)

## Did we keep the fibers or just a change in color?

Hold the same part of the toy across five image sizes. On each of 24 side poses we looked at two differences. The first is color. The second is local contrast, a pixel minus the mean of its four neighbors. We count changes of eight code values or more on the same channel, in the same direction at both render seeds.

| Frame width | Pixels inside the fixed area | Color changed | Local contrast changed | Contrast across individual poses |
| ---: | ---: | ---: | ---: | ---: |
| 768 | 1,299,968 | 63.18% | 12.00% | 10.90–12.82% |
| 384 | 324,992 | 64.95% | 18.59% | 17.01–19.94% |
| 192 | 81,248 | 67.39% | 17.59% | 15.46–19.42% |
| 96 | 20,312 | 68.67% | 13.46% | 11.15–16.27% |
| 48 | 5,078 | 69.97% | 8.68% | 5.21–11.59% |

At 48, **3,553** samples changed color by that much. Only **441** changed local contrast that much. Raise the threshold to 16 and the second count falls to ten. Lower it to four and it rises to 1,998. These are comparison settings. None is a threshold for human vision.

The curve bends back at large sizes. The neighbors are closer on the toy at higher resolution, and the larger images also retain more sampling noise. On the 768 grid, changing the render seed alone could change local contrast by eight at 13.21% of the same positions in one or both treatments. The 48 grid had none. The measurement mixes texture, shadows, light, framing, reconstruction and any differences left by the denoiser.

## The moving edge

At 48, extra fibers consistently brought **279** samples across half opacity over a stride. Three changed sides between seeds. Advancing just one pose changed the inside/outside label **1,136** times across the same stride, including the wrap. This last comparison is at a fixed screen address with the toy running in place. It measures intended motion too.

Keep the straight view and change the matte. In the edge band, 33.06% met the color test on dark slate and 37.35% on pale paper. Turn the camera 52° and the eight other poses give 41.12% on slate. The latter set mixes idle and running poses. In the eye close-up at 768 the response is different again. Check a moving cut between sizes before deciding where to drop detail.

[Method, timings and reproduction](method.md) · [Body and edge measurements](color.tsv) · [Fixed area](fixed.tsv) · [Opacity](outline.tsv) · [Recompute with Python](check.py)
