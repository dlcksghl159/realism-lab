# What the lens sees past a reed

[Plan and fixed cameras](pupil-plan.md) · [Portable projection](../../skills/realism-lab/references/optics.md#inspect-an-edge-through-the-aperture) · [Image errors](pupil.csv) · [Warm timings](interval.csv)

![Four pairs with the live depth estimate on the left and 1024 views across the disk on the right. Look at the branch, the reed over the bird, the feathers during landing and the reeds in front of the spray.](iris.webp)

At f/6.3 the same near reeds can look like a dark smudge or reveal several distinct leaves. Each right-hand image averages the scene from 1,024 slightly different positions. All the cameras agree at the plane of the near eye. The reed in front of the eye covers a different region from each position.

The left column uses [the original fast lens](lens.md), with its three layers and approximate blur. Both columns use 960 × 600 for the unpadded frame and full-resolution auxiliary passes. The live game normally renders those passes at smaller resolutions. Both omit grade, grain, point sprites and extra highlight gain. These choices make it easier to isolate the blur. The figures are resized for display.

The [follow-up](layers.md) takes these differences back into the real-time game and counts their cost.

## Keep the focus mark still

The [thin lens construction in GPU Gems](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field) relates object and image distances. [Physically Based Rendering](https://pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models) describes sampling a lens and aiming at a plane of focus. Here a complete raster view takes the place of a set of rays from a single point on that disk.

Let `s` be axial focus distance, `f` focal length, `N` f-number and `v = fs/(s − f)` image distance. Moving a camera right by `d` displaces a point on a ray at depth `z`. Add a projection shift so the screen displacement is `p d (1/s − 1/z)` millimeters, with `p` the distance used for perspective. It vanishes at focus and reverses sign across the plane. The [off-axis helper](../../skills/realism-lab/scripts/optics.mjs) shears the projection in camera space. This also accommodates a decentered original view and optional subpixel offsets.

| Choice | Perspective distance | Sample disk radius | Short field at 235 mm, f/6.3, 1,828.49 mm |
| --- | ---: | ---: | ---: |
| Keep game framing | `f` | `f s / (2 N (s − f))` | 5.8464° |
| Move the image plane | `v` | `f / (2 N)` | 5.0961° |

The first row expands the virtual aperture from 18.65 to 21.40 mm in radius in this example. Both rows keep the same product of perspective distance and disk radius, hence the same predicted defocus for a fixed depth. The first preserves aim and matches the live formula. We use it in the paired renders. The second represents an ideal refocus. A particular real lens could breathe differently.

The [projection checks](../../tests/pupil.mjs) include 36,720 points in rolled, offset views. We compared the movements with an independent construction based on the image distances of each depth. Peak numerical error was below 0.000001 pixel. Moving the same cameras with no compensating shift displaced an intended focus point by as much as 839 pixels in the sweep. We also checked 6,120 planar reflection projections against mirrored world points. These are mathematical tests. Their tolerance does not describe the precision of 8-bit images.

## How many views?

[Exposure](exposure.mjs) draws the real geometry through a disk with equal-area radial strata and a golden-angle increment. We keep the geometry and its light camera fixed within the exposure. The surface and its reflection are rendered again at each offset. The shader approximates the inverse display curve with power 2.2 before averaging in floating point. This cannot restore highlights already clipped in an earlier pass. It is an aperture reference for this renderer. It shares the same assets, lighting, split layers, water model, material approximations and depth limits elsewhere in the pipeline.

![The bank shows repeating strokes in a 24-view exposure. They are much fainter at 1024.](disk.webp)

Compare four [poses](pictures.mjs) at f/3.5, f/6.3 and f/16. The table gives the median of the twelve results. MAE and RMSE use all RGB codes on a 0–255 scale. The per-view 95th percentile uses the maximum absolute channel difference per pixel. The tile column is the median of each image's worst aligned 24 × 24 tile by MAE. Both horizontal and vertical dimensions divide exactly. The reference is an unrotated pattern with 1,024 points.

| Treatment | MAE | RMSE | P95 | Worst tile |
| --- | ---: | ---: | ---: | ---: |
| Post, ordinary helper scales | 3.889 | 6.061 | 15.5 | 17.073 |
| Post, full scales | 3.969 | 5.966 | 15.5 | 17.051 |
| Disk, 24 views | 2.045 | 3.092 | 8 | 5.970 |
| Disk, 64 views | 1.052 | 1.640 | 4 | 2.842 |
| Disk, 256 views | 0.414 | 0.736 | 2 | 1.173 |
| Disk, 1,024 with a 0.173 turn rotation | 0.219 | 0.481 | 1 | 0.586 |

A near-pinhole test at f/10¹² matched the sharp control exactly in all four images. Rotating the reference pattern gives a sensitivity check. It shares the radial sequence and cannot bound all error. On a per-pixel measure the smaller helpers sometimes beat full resolution, so reducing a difference is insufficient evidence of sharper detail. The largest 24 × 24 discrepancy was 28.17 codes in the spray shot at f/3.5. The tile starts at (96, 96) from the top left, over the reeds.

## Pay for it where it helps

The [timing test](intervals.mjs) used Windows, an RTX 4060 and Chromium through ANGLE D3D11. Each method had 16 warm-up and 48 measured exposures across the four shots at f/6.3. The order rotates within the run. Each timing starts after a synchronized read and ends after another one-pixel read. This includes submission, rendering and the wait. It excludes scene creation, saving the image and display latency. The post control uses the same full-size buffers, float resolve and readback path as the multi-view render.

| Treatment | Median ms | P95 ms |
| --- | ---: | ---: |
| Post | 3.4 | 4.7 |
| 24 views | 30.8 | 34.6 |
| 64 views | 78.6 | 88.7 |
| 256 views | 306.7 | 334.7 |

Even 24 views exceeded a 16.7 ms budget at this size on the test machine. Keep a cheaper interactive path, use the multiple views for evaluation and spend the extra time on selected film frames. The [scored photograph](shutter.md) stays tied to its actual displayed frame.

## Repeat

Install the repository dependencies and Chromium. The image command includes about 29,000 perspective samples. The software path can be slow and requires float render targets. Omit `--d3d11` to use it. The optional picture folder gets lossless ungraded PNG pairs.

```sh
node tests/pupil.mjs
node studies/reed/pupil.mjs --d3d11 --pictures=local-pairs aperture.csv
node studies/reed/interval.mjs --d3d11 speed.csv
```
