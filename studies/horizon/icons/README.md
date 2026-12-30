# Two reasons a small icon has a bad edge

A player sees a grey rim in a light menu. On the map the same pointer looks soft. Start with two comparisons. **Draw white over white to test the color at the edge. Then look at the mask to test which pixels it covers.** One can be right while the other fails.

![White pointer rendered over white, followed by three alpha masks at a steep angle. The dark rim goes away with the matching blend. At the bottom the sharper input creates a rougher edge until several samples cover the pixel.](pixels.svg)

[What we planned](plan.md) · [Extract the samples](raster.gd) · [Reproduce](#reproduce) · [Back to the research map](../)

## The question that escaped the search

A [report about a small SVG on a HiDPI display](https://github.com/godotengine/godot/issues/117988) fell outside all thirty groups in our heading screen. The reporter described both blur and a dark rim in a particular Godot drawing path on macOS. The report inspired an independent test with an original pointer. **We did not reproduce that editor configuration or identify the cause of that issue.**

We captured [Godot image data](https://docs.godotengine.org/en/stable/classes/class_image.html) in five headless releases and transferred the samples to a separate WebGL 2 test. The [Godot DPITexture documentation](https://docs.godotengine.org/en/stable/classes/class_dpitexture.html) and [implementation](https://github.com/godotengine/godot/blob/4.8-stable/scene/resources/dpi_texture.cpp) explain where scale, border repair and premultiplication enter a real asset pipeline. Our script calls the individual image operations directly. A texture importer, theme or viewport can choose different settings.

## Test one. Can you see white on white?

For a white edge of opacity `a` on white, the output should be `a + (1 − a) = 1`. Suppose bilinear sampling blends an opaque white texel with transparent black. Straight RGB then becomes `a`. Multiplying the filtered color by alpha yields `a² + (1 − a)`. At half coverage the result is 0.75. Missing color in transparent texels can affect the final picture.

| Texture and RGB blend | Views losing more than 1 code | Worst loss out of 255 | Mean error in coverage |
| --- | ---: | ---: | ---: |
| Unmodified, straight blend | 103 / 108 | 48 | 11.509% |
| Repair transparent edges, straight blend | 0 / 108 | 0 | 11.509% |
| Premultiply before filtering, matching blend | 0 / 108 | 0 | 11.509% |
| Premultiply, then multiply by alpha again | 108 / 108 | 64 | 11.509% |

These are GPU captures of the 4.8 input under a single bilinear lookup per pixel. A code is one step of an eight-bit numerical channel. One code is a reporting threshold only. The mask remained identical for each matched view. The two successful controls fixed the dark edge of this white icon without moving its outline.

- Straight data with a repaired transparent border can be useful when the pipeline expects straight RGB. Check gutters and every mip. Copying a nearby hue can be wrong at a junction of two colored shapes.
- For premultiplied data, store the associated RGB before filtering and use **one** as the source RGB factor. For straight RGB use **source alpha**. In both cases our destination RGB factor is one minus source alpha. [WebGL blend factors](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/blendFunc)
- Check alpha in the intermediate pass too. For the test the destination stores the source mask in its fourth channel independently of the RGB blend. A compositor accumulating multiple translucent layers needs its own source-over alpha equation.
- Use a second control. Over black, two adjacent colored leaves gave mean normalized color errors of 5.24% raw, 5.26% repaired and 5.25% premultiplied. This example gives no convincing general ranking among those three. Applying alpha twice reached 6.82%.

## Test two. Can more source pixels make a marker worse?

We held the continuous pointer still relative to each grid phase. We then changed only its raster size. One unit of the original art maps to either one or three output pixels at the center before tilt. Each number is a mean over four alignments of the **same projection**.

| Premultiplied input | Flat HUD at 3× | Tilted 74° at 1× |
| --- | ---: | ---: |
| 16 × 16, center lookup | 21.89% | 18.37% |
| 32 × 32, center lookup | 8.33% | 30.81% |
| 48 × 48, center lookup | 3.59% | 34.89% |
| 48 × 48, 4 × 4 lookup grid | 5.23% | 2.06% |

When enlarged face-on, a larger raster can remove unwanted blur. Seen at a steep angle, the same detail becomes narrow enough to land between output samples. More input detail changes the prefilter provided by the source texels. A single lookup can miss the shape. Sixteen lookups helped here. They also **increased** coverage error in 62 of the 108 white-marker comparisons. In the axis-aligned 1× input at 1× output with zero shift the error rose from 0.24% to 13.20%. The original texel already approximated a full output pixel there.

For a flat interface, inspect the actual texture after changing UI scale or moving to another display. For a tilted sign, test the minification filter, mip chain and directional footprint in motion. Preserve a hole or gap independently. A costly sixteen-tap shader is a diagnostic control here. The [line study](../edges/) shows how a well-intended width fix can hide an opening.

## Measurement details

The [source](raster.gd) contains two triangles inside a 16-unit square with total area 61.75. We used the solid white marker and a two-color version. Godot 4.4.1, 4.5.2 and 4.6.3 produced one set of bytes for the 18 raster variants. Godot 4.7.2 and 4.8 shared another. [Exact build IDs and hashes](engines.json). The change between sets affected some color values. This test cannot attribute the difference to one engine change.

For a plane rotated around Y, center distance 32 and local coordinates `u,v`, the projected offsets in design pixels were as follows. The script adds the grid phase and viewport center.

```text
denominator = 32 + u sin(angle)
x = scale × 32 × u cos(angle) / denominator
y = scale × 32 × v / denominator
```

The [CPU model](compare.py) clips each projected triangle to unit pixel squares and sums its area, retaining both colors. For the sampled alternative it inverts the projection at the pixel center, clamps at the texture edge and bilinearly samples the RGBA8 source. Coverage error is the sum of absolute alpha differences divided by the projected continuous area. Color error on black averages absolute differences across RGB and uses the same denominator. The figure plots the actual GPU pixel grid with false color for the mask. Its individual phases differ from the means in the table.

We varied three output scales, three raster densities, 0°, 55° and 74° tilt, four shifts in pixels — `(0,0)`, `(.25,.5)`, `(.5,.75)` and `(.75,.25)` — two drawings and four border/blend choices. The [1,728 CPU rows](software.tsv) cover both distinct input sets. The [GPU experiment](gpu.mjs) used the second set, 864 single-lookups and 216 additional 4 × 4 grids on premultiplied data. No mipmaps, anisotropy, display transfer or dithering. The values are linear arithmetic on numerical channels. Decode color to the appropriate working space and handle the output transfer in a production pipeline.

The [recorded run](renderer.json) used Chromium 145.0.7632.6 and ANGLE on an RTX 4060 under Windows. A second fresh process returned identical bytes across all 1,080 frames. Of all single-lookup channel samples, six differed from the CPU model by two codes. The rest differed by at most one. In two 16-lookup images the sampled support exceeded our first measurement region. We added a one-pixel guard and checked the alpha sums against the whole image. All single-lookup software results stayed unchanged. [GPU rows](hardware.tsv) · [Byte comparison](hardware.py)

## Reproduce

```sh
python -S studies/horizon/icons/check.py
```

The offline check validates the source raster hashes, recalculates the software table, remeasures the saved GPU readbacks and regenerates the [diagram](chart.py) in memory. For a fresh input set use a new private directory and pass paths to trusted, locally installed Godot console binaries. The browser pass uses the archived 4.8 input and requires the repository’s Playwright setup and WebGL 2. Run from the repository root.

```sh
python studies/horizon/icons/capture.py .local/fresh-icons /path/to/godot
node studies/horizon/icons/gpu.mjs .local/fresh-render
python -S studies/horizon/icons/hardware.py .local/fresh-render
```

Read the actual renderer string. A software WebGL implementation measures a different path. Keep the same numeric controls and check your game at normal size on the intended displays.
