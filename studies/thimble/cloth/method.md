# How we counted

The [study](./) uses 159 original Cycles renders and separate grids of object identities. You can repeat the small-image checks from this folder without rendering. The full procedure starts from [the procedural toy](../studio/).

## Reproduce from the repository root

Only Python 3.10 or newer is needed for this command.

```sh
python -B -S studies/thimble/cloth/check.py
```

[small.zip](small.zip) holds 68 files. Each file holds one pose at 48 or 96, four arrays in sequence, row major from the top left. Each sample stores an RGB composite over dark slate and an independent opacity byte. The four arrays are plain 13, wool 13, plain 307, wool 307. Do not composite these RGB values a second time.

[parts.bin](parts.bin) contains zlib compressed object labels. Each of 12 odd running poses in ascending order occupies 384 × 384 bytes. Read the low three bits as sky, eye, button, cap, rest of head, boot or other, numbered from zero. Bit 3 marks the pieces that receive procedural wool. See [zones.py](../studio/zones.py) for the first-hit rays on the evaluated geometry.

[check.py](check.py) uses a separate pixel loop to recover the small-image color, contrast and outline counts. It also checks the fitted error totals against the [region replay](parts.py), and cross-checks the higher resolution tables. Repeating the larger pixel measurements needs the original renders or a new render. The raw sums for the two edits in a local contrast comparison can exceed a signed 32-bit integer. We caught this in the first close view on Windows and reran the totals with 64-bit accumulation.

## Render your own set

For the recorded run we used Blender 4.5.11 LTS, Cycles with OptiX on a GeForce RTX 4060, eight host threads, Windows, Python 3.10, NumPy 1.26.4 and Pillow 9.5 for the counts. Blender uses its own Python distribution. Change `OPTIX` to `CPU` if appropriate. Use a fresh output folder. In a Windows shell substitute the full path to the Blender executable if needed.

```sh
blender -b -t 8 --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/studio/batch.py -- --dir .local/toy/full --size 768 --samples 64 --device OPTIX
blender -b -t 8 --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/studio/zones.py -- --dir .local/toy/data
python -B studies/thimble/cloth/count.py .local/toy/full --out .local/toy/data
python -B studies/thimble/cloth/tint.py .local/toy/full --out .local/toy/data
python -B -S studies/thimble/cloth/parts.py --data .local/toy/data --write --panels .local/toy/data/panels.json
```

For the pictures, use this project's Node dependencies, Playwright Chromium and ImageMagick 7. The captions give the values from our run. Check them against `regions.tsv` before reusing them with new renders.

```sh
node studies/thimble/cloth/plates.mjs .local/toy/full .local/toy/data/panels.json .local/toy/data
```

The upper row uses the same 768 × 402 crop of the two eye renders at seed 13. Below, each sample of the 48 pixel side view of running pose 01 at seed 307 occupies a 6 × 6 block in the original plate. The second plate maps the same frame with opaque color labels. The 57 refers to locations across **all 12** held running poses. Rows count pixel locations separately each time they appear.

## Views and cost

Reuse the finished toy, lights, camera and procedural material in one Blender session. Turn only the curve objects on or off. The plain render retains the bumps, sheen, stitches, tail cord and whiskers. Adding the curves changes light transport, color, coverage, occlusion and the input to the denoiser. This is the price and effect of the whole treatment.

- 24 side running poses and one idle pose, each rendered four times. The 23 other idle poses need only the wool render at seed 13.
- Four running and four idle poses at an azimuth of 52°, each four times, same 128 mm view. The eye close-up has its own 40 mm view at 30° azimuth and 2° elevation, four times.
- Each quartet uses seeds 13 and 307. Use opposite treatment orders within a pose and swap the order on odd poses. Keep wool generation fixed at seed 117. Use 64 samples, adaptive sampling off, denoising on, five bounces at most, indirect clamp 8, AgX with Medium High Contrast, RGBA8 PNG.

The [record](renders.tsv) includes PNG size, digest and elapsed seconds inside each render call including the write. Warm the renderer once. Exclude construction, the warmup, the 23 unmatched poses and all later processing from the paired costs. The PNGs total 79,398,871 bytes for all 159 files.

Median elapsed time was **2.7184 s** plain and **2.9173 s** with curves over 68 matched comparisons. The curves took longer in 60. Median paired difference was **+0.171 s**. Split by rendering the curves first or last and the medians become +0.208 and +0.157 s. Other browser jobs were running for part of the session. These numbers describe this batch on one machine. They cannot predict real-time draw cost. Different builds, drivers, denoisers or metadata can change bytes and timings.

## Measurements

1. Work in the delivered 8-bit code values. Composite on slate `#2c3a40` and pale paper `#dfd1b4`. Sum color times opacity and the complementary matte contribution over each block, then round once. Reduce opacity separately. This is a display-space box filter for the test. Engine import, linear filtering and sprite compression can change the result.
2. An active pixel has nonzero rounded opacity in any of the four images. In the **core**, all four have opacity at least 254 at the center and the eight surrounding samples. The other active pixels form the band. The crop boundary belongs to the band. [fixed.tsv](fixed.tsv) instead uses the 48 grid and requires that every raw sample of the nine blocks satisfies the opacity test. Project those same blocks onto each finer grid.
3. For a single channel let `x` and `y` be wool minus plain at the two seeds. Count a pixel for a threshold if both signed differences have the same sign and the smaller magnitude reaches the threshold on at least one common channel. For `strict` additionally require this magnitude at eight or more to exceed **both** changes from switching seed on that channel. `repeat8` counts a change of eight in either treatment from the seed switch alone. This comparison is diagnostic. Its opportunities differ from the two-seed agreement count.
4. `change2` and `seed2` are sums of squared differences over two pairs and three channels. Divide by six times the number of locations before taking a square root. For local contrast use four times the center minus left, right, up and down. Divide that root by four. Keep sums and counts separate to pool pixels across poses. Adjacent pixels and poses are dependent.
5. For [the outline](outline.tsv) test opacity at 128, independently of color. `added` and `lost` require agreement at both seeds within each treatment. `jitter` marks a seed disagreement in either treatment. `toNext` compares consecutive wool frames at seed 13, with the last compared to the first. Use the stationary image grid.
6. Estimate a gain and offset by ordinary least squares for each size and channel in the core. The first fit targets the wool composite. For the region pass subtract the original matte contribution and apply the offset in proportion to opacity. Mix the correction by the proportion of foreground rays on pieces that grow fibers. Clamp to display range and round to nearest. Compare squared RGB distance against wool at the **same** seed. `Worse` counts a strict increase versus plain.

We picked the close view and thresholds while developing the test. The fitted tint was inspired by the earlier comparisons that include these poses. Its parameters exclude odd poses, the idle clip, the other cameras and seed 307. We chose to look at particular materials **after** seeing that the average hid regressions. Neither the cases nor the observers constitute a blind visual test.
