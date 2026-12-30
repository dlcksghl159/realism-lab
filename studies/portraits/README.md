# A Fleck of Gold

**Use three close skin landmarks for a broad smile. Draw the spot yourself where a dimple crosses it.** In this shot the same three landmarks and the same independent check point admit two different answers. The difference is big enough to change the decision on a 384 × 352 portrait.

[Play the turn](https://dlcksghl159.github.io/realism-lab/portraits/) · [Open locally](index.html) · [First plan](plan.md) · [Second pass](follow-up.md) · [Method and limits](method.md)

![Mara, an adult harbor pilot in a dark blue coat and a red headband, turns with a smile. A gold spot catches the light on her cheek.](pilot.webp)

Mara turns toward a light over the harbor. Choose **Smile** and **Three pins**. Switch on **Dimple**. The original spot moves, the predicted spot stays put and the check still reports **1.06 px**. Turn on **Show guides** to see how the crease fits between the pins. Turn the guides off to compare the paint alone.

![Two pairs of cheek close-ups at drawing 20. With the same 1.06 px check error, the paint misses by 1.28 px on the broad cheek and by 3.16 px on the dimple.](dimple.webp)

## How far can three pins carry the spot?

An [interview with puppet supervisor Andy Gent](https://www.gizmodo.jp/article/inugashima-puppet-leader-andy-gent-interview/) describes checking the paint on replacement faces together. We built 43 drawings from an original moving head. The spot has an exact address on the cheek. For each proposed placement we measured the distance to that address and the largest extra movement between consecutive drawings. We allowed 1.5 px of displacement and 1 px of extra movement. These are budgets for this art.

| Placement on the broad cheek | Worst displacement | Worst extra movement |
| --- | ---: | ---: |
| Original surface | 0 px | 0 px |
| Fixed screen offset from the head | 45.08 px | 9.46 px |
| Exact head turn with a rigid spot | 7.11 px | 2.34 px |
| Straight lines between five correct placements | 22.49 px | 8.68 px |
| Three points on the skin | 1.90 px | 0.51 px |
| One of those points follows a crease | 3.34 px | 1.42 px |
| Three points at half the distance, added later | **0.50 px** | **0.14 px** |

In the [first attempt](marks.tsv), only direct placement met both limits. Even the three correct pins missed on the puff. The five-key version also cut across a quick dip before the turn. That result depends on our choice of keys.

**Move the pins in.** For the [second pass](inset.tsv), we halved their distance from the resting spot without changing the limits. On the broad cheek this still passed after rounding pin positions to whole pixels at four grid offsets. Worst displacement was 0.78 px. Reverse the turn, bringing that cheek nearer, and the original wider triangle also passes at 1.15 px before rounding. Check the intended side. [Rounding trials](rounding.tsv) · [Reversed turn](transfer.tsv)

**Know where the evidence ends.** On the dimple, the closer pins missed by 2.48 px while the independent check missed by just 0.04 px. The closer triangle actually puts that check outside its edges. A local fold can move the paint without moving anything sampled around it. Here the dent was deliberately designed to do that. It is a counterexample to using one passing witness as a guarantee. It gives no frequency estimate. Keep the artist’s direct placement there or obtain another observation inside the fold.

## The eye corners can agree too

[Game modeler Junya C. Motomura](https://www.slideshare.net/slideshow/guilty-gear-xrdtips-124324946/124324946) discusses shaping the outer eye corner in depth. Our two openings match at both corners. At a 38° turn they give exactly the same right-to-left width ratio, **0.571** to three decimals. The white area and the visible part of the iris still change. Select **Chin up** and **Up 6°**, then alternate the eye close-ups. Turn the glints off. Both pupil rays stay fixed.

| Aim | Straight depth ramp | Curved depth ramp | Drawing that limits both |
| --- | ---: | ---: | ---: |
| Up 6° | 50.25% | 43.10% | 25 |
| Down 8° | 22.76% | 16.60% | 25 |
| Up 21°, added later | 68.12% | 64.13% | 14 |

Each cell is the **least visible iris fraction** across both eyes and four held poses, before drawing the lashes and glints. Both ramps kept some white on the nose side. The straight ramp won this particular two-percentage-point test for all three aims. A still can point the other way. With the lower aim on drawing 14 the right iris shows 73.21% through the curve and 71.72% through the straight ramp. Lifting the chin during the smile reverses that ordering. [Both original aims](eyes.tsv) · [High light](high.tsv)

The art uses a fixed projected disc for each iris and an orthographic camera. A more exposed iris does not establish a more convincing eye. To judge apparent gaze, hide the controls and guides, randomize which opening appears first and ask a reader which light Mara is following. Include an identical pair and repeat with a deliberate blink. No readers were tested.

## Replay

The Python 3.10+ replay uses only the standard library and reads the recorded data without changing it. The optional browser test needs Playwright. It opens only local files. From the repository root run

```sh
python -B -S studies/portraits/check.py
node studies/portraits/test.mjs
```

We checked Chromium, Firefox and WebKit. Each matched all 602 placement rows and 516 eye masks. The largest difference between the screen-column calculation and a browser’s rendered iris mask was under 0.20 percentage points. Each engine also checked all 43 exposures, language changes, keyboard controls and 108 layouts down to 320 CSS pixels at 200% text.

[Drawing, puppet and game references](sources.md) · [Derivation and reproduction notes](method.md) · [Where the two questions came from](../origins/README.md)

Original code under [MIT](../../LICENSE). Original illustration, text and tables © Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
