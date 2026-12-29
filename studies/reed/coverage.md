# Which surface won?

[Move the comparison](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) · [Plan](coverage-plan.md) · [Wing construction](../../web/reed/wing.mjs)

![A landing photographed twice. A flat patch on the left gives way to the shafts and edges of the long feathers on the right.](overlap.webp)

At 9.741 seconds, a millisecond after touchdown, a brown shape appears beyond the orange underwing coverts. There are flight feathers behind it. A flexible sheet inside the wing was winning the depth test. We tried deleting it. That also made parts of the bird disappear at other points in the dive.

**What shipped.** We initially tried to preserve every occupied pixel. The [shape follow-up](shape.md) showed that almost all the lost samples were on the exterior. The game uses the simpler mesh without this sheet. The [live comparison](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) shows this final choice. The pair above shows the intermediate shader experiment.

## Draw the identities first

We kept the ordinary geometry and cutout tests. The final color became one of four labels indicating empty space, another part of the bird, a wing surface or the inner sheet. In an isolated view, render the same pose with the sheet in place, removed or given lower priority. Compare labels at the same sample. Removing an opaque surface could reveal the ground, a different body part or the feather behind it. Only the last outcome is the intended repair. Here the other wing label includes the rounded leading edge.

Each run used [31 poses and six viewpoints](poses.mjs), a 13° lens, 600 × 450 samples, one sample per pixel and no postprocessing. Two folded poses × six directions are controls. Totals below cover the 174 views with positive spread. The totals describe one model. They say little about perceived quality on their own.

## Keep the projected outline

In the [experimental vertex shader](lining.mjs), compute a second depth with the sheet a few millimeters farther from the current camera. Reuse the original clip-space x, y and w. Fade the offset to zero at rest. The color, feature-ID and light cameras use the same rule in their own views. The model and collisions don't move.

| Maximum offset | Sheet still visible | Replaced by wing | Replaced by other part | Lost outline |
| --- | ---: | ---: | ---: | ---: |
| Removed | 0 | 103,874 | 1,688 | 9,442 |
| Original | 115,004 | 0 | 0 | 0 |
| 1 mm | 59,702 | 55,173 | 129 | 0 |
| 2 mm | 37,418 | 77,327 | 259 | 0 |
| 4 mm | 19,392 | 95,224 | 388 | 0 |
| 6 mm | 15,519 | 99,067 | 418 | 0 |
| 10 mm | 13,118 | 101,432 | 454 | 0 |

[First sweep](coverage.csv) · The original 2,672,592 bird samples included 1,374,080 on the wings. A 6 mm adjustment exposed 95.4% of the available wing substitutions. Increasing to 10 mm gained 2,365 more while exposing another 36 non-wing samples. A depth change this large at the shoulder can reveal the torso through the wing.

## Use less adjustment near the shoulder

We tested [five root distances](taper.csv) over which the 6 mm shift rises smoothly from zero to full size. The distance follows the open sheet's span parameter. We tried the same family on [new poses and views](intermediate.csv) and [half the body feather density](reduced.csv). The follow-up target was to retain 95% of wing substitutions while removing half of the non-wing ones. The 30, 40 and 50 mm options all cleared both primary runs. We picked 40 mm as a compromise.

| Pose set | Wing, uniform → tapered | Other part, uniform → tapered | Worst other part after | Missing / added outline |
| --- | ---: | ---: | ---: | ---: |
| First | 99,067 → 97,132 | 418 → 102 | 12 | 0 / 0 |
| Second | 102,039 → 100,428 | 354 → 37 | 6 | 0 / 0 |
| Second at half density | 102,128 → 100,481 | 377 → 41 | 6 | 0 / 0 |

At 9.741 s from yaw 0°, pitch 4°, the sheet covered 2,085 samples. With the taper, 2,006 showed a wing surface, 79 still showed the sheet and none exposed another body part. At 7.660 s from 118°, −14°, the sheet still shows through in two triangular patches. Of the 575 visible sheet samples, 544 have no geometry behind them. Resolve the folded shape before applying more bias.

## Hold the view still and change the shadows

![The same raised wing with the two caster treatments. Look at the narrow stripes under the tips and the shadows beside the shoulder.](cast.webp)

The pair at 9.750 s, −61°, −17° shows the largest number of changed color samples in the sweep. These two illustrations are enlarged rerenders. The camera depth treatment stays on in both. On the left the sheet still casts its old shadow. On the right the light camera also sees the lower-priority sheet. The narrow dark lines between the vanes become lighter. This can expose light through nearby surfaces. We did not see an open band of background or a large new shadow gap in this view.

The [shadow pass](cast.csv) covers the same 31 times with the perch in place and a 1,536² orthographic depth buffer. We quantized depth to 16 bits for readback. Each of the six rows per time repeats the depth counts. Use one of those rows when summing depths. 144,049 samples moved farther from the light, none moved closer, and no sample changed between empty and occupied. The largest change was 6.0063 mm after quantization. Of 186 color views, 112 changed. In total 36,789 color pixels changed and 17,307 moved by at least 16 codes in one RGB channel. The peak shift of 86 at 9.741 s is a reason to check shadows independently.

## Repeat

Use the repository root with dependencies and Chromium installed. The archived run used Windows, Chromium, ANGLE D3D11 and an RTX 4060. Drop `--d3d11` for the software path. Edge counts may vary across rasterizers.

```sh
node studies/reed/bridge.mjs --d3d11 first.csv
node studies/reed/bridge.mjs --d3d11 --taper root.csv
node studies/reed/bridge.mjs --d3d11 --taper --extra second.csv
node studies/reed/bridge.mjs --d3d11 --taper --extra --half lower.csv
node studies/reed/cast.mjs --d3d11 shadows.csv
```

The [cadence atlas](cadence.md) fixes the depth adjustment at zero. Rebuilding its 2,160 masks on the reference setup reproduced the archived gzip byte for byte. The experimental shader lives in the study. The production wing needs no depth adjustment in the target renderer.
