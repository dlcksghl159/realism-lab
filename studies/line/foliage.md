# What survives when a tree shrinks?

An order card, a grate and an apple tree all contain thin shapes. Two questions lead to different choices. How much survives a cut? Which pixels change as the camera moves? Try the [small offline exercise](../../skills/realism-lab/references/temporal.md#shrinking-cutouts) on one of your own assets.

## One mask

[Sprig](../../web/line/sprig.mjs) draws seven leaves and a stem into a 128 × 128 linear mask. The pigment reduction weights each sample by its opacity. The steel grate, twig pattern and circular badge in [the CPU test](coverage.mjs) make different failure modes easy to see.

An area target follows [Castaño’s discussion of alpha mips](https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/). Our [implementation](../../skills/realism-lab/scripts/cutout.mjs) keeps an untouched 8-bit box chain and tries a monotone curve pivot at each level. It measures the fraction passing a fixed `>= 128/255` on a 4 × 4 subgrid per texel with bilinear clamp sampling. Moving the pivot changes that fraction monotonically. Bisection picks a low-error result without feeding the adjustment into the next box. An independent grid with 11 × 11 samples per texel checks what happened. Compare with the [DirectXTex switch](https://github.com/microsoft/DirectXTex/wiki/texconv) or your engine's importer before adopting a custom pipeline. Filter colour separately as in [this discussion of alpha-tested colour](https://lisyarus.github.io/blog/posts/exploring-ways-to-mipmap-alpha-tested-textures.html).

Mean absolute occupancy error in percentage points against the full mask. Give each level from 64² through 2² the same weight.

| Pattern | Box | Adjusted |
| --- | ---: | ---: |
| Sprig | 1.95 | 0.56 |
| Twigs | 13.19 | 4.24 |
| Grate | 18.91 | 1.03 |
| Badge | 11.40 | 1.28 |

The [table](coverage.json) includes the 1² mip separately. The sprig starts at 53.5% and becomes fully opaque there. A single constant with a binary test can only keep the entire card or lose it.

## A moving card

Slide each square past the pixel centres for eight frames, along two paths and at two rotations. The near group uses widths of 14.1–51.1 pixels. The far group spans 2.82–8.9 pixels. The reference averages 12 × 12 full-resolution binary tests per pixel, including the edge of the square. Each alternative takes one sample at the pixel centre, with trilinear filtering for the reduced levels. Across four masks this evaluates 1,635,328 pixel requests. The values below concern only the **far grate**.

| Method | Signed total area error | Pixel error | Motion error |
| --- | ---: | ---: | ---: |
| Box + cut | −98.61% | 1.000 | 0.217 |
| Adjusted + cut | −14.00% | 1.172 | 0.480 |
| Box, fractional coverage | −0.25% | 0.264 | 0.223 |

Pixel error sums absolute differences and divides by reference mass. Motion error sums the absolute change of **signed** pixel errors from each preceding frame and divides by the sum of mean reference mass across those pairs. Values can exceed one. A nearly invisible fence can score well for stability. Coverage alone can also reward the wrong shape. Review all three columns. The fractional example only represents one layer. It skips depth ordering and cannot predict what happens to stacked cards.

Run `node tests/cutout.mjs` for odd image shapes, independent area integration and a search against all possible pivots on a subset. Run `node studies/line/coverage.mjs` to reproduce [the CPU rows](coverage.json).

## Put the tree back together

The [WebGL probe](canopy.js) reads actual moving-tree geometry and the railway shaders. It holds the wind at zero and pans the projection through eight subpixel positions. Three trees, two full and one reduced, each appear at three widths, 112, 275 and 682 mm. The framebuffer is 192 × 160 with 4× MSAA. Each pose gets a 768 × 640 reference with the same sample count and a fixed raw alpha clip. The comparison averages each 4 × 4 block of the reference. It includes finite sampling error, mip choice changes and the clip convention. The light pass uses the same 1024² shadow map for every variant.

The mask pass substitutes white for the colour before resolve. The shaded pass stores scaled linear RGB in eight bits per channel before the print transform, then takes luminance. For each row compare against the reference **for that normal field**. This scores stability around that choice. It cannot measure how believable the lighting is. The reported motion magnitude uses the reference mass of each destination frame as its denominator. Average the nine runs with equal weight.

| Leaf treatment | Mask motion, GPU | Lit motion, GPU | Mask motion, software | Lit motion, software |
| --- | ---: | ---: | ---: | ---: |
| Raw clip | .04699 | .27594 | .04707 | .29000 |
| Area fit + clip | .04709 | .27374 | .04687 | .28970 |
| Opacity to sample coverage | .04827 | .22522 | .04488 | .23903 |
| Width ramp to sample coverage | .04025 | .23882 | .03959 | .25719 |
| Adaptive ramp, local clusters | .04498 | .21783 | .04358 | .23764 |
| Adaptive ramp, full crown | .04498 | .19849 | .04358 | .21707 |
| Adaptive ramp, mixed normals | .04498 | .21158 | .04358 | .23009 |

Except for the last two rows, lighting uses local clusters. Changing the lighting normals leaves the white mask unchanged, so the last two mask cells repeat the same measurement. The [device run](canopy-device.json) uses Chromium with ANGLE D3D11 on an RTX 4060. The [software run](canopy-software.json) uses Chromium with SwiftShader. Use `node studies/line/canopy.mjs`, or add `--device` on Windows with hardware acceleration. Add `--local` to use a private build, `--quick` for a smoke check and `--write` to replace a complete run. Values can differ across drivers. In the raw rows, each triple is signed mass error, absolute pixel error and motion error. Suffixes 0–3 denote geometric face, full crown, local cluster and mixed normals. `both` combines adjusted mips with sample coverage.

**Production choice.** For 4× MSAA, keep a derivative-width ramp near the camera and move toward direct opacity as the projected area of a card shrinks. The ramp alone has a cleaner mask. The adaptive method keeps more of the shaded detail stable here. The full-crown field produced the lowest mean lit motion error among these adaptive variants. It also washed together adjacent branches in the close-up. We chose a mix of 61.7% local direction and 38.3% crown direction, normalized, to leave gaps of shade between fruit clusters. That is an art decision. Inspect [normal editing examples](https://ericchadwick.com/img/tree_shading_examples.html) and rotate your own scene. In the reduced path use binary cuts with area-adjusted mips. The moving silhouette remains a reason to test that path on the target device.

The depth pass always uses a fixed cut on the chosen mask. Hardware sample coverage in the colour pass can differ from that shadow, especially under minification. Report that limitation when using this experiment for interactive leaves. A sample mask is also correlated across stacked cards on some devices. Try an independent [hashed threshold study](https://research.nvidia.com/sites/default/files/pubs/2017-02_Hashed-Alpha-Testing/Wyman2017Hashed.pdf) before generalizing to hair or thin translucent fibres.
