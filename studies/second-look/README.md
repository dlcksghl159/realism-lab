# Ask for the next frame

Two builds draw the same violet ring four ticks before touchdown. **Every pixel matches.** Both flights still award the delivery at the right time. Which change should we make?

![Six matching crops of the same delivery. The working game at left has warm lights without a ring. Across the top, both faults show the same violet ring. One tick later the middle ring has expanded and the one on the right still hugs the rim.](rings.webp)

The middle build starts the **stamp clock** too soon. In the last build the clock is correct, but the drawing routine paints the first pose while it waits. At tick 69 the ring has grown in just one build. In Chromium, the difference between these two complete 1200 × 720 pictures goes from zero to **33,676 pixels in one tick**. At both times, both builds would simply report a failure against a working image.

[How we chose the moments](plan.md) · [Play the projects locally](../lookalikes/) · [Every selection](choices.tsv) · [Use the test in your own game](../../skills/realism-lab/references/scouting.md#which-picture-would-change-your-mind)

## If a tester can send one more picture

We picked one plausible report and seven other moments in each of [six small games](../lookalikes/). We had already read the code and test cases. We know the two faults and give the analyst access to matching working pictures. The question is what is left to observe under those conditions. We did not ask people to diagnose a fault from an unfamiliar image.

| Report | What survived in that one picture | Where to look |
| --- | --- | --- |
| [A · Flying koi](../lookalikes/A/request.md) after 30 ticks left | Even two valid drawings of the glass differ | Check the **side** of the glint. Also check its shape. |
| [B · Crossing planes](../lookalikes/B/request.md) at 400 | Both bad medals have the same wrong owner | Go back to 233, just after the crossing. Keep 400. Only one broken medal has moved at 233. |
| [C · Swimming ray](../lookalikes/C/request.md) at 215 | A grooved bed and a frozen shadow differ | Look behind the ray. A failure flag alone loses which mark stayed. |
| [D · Copper probes](../lookalikes/D/request.md) at contact | Every indicator agrees | Open the tips by 0.01 mm at Shelf, then try a 0.05 mm gap at Trench. Only one fault lights green in the second test. |
| [E · Landing stamp](../lookalikes/E/request.md) at 68 | Same early ring | Look at 69. The working flight has no ring until 72. |
| [F · Launch](../lookalikes/F/request.md) at 190 | Both bows are wrong in different ways | Compare the hull with the lens. A shot before the cut also separates the two flags. |

The nominated images exposed both faults in four games and separated them from each other in two. One game showed legitimate artistic variation beyond our threshold. It gets its own test below. A carefully chosen single picture was enough to separate both faults and the working versions in **C, E and F**.

## Count the smallest requests

We tested **all 256 subsets per game**. A sample is eligible only if a second valid implementation passes the image comparison against the original. A fault counts as detected at that sample when both valid images differ from it. Then we ask two ways to identify which fault we have.

- **Flags** keep only detected or undetected per sample. Each defect needs a distinct pattern with at least one detection.
- **Pictures** retain a direct comparison between the two defects as well. Each required pair must differ in the measured image. We do not claim a person would notice it.

Here is the first shortest request for each job. Values are **game ticks** except D, which gives hundredths of a millimeter. A dash means no eligible set. All choices use the primary cutoff. The nominated picture can be included or left out.

| Game | Detect both | Identify by flags | Identify by pictures | Equally short picture sets |
| --- | ---: | ---: | ---: | ---: |
| A | — | — | — | 0 |
| B | 353 | 233, 353 | 233, 353 | 6 |
| C | 103 | 102, 103 | 103 | 6 |
| D | Shelf 1 | Shelf 1, Trench 5 | Shelf 1, Trench 5 | 8 |
| E | 68 | 63, 68 | 69 | 2 |
| F | 120 | 50, 120 | 120 | 6 |

**A missed tick can erase the diagnosis.** In C only the unwanted bed appears on tick 102. The stale shadow is still under the real one. By 103 both faults are exposed. Flags from 102 and 103 distinguish them. Shift to 103 and 104 and the two flag histories match. The images still distinguish two different marks. All five available picture choices still worked at the neighboring opportunity. The first flag choice moved successfully in the other four games.

**Synchronize before subtracting.** Even the working game differed from itself on all 40 one-tick shifts at the primary threshold. At D the eight changes of mechanical position also changed the picture. These are different tests. At the same tick the two working builds agreed on all eight samples in five games.

## Correct art can defeat this measurement

In A the artist can use an arc or a shaped path for the reflection. Those changes move **27 to 33 blocks** in the eight Chromium views. All eight are ineligible at our cutoff of 16. At 64, two moments suffice to identify the defects. Raising the cutoff hides smaller differences elsewhere. In C, three of the eight neighboring pairs cease to count as different. [Compare all cutoffs](cards.tsv).

After seeing that result we tried a [direction check](bearing.mjs) inspired by the [window detector](../lookalikes/A/judge.mjs). In each sky we counted bright pixels to the left and right of the center inside the glass. Both valid drawings and a shifted dot faced the light on all 16 samples. The reflected-hull fault got two right, the nearest-lantern fault ten. A drawing with the dot merged into the crescent **also got all 16 right**. The existing judge checks that the marks remain separate. Keep both questions when both properties matter. [Recorded samples](bearing.tsv) · [Earlier challenges](../lookalikes/challenges.tsv)

## What was measured

The [plan](plan.md) names the sources, moments, filters, tie rule and limits. We compared synchronized canvas images within each browser. For the primary test, at least 16 disjoint 4 × 4 blocks must change by 12 or more in a mean RGB channel. Partial edge blocks use their actual size. We also used 64 blocks and a single changed native pixel. The cutoffs are engineering choices with no human calibration.

The harness loads a fresh document per build and loads four more in reverse order. All 1,152 repeat comparisons within the original loads were pixel-identical. The full second run changed two numeric rows in Firefox and no decisions. The records from [Chromium](chromium.tsv), [Firefox](firefox.tsv) and [WebKit](webkit.tsv) agree on the choices under all three rules. Their pixel counts can differ. At 69 the stamp pair differed by 33,500 pixels in Firefox and 33,792 in WebKit. Our browser builds were Chromium 145.0.7632.6, Firefox 146.0.1 and WebKit 26.0 on Windows 11.

This is a closed comparison. Another implementation could look like any of these faults for eight samples. A timeline with an unknown input history or camera needs new controls. CSS, composited overlays, audio and the time the screen presented the canvas are outside these captures. The experiment supplements the [separate repair comparison](../lookalikes/). It does not score any assistant.

## Reproduce

Run at the repository root. The recorded tables require only Python 3.10 or newer. The second calculation uses Node 22.17.0. Browser measurements use the pinned Playwright dependency and its browser builds. Set `LAB_ENGINE` to `firefox` or `webkit` for the other measurements. Chromium is the default.

```sh
python -S studies/second-look/choices.py
node studies/second-look/verify.mjs
node tests/moments.mjs
node studies/second-look/capture.mjs
node studies/second-look/bearing.mjs
```

[Probes](probes.mjs) are public game commands. [Capture](capture.mjs) compares two image buffers in memory and keeps counts. `C` and `A` are the control and alternative, `X` and `Y` are faults 1 and 2. `phase` 1 shifts by one tick, or one more open detent in D. `slot` counts from 1 in the order in the plan. Each character in `best` and `best_next` is a slot. `ties` includes the chosen set. `same_next` asks whether the selected slots still solve the task after shifting. `cutoff` zero is the exact test. [Unstable decisions](unstable.tsv) would exclude the family under that rule. None occurred here.

[Python](choices.py) tries all subsets and compares the tables. [JavaScript](verify.mjs) uses a second procedure, counting minimum sets by the pairs already distinguished. It reproduces all 162 rows including alternatives tied in length. To regenerate the [illustrative crop sheet](figure.mjs) run `node studies/second-look/figure.mjs`. The compressed sheet is for viewing. All comparisons used the original buffers.
