# Why did 5,105 pixels change?

Freeze the side view at frame **139**. A and C have the same [pose](../seam/timing.py). Between A and D the near mitten’s grip target shifts **0.187 mm** and the far one **0.087 mm**.

In the first movies, **more pixels differ in the pair with the same pose**. Of 9,216 luma samples, 5,105 differ in A/C and 4,551 in A/D. Their mean absolute gaps are 0.832 and 0.749 codes. Count only gaps of at least eight codes and the order reverses, 7 to 13.

![Differences at the same instant in the side films. A and C match before compression and in the final cut. A and D differ at 433 locations on input, 4,551 after the first encode and 4,496 in the final cut.](edges.svg)

## When the turns meet

A and C share a hand path. B and D share another. Within each pair the head angles differ on 80–136 and agree on 137–139. Thimble keeps moving. A/D and B/C still differ in the hands until all five takes rejoin at 140. Frames start at zero and run at 24 fps.

These four side comparisons had **byte-identical 8-bit 4:2:0 inputs** to H.264. Count the differing luma samples after decoding.

| Pair | Frame | First, any gap | First, gap ≥8 | Final, any gap |
| --- | ---: | ---: | ---: | ---: |
| A/C | 137 | 5,083 | 4 | 0 |
| A/C | 139 | 5,105 | 7 | 0 |
| B/D | 137 | 5,066 | 4 | 0 |
| B/D | 138 | 5,098 | 1 | 0 |

Identical inputs occur in different sequences. Those four cases isolate an effect of encoding context. We cannot separate prediction from the encoder’s other decisions. In the two remaining side pairs just one chroma sample differs by one code. Bench and print inputs differ at 50–94 luma samples per pair, each by one code.

## A cutoff can hide the last turn

Count gaps of at least eight codes in the first side movies. Every one of the 114 A/C and B/D comparisons with different head angles has **32 or more**. The six matching poses have **seven or fewer**. Raise the cutoff to 16 and seven of the 114 comparisons register zero.

Scale matters too. Before compression A/C at the bench has 124,589 gaps of at least eight codes at frame 102, 2,795 at 136 and zero at 137. At 136 the heads still differ by **0.083°** in yaw. Average each 10 × 10 block first and the largest gap at 136 falls to **2.82** codes.

The [measurements](edges.tsv) compare takes at the same instant. One code is one integer step in the stored 8-bit signal. `y_changed` counts any luma gap. `ge4`, `ge8` and `ge16` include ties. `max` and `mae` give the largest and mean absolute gaps. `cell` compares unrounded means on a 128 × 72 grid. `uv` covers both chroma planes.

Print and bench share a 1920 × 1080 perspective render at 88 samples per pixel. Bench reduces it to 1280 × 720. Side uses an orthographic camera at 16 samples and shrinks 384 × 216 to 128 × 72. Comparing cameras changes several conditions at once. We have no viewer responses or display measurements.

## What the extra cut costs

[The first encode](encode.py) starts fresh at 0, 80 and 140. [The splice](match.py) adds a cut at 137 with one three-frame clip for A/C, one for B/D and one for E. In the final cut **all 18 matching pairs decode identically** across the three editions. The hand differences survive.

These are the lowest structural similarity scores (FFmpeg SSIM All) over 137–139 across five takes. Each frame is scored against its own converted input.

| Encode | Print | Bench | Side | Bytes for 15 files |
| --- | ---: | ---: | ---: | ---: |
| [First](frames.tsv) | 0.992897 | 0.989949 | 0.996025 | 54,860,637 |
| [Splice](splice-frames.tsv) | 0.991643 | 0.987412 | 0.993186 | 56,042,670 |
| [Final](cut-frames.tsv) | 0.994558 | 0.992362 | 0.996487 | 57,098,279 |

Adding the cut changes decoded pictures as early as 87. Lowering the constant rate factor by four **only on the new clip** costs another 1,055,609 bytes and improves luma and combined scores on all 45 splice rows. The remaining 165 packets and decoded frames per film match the splice. The final set costs 4.08% more than the first. All 15 final films score lowest at 79.

For a branching animation, mark the first shared pose on the rig. Check both sides of that boundary in the delivered files. Keep the last distinct gesture and share footage only where the whole shot agrees.

## Check the work

From the repository root the first two commands need only Python 3.10+. The last two verify the ten viewer films with FFmpeg and FFprobe 7.1.1 and NumPy 1.26.4.

```sh
python -B -S studies/thimble/quiet/check.py
python -B -S studies/thimble/quiet/edges.py
python -B -S studies/thimble/quiet/check.py --media docs/media/quiet
python -B studies/thimble/quiet/edges.py --media docs/media/quiet
```

[check.py](check.py) reads the [first](movies.tsv), [splice](splice-movies.tsv) and [final](cut-movies.tsv) lists. With media it checks file, packet and decoded hashes, presentation times and keyframe flags. [edges.py](edges.py) remeasures supplied stages. For an exact repeat use the original directories. Fresh renders or encoder builds can change the hashes.

```sh
python -B -S studies/thimble/quiet/check.py --sources MASTER SIDE --first FIRST --splice SPLICE --media FINAL
python -B studies/thimble/quiet/edges.py --sources MASTER SIDE --first FIRST --media FINAL
```

`MASTER` and `SIDE` contain the [drawings](../seam/shoot.py) and timing logs. `FIRST`, `SPLICE` and `FINAL` each hold all 15 movies. Add `--out repeat.tsv` to the last command for a fresh table and matching SVG. [compare.py](compare.py) recomputes SSIM from drawings and films.
