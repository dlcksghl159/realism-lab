# Firefly crossing

[Turn the camera](https://dlcksghl159.github.io/realism-lab/fireflies/) · [Test plan and sources](plan.md) · [How we counted](method.md)

The far swarm floats above the path. Sorting by distance to each object’s center puts **all 829 samples of that swarm** behind the glass. Draw the glass first, keep the stone’s depth test and the lights come back. Slide the stone across them. It hides 551 samples and leaves the other 278 alone.

![Two swarms on a jade glass bridge. A moon marks the stone between them. Koi and flowering lilies surround the path.](poster.webp)

A [LayaAir developer](https://ask.layabox.com/d/16387) described a road covering one of two effects and reported success with `sortingFudge`. The fireflies and the moving stone come from [an invented follow-up in Simplified Chinese](../first-route/questions.tsv), F15. We built a new scene. The original project was private.

## Try three changes

![Three matching pairs. The distant lights brighten after drawing the glass first. A second pair puts the stone back in front of the glow. In the last pair the lower half of a single light dims as it passes through glass.](pairs.webp)

Read each pair left to right. Start at 30° with the stone centered.

1. Select **Glass first**. The stone already wrote opaque depth. The glass and both swarms test against it with depth writes off.
2. Move the stone to **+1.6 m**. Compare **Ignore the stone** with **Glass first**. Turn to 210° and move the stone to −1.6 m. Now it hides 495 of the other swarm’s 770 samples.
3. Reset and **lower both swarms 49 cm**. Compare **Use each light’s center** with **Split at the glass**. One disc has 26 samples above the sheet and 20 below. Any single order for that disc gets at least 20 wrong.

## Find the smallest change that holds

We checked 13 angles and five stone positions. Count one contribution per light and covered pixel at 320 × 180, including overlaps and faint edges.

| Draw rule | Wrong above the glass | Wrong after lowering |
| --- | ---: | ---: |
| Sort by center distance | 44,453 | 62,379 |
| Glass first, keep opaque depth | 0 | 55,304 |
| Glass first, ignore opaque depth | 5,987 | 61,126 |
| Glass first, write its depth | 0 | 55,304 |
| Best order per disc at each pose | 0 | 22,233 |
| Clip each disc on both sides | 0 | 0 |

The two 55,304s hide opposite mistakes. Drawing the lower lights last shows them at full strength. Writing glass depth erases them. They should contribute **12%**. For this crossing, draw the parts below the plane, blend the glass, then draw the parts above. That raises the transparent draw count from three to five. The [limits and per-view results](method.md) include a case where dividing the path into more pieces made the error worse.

Open [index.html](index.html) locally in a WebGL 2 browser. Tab to a control and use the arrow keys or Space. Run `python -B -S studies/fireflies/check.py` from the repository root with Python 3.10 or later. The offline check only reads files.

Original software under [MIT](../../LICENSE). Study and artwork by Realism Lab under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
