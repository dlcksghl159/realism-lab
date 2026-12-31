# A blink under a lock of hair

[Inspect the blink](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/5/alarm/R/96/-/-/0/0) · [Follow a color error](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/2/G1/R/96/35/43/0/0) · [Controls and offline version](../../web/blink/)

The night courier turns toward the lamp. You can see a little of her eye through the fringe. When she blinks, **can you still see her pupil move?**

Finish the eye first, with the iris clipped to the opening and the lashes drawn over it. For these portraits at 288 px, a faint second copy of the hair over the finished eye worked at native size. At 96 px, draw that region at **twice the width and height** and shrink it once. Turning the other way changed the choice.

![An original courier in a navy cap and red scarf turns, blinks and raises a gloved hand. Below, two enlarged strips show how a few eye pixels take on a warm tint or become too bright.](lantern.png)

The top shows the intended drawings. The middle column holds the reverse turns, painted above and curved below. The two lower strips enlarge the **painted** eye at 96 px by 8×. Follow the gold ticks to one pixel in each version. Its color appears below the crop. The numbers give the largest error in any RGB channel, on a 0–255 scale. The last pair of numbers gives its horizontal and vertical position from the upper left.

## Keep the lid opaque

A [Live2D artist](https://creatorsforum.live2d.com/t/topic/1545) saw the dark center of an eye through the lashes while trying to show the eye through hair. A reply suggested sandwiching the eye between copies of the fringe. We tried that idea in original art and compared it with [drawing a group separately](https://docs.live2d.com/cubism-editor-manual/offscreen-drawing/).

1. **Keep the ordinary view.** It tells you how much the intended effect changes the picture.
2. **Duplicate.** Draw the hair, the completed eye, then the aligned lock again. Clip the last pass to its overlap with the eye. At the front the top copy is 60% opaque, leaving 40% eye color. By 36° it is 80% opaque.
3. **Group.** Isolate the completed eye. Under the lock, reduce its color contribution and coverage together before placing the group over the hair. Keep both treatments behind the glove.

Try a blink in your portrait. Change only the pupil and its glint under a fully shut lid. Repeat with the eye open, then pass something solid across it. Both treatments held the closed picture still and left fully covered lash and glove pixels unchanged. All open front views changed. A deliberately misplaced pupil drawn over the lashes triggered the alarm in all 16 closed pairs, changing 18–127 pixels. That drawing only checks the test.

## Why the reverse turn mattered

We [chose the comparison](before.md) before drawing. We inspected the first turn and [locked the art and renderer](https://github.com/dlcksghl159/realism-lab/commit/9544fe8eebe3d1998ef4ad85b557196dbd21bed9) before the reverse. The lock stays on the same side of her head.

The numbers compare the error with the size of the intended effect. **10%** means the errors sum to a tenth of the difference between the fully opaque lock and the target. Lower is closer.

| Portrait | Turn | Duplicate | Group | Duplicate 2× | Group 2× |
| --- | --- | ---: | ---: | ---: | ---: |
| Painted 96 | First | 12.30% | 9.02% | 5.31% | 5.46% |
| Painted 96 | Reverse | 13.04% | **13.20%** | 5.51% | 7.59% |
| Curved 96 | First | 11.00% | 5.32% | 4.72% | 2.98% |
| Curved 96 | Reverse | 13.51% | 9.13% | 5.21% | 5.13% |
| Painted 288 | First | 3.10% | 3.70% | 1.59% | 2.29% |
| Painted 288 | Reverse | 3.53% | 5.32% | 1.78% | 3.27% |
| Curved 288 | First | 3.23% | 2.07% | 1.65% | 1.23% |
| Curved 288 | Reverse | 3.44% | 3.84% | 1.60% | 2.29% |

**Native Group passed every first turn.** On the small painting its summed error barely rose, from 5,015 to 5,163. But the eye lay under less hair. The intended difference fell from 55,577 to 39,102. That smaller denominator accounts for most of the jump from 9.02% to 13.20%.

For one setting across both sizes and both forms, both 2× versions met the 10% budget. Our tie rule keeps Duplicate. For the curved head alone, native Group passes. Loosen the shared budget to 20% and native Duplicate passes. Tighten it to 5% and we keep the opaque lock. These are choices for this art. Which expression reads better still needs a viewer.

## Look at the two marked pixels

**Pose 02, at (35, 43).** The eye fills all 64 fine samples. Hair crosses 28 of them. Group lets part of the background show through. By then the background has already averaged the dark lock with bright skin. A blue-green pixel picks up brown. The red channel rises from 34 to 115. At 2×, Duplicate matches the target here.

**Pose 09, at (22, 42).** Only 22 of 64 samples contain eye, all under hair. The aim here is one quarter of that eye contribution. The native duplicate first averages the small patch of eye. Its top copy then covers only that same fraction of the pixel. The eye’s weight comes out near 26% of the full pixel where we wanted 9%. Even the selected 2× treatment misses by 24 levels here. A pass across a sequence can hide a bad edge.

## What it costs

Duplicate needs a second draw of the lock clipped to the overlap. Group needs the eye on an isolated surface and a composite. Both need correct masks. This study’s 96 px crop grows from 48 × 15 cells to 96 × 30 at 2×. That is four times the working area. We used software rendering and measured color. Time the rig, masks and buffers on the intended devices before choosing a production pass.

## Recheck the drawings

From the repository root the first command uses only Python 3.10 or later. The next two use Node and its built-in modules. All three run offline without changing files. We used Node 22.17.0 on Windows. Compression versions can affect an exact PNG file match.

```sh
python -X utf8 -B -S studies/blink/check.py
node studies/blink/run.mjs
node studies/blink/plate.mjs
```

[Search and exclusions](search.md) · [Plan](before.md) · [Drawings](portrait.mjs) · [Projection](shot.mjs) · [Blending](bench.mjs)

The painted version shifts and scales drawn layers. The 3D version intersects orthographic rays with curved sections of the head, eye and hair and checks depth. The costume and setting use painted layers in both. The reference uses the same artwork and masks. At each fine sample it chooses the visible material and directly mixes the allowed colors in linear light. Both draw orders agreed with it before averaging.

For the candidate passes we first average premultiplied color and coverage into one or four cells per output pixel. Blend each cell, average again, then encode 8-bit sRGB. Count only pixels with some eye under the lock. Sum the largest channel difference per pixel over 13 poses and two pupil positions. Divide by the corresponding sum for the opaque version in that set. The two turns share the same front view. We repeated pose 03 and checked a front view with the lock moved clear. The repeat matched and the cleared eye needed no special treatment.

[frames.tsv](frames.tsv) records 104 pose pairs. [fine.tsv](fine.tsv) rechecks the frame with the largest **sum** per method and set at 16 × 16 samples per pixel. Its marked pixel has the largest error in that frame. The two illustrated frames had sums of 362 and 380. Holding the candidate pictures fixed against the finer reference gave 409 and 403. Rerendering both sides at that density gave 358 and 383. [record.json](record.json) keeps 32 small sets of quadrant color sums. [check.py](check.py) independently rebuilds the six colors at each of those pixels, checks the [illustration](plate.json) and recomputes the decisions. Use the Node commands to verify every recorded comparison from source.
