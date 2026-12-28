# The shadow that stayed behind

The two owls take turns watching the bench. A light bake with the birds looking straight ahead left a telltale shadow when the head and body turned. In a close view, could we follow that turn without rendering another depth pass?

**For this table, eight angles worked.** The two extra filtered reads and a 46,332 byte WebP cut mean direct-light loss error by about 63% and 62% for two sources. A local error as large as 0.416 remained. At play distance the difference was subtle. Check whether players can even see the moving edge before adopting this. No timing or player study here.

## Bake what changes

[The baker](turn.py) renders the empty board with the two bases still in place. It measures ambient visibility, a disk key and a blue directional source. For each angle, add one owl, trace the same rays, then subtract. The three linear loss channels contain only the *additional* occlusion from that body. Static blockers matter. A ray that already hit a book should not darken a second time.

Each 32 cm patch is 128 px square. The 8-angle WebP is 1,024 by 256, about 1 MiB if uploaded as RGBA8 without mips. [The shader](../../web/moon/turn.glsl) wraps negative and positive angles into one turn, interpolates the two neighboring tiles and subtracts the result from the static channels. Clamp sample coordinates to the first and last texel centers inside a tile, then fade the patch out within 1.25 cm of its edge. This particular setup uses no mip filtering on the patch. Minification deserves another look on a distant or grazing camera.

## Score a hidden angle

[Plan](turn-plan.md) · [Packed tiles and observations](turn-runs.bin.gz) · [Per-bird scores and digests](turn.json)

We tested 32 directions absent from both atlases over 8,992 exposed locations. Each of the 287,744 probes used 128 rays per channel for the reference and a 64-ray atlas. The score measures error in **missing visibility** before material shading. Each source has its own scale from zero to one. The fixed control uses a single frozen loss patch at the same spatial resolution. The candidate size includes both stations.

| Method | Ambient mean error | Warm key | Blue source | Direct channels over 0.10 |
| --- | ---: | ---: | ---: | ---: |
| Fixed | .001246 | .003070 | .003285 | 6,426 |
| Nearest of 8 | .001212 | .001284 | .001349 | 1,825 |
| Blend 8 | .001186 | .001130 | .001256 | 1,257 |
| Nearest of 16 | .001210 | .000899 | .001076 | 1,139 |
| Blend 16 | .001189 | .000784 | .001001 | 1,086 |

Sixteen angles further reduced direct-light error at 90,514 bytes. We kept the smallest blend meeting both predeclared direct-light thresholds. Ambient error barely moved. The p95 of several channels was zero because most of the board never sees the shadow. Over 10,260 affected observations at the eastern owl, mean key error went from .05794 to .01790. The reference loss on the strip outside both patches stayed below .0024.

**Limitations.** All regular lattice samples shared a half-texel filter phase. The ray estimate has finite sample noise. This measures changes to light reaching a flat receiver under stationary sources. It does not measure error in the absolute floor lighting, shadows on nearby books, the owl shading itself, multiple overlapping loss fields, or final perceived motion.

## Check the texture on a GPU

A separate [offline shader test](twist.mjs) uploads the shipped WebP and compares the runtime GLSL with the uncompressed archived bytes under an independent bilinear sampler. It shifts the pixel grid and tests negative turns, wrap and the tile borders. For 3,190,044 channel comparisons per configuration, maximum residual was one 8-bit step with zero nonzero values outside the footprint. We tested Playwright Chromium 145 in default and GPU-requested modes, Firefox 146 and WebKit 26. On this setup default Chromium initially lost its WebGL context during image decode. Decoding before opening the context cleared three fresh launches. This does not establish a cause of context loss on other devices.

## Reproduce

From the repository root, run `python -S studies/moon/turn_score.py --atlas`. With pinned npm dependencies installed run `node studies/moon/twist.mjs`. Select Firefox or WebKit with `LAB_ENGINE` if available.

To recapture, use Python 3.10, NumPy 1.26.4, embreex 4.4.0.post1, OpenCV 4.10.0 and Pillow 9.5.0. Run `python studies/moon/turn.py`. It writes both candidate WebPs under `.local/moon/bake`, and checks the archived observation bytes. The game ships `turn8.webp` as `twist.webp`. Platform-specific ray intersections or WebP encoders can change hashes. Keep the original before deliberately regenerating records with `--write`.

The binary archive decompresses to a little-endian unsigned 32-bit JSON header length, UTF-8 header, 32 uncompressed RGB8 tiles in station and heading order and two little-endian unsigned 16-bit reference arrays. Each reference is indexed by heading, exposed location in row order and channel. The header supplies the exact point counts. [Apply the test to your own scene](../../skills/realism-lab/references/space.md#when-a-small-shadow-turns).
