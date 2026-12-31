# Which side kept the opening?

Two stamps differ only in which side holds a diamond. Add the same grain to both. **Of 2,396 textured views with exactly one opening, 84 put it on the wrong side.** All 84 had a single opening on the intended side in plain ink. In each case other pixels still distinguished the signs.

[Plan posted before counting](https://github.com/dlcksghl159/realism-lab/blob/1a652918c4f7c4f9dabff78ab73d0fea9ca8d69f/studies/outside/cut/before.md) · [Counts](counts.tsv) · [Matched views](outcomes.tsv) · [All 84 cases](errors.tsv)

![The diamond starts on the left. At 12 pixels the grain opens that space to the edge and leaves a single gap on the right. A wider margin restores a single gap on the left.](stamps.svg)

## Follow three pixels

This is the first example selected by the plan. Each output pixel covers 16 × 16 source pixels. It takes **128** ink samples to turn it dark. Count from zero at the top left of the 12 × 12 image.

| Pixel | Plain | Grain | Wider margin |
| --- | ---: | ---: | ---: |
| Original gap (3, 5) | 106 | 104 | 106 |
| Directly below (3, 6) | 256 | 106 | 236 |
| Opposite groove (8, 6) | 256 | 92 | 152 |

The original gap stays light in all three images. In the middle it connects to the outside through the pixel below. On the right half of the same stamp the narrow entrance to a groove closes, leaving a new pocket. Gold marks enclosed space in the diagram.

## When to change the art

Each row covers 64 sets of cuts, 16 positions and both signs, or **2,048 views per treatment**. The plain stamp repeats for each seed. Reflections and nearby positions are related. These are counts for one design.

| Width | Plain aligned | Grain with one pocket | Grain aligned | Grain wrong side | Wider aligned | Wider wrong side |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 px | 0 | 236 | 236 | 0 | 0 | 0 |
| 12 px | 1,536 | 1,052 | 1,014 | 24 | 1,362 | 0 |
| 16 px | 2,048 | 786 | 730 | 38 | 1,224 | 2 |
| 24 px | 2,048 | 322 | 282 | 22 | 526 | 0 |

A single pocket is **aligned** if its pixel centers average to the intended side and its cells overlap the source diamond. **Wrong side** requires a center strictly across the translated middle and zero overlap. Other single pockets, including center ties, stay separate. The [counts](counts.tsv) also report zero and multiple pockets.

- **At 8 px**, plain ink lost the hole at every position. Grain occasionally helped. A wider margin lost all 236 aligned cases. Try a larger mark or draw a separate small version first.
- **At 12–24 px**, extra clearance helped overall. Of the 84 wrong sides, it restored exactly one aligned pocket in 18, left several pockets in 60, none in 4 and the wrong one in 2. No aligned grain view became a single wrong side. Plain ink never had a single wrong side.

### What the count misses

We ran follow-up checks after the planned comparison. All 60 multiple-pocket cases above included an aligned region. A wider margin therefore restored **some aligned space in 78 of 84**, useful if extra gaps are acceptable. Only 12 of the 84 wrong pockets overlapped the opposite sign’s diamond. None made the two complete bitmaps identical. The plain pair at 8 px was identical at every tested position.

The [84 views](errors.tsv) came from 22 seeds. **80 occurred at horizontal shifts of ±¼ pixel.** Check those positions before approving a centered still. In a game, show the moving signs without the gold annotation and ask players to choose a side. A mask comparison cannot measure that choice.

## Reproduce the comparison

We drew the shield and cuts from scratch after reading [Lucas Araujo on empty space and masked grain](https://medium.com/@lucasaraujo_74930/xilogravura-aplicada-a-jogos-e-interfaces-digitais-um-case-cuca-catch-54287855f026). The [search notes](../README.md) describe the related tests. This fixture does not evaluate his art.

[stamps.py](stamps.py) mirrors seven tapered grooves across a 192 × 192 source. We chose narrow entries to stress the reduction. Each stroke starts outside the shield and stops before touching a square margin of 1 or 8 source pixels around either possible diamond. Every pair has equal ink area and exactly one source opening per sign. Shift by −½, −¼, 0 or ¼ output pixel along each axis. Average exact area and flood empty cells from the border. The threshold and connectivity matter.

| Rule | Minimum ink | Empty neighbors | Grain wrong side | Wider wrong side |
| --- | ---: | ---: | ---: | ---: |
| half | ½ | 4 | 84 | 2 |
| low | ⅜ | 4 | 122 | 64 |
| high | ⅝ | 4 | 224 | 2 |
| diagonal | ½ | 8 | 172 | 14 |

Each entry counts all 8,192 views. In the tables, `side` is −1 for left and 1 for right. The offsets are in quarter pixels. `wide_has_aligned` includes extra pockets. `same_bitmap` counts each sign when both masks at a position match. These fields and `opposite_overlap` are follow-ups.

From the repository root, use Python 3.10 or newer with the standard library. [The check](check.py) compares summed areas with a second implementation using column sums and graph walks. It also decodes the SVG cells. Run [the generator](make.py) only to replace the three tables and gallery.

```sh
python -X utf8 -B -S studies/outside/cut/check.py
python -X utf8 -B -S studies/outside/cut/make.py
```
