# Replay the board measurements

Run from the repository root. Python 3.10+ checks the table structure, findings, browser and skill editions with no downloads. To render, use the project's Node and Playwright setup. The `chrome` commands need installed Google Chrome. Use `firefox` or `webkit` with their Playwright binaries for the other tables.

```sh
python studies/raised/board/check.py
node web/raised/build.mjs --check
node web/raised/art/check.mjs chrome
node studies/raised/board/counts.mjs chrome --initial
node studies/raised/board/counts.mjs chrome
node tests/raised.mjs --file
```

The counts script runs without a server. Pass `--write` to replace that engine's table locally. It loads the same [renderer](../../../web/raised/art/dial.mjs) in memory and changes only `spanBias` to zero in the initial condition. The stored TSVs are observations on these builds. Rebuilding elsewhere can change results and requires reviewing any differences with the checks. Cover art uses `node studies/raised/board/plate.mjs`. The compressed illustration has no role in the measurements.

## Each row

The first board has its center raised and neighbors lowered. `size` is the square canvas width in pixels and `start` the heading clockwise in degrees. The second board reverses all seven heights except in `repeat`. All eight pairs use neutral surfaces. The light turns with the map except in `screen`.

| Pair | Second heading relative to first | Change to both boards |
| --- | ---: | --- |
| repeat | 0° | Same heights and lighting |
| half | 180° | None |
| sixth | 60° | None |
| moved | 180° | Flights on the same board edge |
| aligned | 180° | Flights at opposite board edges |
| tilt | 180° | Tilt 34° |
| both | 180° | Tilt 34° with aligned flights |
| screen | 180° | Light stays fixed to the screen |

Count `samples` at centers strictly inside 40% of width from the canvas center. For each sample take `d = max(|ΔR|, |ΔG|, |ΔB|)` in byte values. `changed`, `ge5` and `ge32` count d ≥ 1, 5 and 32. `peak` is the largest d. `sum_max` adds d over the disk. Alpha and the surrounding UI are excluded. The chosen cutoffs are sensitivity checks.

## Where the render can fail

The [geometry check](../../../web/raised/art/check.mjs) tests transformed face centers, normals, lighting, closed rotations and material isolation. In a separate pass it takes projected triangles before the scanline loop. It intersects 726 sightlines on six poses with candidate faces using barycentric coordinates and compares the frontmost depth with the software buffer. That includes 298 points with at least two depths more than half a unit apart. The largest observed error was below 0.000007 board units. Both paths share the input geometry and projection.

The tool also times warm 512-pixel drawing calls, excluding presentation. These depend on CPU, browser and other work. A phone has no obligation to meet a desktop result. While the live mesh turns the app uses a 416-pixel canvas, returning to 900 at rest. The opening views all use one 900-pixel painting. The lower comparison always measures two separate 800-pixel renders.
