# Reedlight in six shots

[Watch the film and step through the comparisons](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Take a photograph](https://dlcksghl159.github.io/realism-lab/reed/) · [Download the MP4](https://dlcksghl159.github.io/realism-lab/reed/reedlight.mp4)

[![A close view of the kingfisher looking across the pond](../../../docs/reed/stills/look.webp)](https://dlcksghl159.github.io/realism-lab/reed/film.html)

The game gives you a camera. The film lets us put one wherever we like. We wanted to see whether the feathers would survive a close view, the motion would read on the way down and the water would stay with the bird for a moment on the way up.

Both use the same [procedural kingfisher](../../../web/reed/actor.mjs), [performance](../../../web/reed/track.mjs), pond, reeds and perch. The game draws a view for the current input and approximates depth of field with [layers](../layers.md). This 24-second film is an **offline render** at 1920 × 1080, 60 fps. Each frame has 48 poses, eight different lens and pixel offsets per pose, then a [print pass](print.glsl). That is 69,120 poses and 552,960 camera samples. The film has its own edit, sound mix and grade. Its playback rate says nothing about game performance.

| First frame | Shot | What to look for |
| ---: | --- | --- |
| 0 | The perch | Where the toes wrap around the branch. [Grip](../grip.md) |
| 180 | A closer look | The reflection in the eye as the head turns. [Portrait](../portrait.md) |
| 360 | The dive | The bill and its reflection meet. [Lens and mirror](../lens.md) |
| 686 | Resurface | A thin edge on the water and drops still in the air. [Draw order](order.md) · [Detachment](release.md) |
| 933 | The turn | The fast wing against the reeds. [Wingbeat sampling](../cadence.md) |
| 1,075 | Touchdown | The branch is steady enough to follow the feet. [Landing silhouette](../shape.md) · [Sound](sound.md) |

Frame numbers begin at zero. Slow motion and time skips are intentional. The bird is hidden below the plane in 24 frame centers. We checked the above-water [projected vertices](framing.csv) on every frame. Only the 180-frame close-up deliberately clips the bird. This checks framing at the center of exposure, excluding spray and points under water. It cannot show occlusion by a reed or a blurred edge outside the frame.

## Matching the camera

[Try the paired viewer](https://dlcksghl159.github.io/realism-lab/reed/film.html#cuts). Go back one frame at landing. Look at the branch, then step forward. The camera on the left changes direction, position and lens abruptly even though the bird is continuing the same movement.

The [timeline](timeline.mjs) has nine camera segments. Three boundaries should feel continuous. We wrapped each of those boundaries in a cubic Hermite segment. Its endpoints inherit position, target, focal length, aperture setting, focus weight, shutter angle, source time and their rates in **output frames**. The exact transitions last from 46 frames before to 48 after the dive switch, 41 before to 54 after the rise switch and 82 before to 74 after the landing switch. Other cuts stay sharp. No camera sample crosses a cut.

The [boundary test](../../../tests/reed-film.mjs) compares both cameras at the same instant. It projects the first camera's aim point into the next camera, then measures the distance from screen center at 1920 × 1080. The first treatment jumped by 208.60, 43.28 and 312.81 pixels. At landing the lens changed by 64 mm and the camera moved 497.54 mm. With the join, all three boundary differences vanish to test precision. The test also checks the rate either side of each transition endpoint. It does not measure how easy the motion is to follow.

![Average pixel change in three camera moves, with a spike at each sudden switch](paths.svg)

We rendered [48 frames per move](paths.py), 24 on each side of the boundary, at 704 × 396 with 96 samples over 12 poses. We kept three versions. The original changes both camera and source clock. The hard switch uses the film's clock and shutter while keeping the old camera. The joined take uses the film camera. The viewer compares the last two. The numbers below are the mean absolute change across RGB values between adjacent frames on a 0–255 scale. Each window contains 47 differences, measured before resizing and WebP compression.

| Move | Frame | Original | Hard switch | Joined | Window median, hard → joined | Window peak, hard → joined |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dive | 537 | 20.67 | 20.86 | 4.56 | 4.11 → 4.56 | 20.86 → 5.15 |
| Rise | 794 | 17.29 | 17.86 | 5.02 | 4.65 → 4.86 | 17.86 → 5.08 |
| Landing | 1,242 | 18.52 | 21.08 | 3.88 | 2.85 → 4.05 | 21.08 → 5.28 |

The camera spreads the motion out. All three medians went **up** while the large one-frame spikes came down. A low average alone could reward a still frame. Inspect the [measurements](paths.csv), the moving picture and an intentional cut. A camera driven by live input also needs an interruption test, collision checks and a decision about who controls aim. [Camera guide](../../../skills/realism-lab/references/camera.md)

## Which part of the lens sees the wing?

[Initial plan and reading](plan.md) · [Aperture guide](../../../skills/realism-lab/references/optics.md) · [Independent contact tests](sound.md)

![Colored points show the shutter bin assigned to each lens position, first by radius and then by a separate rank](times.svg)

The lens points lie on a spiral. Assigning the first instant to the smallest radii and the last to the rim makes the shape of the blur depend on the pose. We kept the same lens points and shutter times and [changed the assignment](../../../skills/realism-lab/scripts/aperture.mjs). Square root sequences give ranks for time and both subpixel coordinates. The pattern stays fixed between frames.

The [pilot](blur.csv) used three poses, shutter angles of 45° and 135°, 960 × 528, simple output and the first version of the splash. A 1,536-sample image with 192 poses was our comparison. A second disk orientation at that count differed by 0.262 levels on average. The reference has its own error.

| Sampling | Draws | Poses | Mean RGB difference | Mean worst 24 × 24 tile | Mean pixels ≥8 levels off |
| --- | ---: | ---: | ---: | ---: | ---: |
| Center pose | 192 | 1 | 0.619 | 4.406 | 1,831 |
| Assign by radius | 192 | 24 | 0.691 | 2.154 | 850 |
| Reassign | 192 | 24 | 0.599 | 1.685 | 244 |
| Reassign | 192 | 6 | 0.598 | 1.656 | 224 |
| Reassign | 384 | 48 | 0.437 | 1.299 | 78 |

Each mean gives equal weight to the six cases. The last column counts a pixel once if any of its channels differs by at least eight. Reassignment improved all six full-image averages at 192 draws and 24 poses. It made the worst tile **slightly worse** at all three short exposures. Six poses also did well in this small set. Increasing pose count alone has no guarantee of improving the picture.

### Repeat at 1080p

The [follow-up](print-plan.md) kept the final water, shutter, lens effects and print. We chose ten frames spanning all six shots. The [full table](press.csv) includes comparisons with each of two 1,536-sample references. The references themselves differed by 0.266 levels on average. For the first reference we measured the following.

| Sampling | Draws | Poses | Mean RGB difference | Mean worst tile | Mean pixels ≥8 levels off |
| --- | ---: | ---: | ---: | ---: | ---: |
| Center pose | 384 | 1 | 0.531 | 6.953 | 12,060 |
| Reassign | 192 | 24 | 0.681 | 3.137 | 3,035 |
| Assign by radius | 384 | 48 | 0.534 | 2.950 | 2,930 |
| Film | 384 | 48 | 0.474 | 2.203 | 612 |

The film's arrangement beat radius order on mean error in **10 of 10** frames against either reference. At frame 1,039, mean error fell from 0.702 to 0.441. At frame 1,211 the worst tile went from 2.51 to 2.81 against the first reference. Against the rotated reference the film won on that tile metric as well. On frame 91 the count of pixels off by eight or more grew from 176 to 179, and on frame 1,417 the count was unchanged. Our decision is specific to these views. For an interactive camera, begin with the [runtime comparison](../layers.md).

## Reproduce

Run at the repository root. Use Node 22 with `npm ci` and `npx playwright install chromium`. Python 3.10+, NumPy and Pillow with WebP support are needed for stills, tables and the delivery check. Use FFmpeg and ffprobe with H.264 and AAC support. We tested on Windows with an RTX 4060 and Chromium 145 via ANGLE D3D11. Omit `--d3d11` for software rendering, which can be considerably slower. Use a new directory for each version of the render. The frame writer checks the build and sample settings before resuming.

Start with a few frames. `--preview` renders every other frame at 960 × 540, with 72 samples and 12 poses. The frame counter in the output folder runs at 30 fps in that mode. A full render writes 1,440 PNGs and needs several GB. The MP4 is already [available](https://dlcksghl159.github.io/realism-lab/reed/reedlight.mp4).

```sh
node tests/reed-film.mjs
node studies/reed/film/shoot.mjs --d3d11 --preview --start=600 --end=690 --out=preview
node studies/reed/film/framing.mjs framing.csv
node studies/reed/film/blur.mjs --d3d11 blur.csv
node studies/reed/film/press.mjs --d3d11 press.csv
python studies/reed/film/paths.py comparisons --render --d3d11 --out moves --csv paths.csv
```

For the film and the matched water crops, use the default full resolution. `--legacy` keeps the first water instead. The three comparison crops come from exactly the same image coordinates on both sides. Begin the first splash before the water moves to reproduce the first render's [draw history](order.md). Rendering frame 651 by itself can change that side of the pair.

```sh
node studies/reed/film/shoot.mjs --d3d11 --out=print
node studies/reed/film/shoot.mjs --d3d11 --legacy --start=600 --end=822 --out=original
python studies/reed/film/stills.py print original stills --media thumbnails
node studies/reed/film/mix.mjs reedlight.wav
python studies/reed/film/delivery.py print reedlight.wav reedlight.mp4 --crf 16 --tables edition
```

The installation includes the portable [lens sampler](../../../skills/realism-lab/scripts/aperture.mjs), [event mapper](../../../skills/realism-lab/scripts/conform.mjs) and [particle handoff](../../../skills/realism-lab/scripts/release.mjs). It omits this film, its scene and the render dependencies.

The [nine language editions](editions.md) compare the first text and layout with the published film. One button fit its box while its last letter fell onto a separate line. See how to test a label and a caption using the [portable reading checks](../../../skills/realism-lab/references/locale.md#check-space-and-time-separately).

The [delivery study](delivery.md) compares the final file to the PNGs and stereo mix. It also covers captions, rapid seeks, missing files, video priming and what the different browsers reported.
